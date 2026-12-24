const jwt = require("jsonwebtoken");
const User = require("../models/user");
const redisClient = require("../config/redis");

const authenticate = (requiredRole) => async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) throw new Error("Token is missing");

        const payload = jwt.verify(token, process.env.JWT_KEY);
        if (await redisClient.exists(`token:${token}`)) throw new Error("Invalid token");

        const user = await User.findById(payload._id);
        if (!user) throw new Error("User not found");

        const changedAt = user.passwordChangedAt;
        if (changedAt && payload.iat < Math.floor(changedAt.getTime() / 1000))
            throw new Error("Session expired, please log in again");

        // check the role stored in the database, so a demoted admin loses access
        if (requiredRole && user.role !== requiredRole)
            return res.status(403).json({ message: "Not allowed" });

        req.result = user;
        next();
    } catch (err) {
        res.status(401).json({ message: err.message });
    }
};

module.exports = authenticate;
