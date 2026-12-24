const express = require("express");
const { rateLimit } = require("express-rate-limit");
const authRouter = express.Router();
const { signupUser, loginUser, getProfile, logoutUser, adminRegister, changePassword, forgotPassword, resetPassword, getAllUsers, deleteProfile ,updateProfile} = require("../controllers/userController");
const userMiddleware = require("../middleware/userMiddleware")
const adminMiddleware = require("../middleware/adminMiddleware")

const limit = (max) => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts. Please try again in 15 minutes." },
});

authRouter.post("/signup", limit(20), signupUser);
authRouter.post("/login", limit(10), loginUser);
authRouter.get("/getProfile", userMiddleware, getProfile)
authRouter.post("/logout", userMiddleware, logoutUser)
authRouter.post('/admin/signup', adminMiddleware, adminRegister)
// change password
authRouter.post('/change-password', userMiddleware, changePassword);
// forgot password
authRouter.post('/forgot-password', limit(5), forgotPassword);
// reset password
authRouter.post('/reset-password/:token', limit(10), resetPassword);  // kebab-case
authRouter.get('/admin/users', adminMiddleware, getAllUsers);
// delete profile
authRouter.delete('/deleteProfile', userMiddleware, deleteProfile)
// update
authRouter.put('/updateProfile', userMiddleware, updateProfile)

authRouter.get("/check", userMiddleware, (req, res) => {
  try {
    const user = req.result;
    const reply = {
      firstName: user.firstName,
      emailId: user.emailId,
      role: user.role,
      
    }
    res.status(200).json({
      user: reply,
      message: "Valid User"
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
});

module.exports = authRouter;