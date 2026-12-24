const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
    type: { type: String, enum: ["membership", "registration", "jersey"], required: true },
    name: { type: String, required: true, trim: true, maxLength: 60 },
    emailId: { type: String, required: true, trim: true, lowercase: true, maxLength: 100 },
    phoneNumber: { type: String, required: true, trim: true, maxLength: 20 },
    option: { type: String, trim: true, maxLength: 60 }, // plan, role or jersey size
    message: { type: String, trim: true, maxLength: 500 },
}, { timestamps: true });

module.exports = mongoose.model("application", applicationSchema);
