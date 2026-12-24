const express = require("express");
const { rateLimit } = require("express-rate-limit");
const validator = require("validator");
const Application = require("../models/application");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();
const fields = ["type", "name", "emailId", "phoneNumber", "option", "message"];

router.post("/", rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }), async (req, res) => {
    try {
        const data = {};
        for (const key of fields) {
            const value = req.body?.[key];
            if (value === undefined) continue;
            if (typeof value !== "string") throw new Error(`Invalid ${key}`);
            data[key] = value;
        }
        if (!validator.isEmail(data.emailId || "")) throw new Error("A valid email is required");

        await Application.create(data);
        res.status(201).json({ message: "Thank you! We have received your details." });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.get("/", adminMiddleware, async (req, res) => {
    try {
        const applications = await Application.find().sort({ createdAt: -1 }).limit(200);
        res.status(200).json({ applications });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
