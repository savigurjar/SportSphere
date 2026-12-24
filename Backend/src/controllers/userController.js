const User = require("../models/user");
const jwt = require("jsonwebtoken")
const redisClient = require("../config/redis")
const bcrypt = require("bcrypt");
const validUser = require("../utils/validateUser");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const validator = require("validator");

const isText = (v) => typeof v === "string" && v.length > 0;

const signToken = (u) => jwt.sign(
    { _id: u._id, role: u.role, emailId: u.emailId },
    process.env.JWT_KEY,
    { expiresIn: "1d" }
);

const publicUser = (u) => ({ firstName: u.firstName, emailId: u.emailId, _id: u._id, role: u.role });

// only these fields may be set when an account is created
const pick = (body, keys) => Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

const assertStrong = (password) => {
    if (!isText(password) || !validator.isStrongPassword(password))
        throw new Error("Password must be at least 8 characters and include uppercase, lowercase, number and symbol");
};


const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProd,                 // https ke liye
    sameSite: isProd ? "None" : "Lax",
    maxAge: 24 * 60 * 60 * 1000,
};


const signupUser = async (req, res) => {
    try {
        await validUser(req.body);

        const data = pick(req.body, ["firstName", "lastName", "emailId"]);
        data.password = await bcrypt.hash(req.body.password, 10);
        data.role = "user";

        const people = await User.create(data);
        res.cookie("token", signToken(people), cookieOptions);
        res.status(201).json({ user: publicUser(people), message: "User created successfully" });
    } catch (err) {
        const duplicate = err.code === 11000;
        res.status(duplicate ? 409 : 400).json({ message: duplicate ? "Email is already registered" : err.message });
    }
}

const loginUser = async (req, res) => {
    try {
        const { emailId, password } = req.body || {};
        if (!isText(emailId) || !isText(password)) throw new Error("Invalid Credentials");

        const people = await User.findOne({ emailId });
        if (!people) throw new Error("Invalid Credentials");

        const isAllowed = await bcrypt.compare(password, people.password);
        if (!isAllowed) throw new Error("Invalid Credentials");

        res.cookie("token", signToken(people), cookieOptions);
        res.status(200).json({ user: publicUser(people), message: "User Login Successfully" });
    } catch (err) {
        res.status(401).json({ success: false, message: err.message || "Login failed" });
    }
}

const getProfile = async (req, res) => {
    const user = req.result.toObject();
    delete user.password;
    delete user.resetPasswordToken;
    delete user.resetPasswordExpire;
    res.status(200).json({ user });
}

const logoutUser = async (req, res) => {
  try {
    const { token } = req.cookies;
    if (!token) throw new Error("Token is missing");

    const payload = jwt.verify(token, process.env.JWT_KEY);

    await redisClient.set(`token:${token}`, "Blocked");
    await redisClient.expireAt(`token:${token}`, payload.exp);


    res.clearCookie("token", {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "None" : "Lax",
    });

    res.status(200).send("Logout Successfully")
  } catch (err) {
    res.status(401).send("Error " + err.message);
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body || {};
    const people = req.result;

    if (!isText(oldPassword) || !(await bcrypt.compare(oldPassword, people.password)))
      throw new Error("Old password is incorrect");
    assertStrong(newPassword);

    people.password = await bcrypt.hash(newPassword, 10);
    people.passwordChangedAt = new Date();
    await people.save();

    // other sessions are now invalid; keep this one signed in
    res.cookie("token", signToken(people), cookieOptions);
    res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const RESET_SENT = "If that email is registered, a reset link has been sent";

const forgotPassword = async (req, res) => {
  try {
    const emailId = req.body?.emailId;  // optional chaining
    if (!isText(emailId) || !validator.isEmail(emailId)) {
      return res.status(400).json({ message: "A valid email is required" });
    }

    const user = await User.findOne({ emailId });

    if (!user) {
      return res.status(200).json({ message: RESET_SENT });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const resetURL = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"HSA" <${process.env.EMAIL_USER}>`,
      to: user.emailId,
      subject: "Password Reset Request",
      html: `
        <p>You requested a password reset</p>
        <p>Click below to reset your password:</p>
        <a href="${resetURL}">Reset Password</a>
        <p>This link will expire in 10 minutes.</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: RESET_SENT });

  } catch (err) {
    console.error("Forgot Password Error:", err);
    res.status(500).json({ message: "Could not send the reset email. Please try again later." });
  }
};

const resetPassword = async (req, res) => {
  try {
    const resetToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

    const people = await User.findOne({
      resetPasswordToken: resetToken,
      resetPasswordExpire: { $gt: new Date() }
    });
    if (!people) throw new Error("Invalid or expired token");
    assertStrong(req.body?.password);

    people.password = await bcrypt.hash(req.body.password, 10);
    people.passwordChangedAt = new Date();
    people.resetPasswordToken = undefined;
    people.resetPasswordExpire = undefined;
    await people.save();

    res.status(200).json({ message: "Password reset successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find({}, '-password -resetPasswordToken -resetPasswordExpire')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const totalUsers = await User.countDocuments();

    res.status(200).json({
      success: true,
      page,
      limit,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      users
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
const adminRegister = async (req, res) => {
  try {
    await validUser(req.body);
    const data = pick(req.body, ["firstName", "lastName", "emailId", "role"]);
    data.password = await bcrypt.hash(req.body.password, 10);
    await User.create(data);

    // no cookie here: the admin stays signed in as themselves
    res.status(201).json({ message: "Account created successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteProfile = async (req, res) => {
  try {
    const userId = req.result._id;
    await User.findByIdAndDelete(userId);
    res.status(200).send("Profile Deleted Successfully")
  } catch (err) {
    res.status(400).send("Error " + err)
  }
};

// authController.js – add this function

const updateProfile = async (req, res) => {
  try {
    const userId = req.result._id; // from auth middleware

    // Allowed fields that can be updated (based on user schema)
    const allowedFields = [
      "firstName",
      "lastName",
      "phoneNumber",
      "gender",
      "dateOfBirth",
      "address",
      "profileImage"
    ];


    const updates = {};
    for (const field of allowedFields) {
      let value = req.body?.[field];
      if (value === undefined) continue;
      // empty optional fields are cleared instead of failing validation
      if (value === "" && field !== "firstName") value = null;
      if (field === "profileImage" && value !== null && !/^(https:\/\/|data:image\/(jpeg|png|webp);base64,)/.test(value))
        throw new Error("Invalid profile image");
      updates[field] = value;
    }

    // Update user and return new document (excluding password & reset tokens)
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      {
        new: true,
        runValidators: true,
        select: "-password -resetPasswordToken -resetPasswordExpire"
      }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      user,
      message: "Profile updated successfully"
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = {
  signupUser,
  loginUser,
  getProfile,
  logoutUser,
  changePassword,
  forgotPassword,
  resetPassword,
  getAllUsers,
  adminRegister,
  deleteProfile,
  updateProfile   // add this export
};

