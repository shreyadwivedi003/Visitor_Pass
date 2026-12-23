const mongoose = require("mongoose");

const visitorSchema = mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        phone: {
            type: String,
            required: true,
            trim: true
        },
        company: {
            type: String,
            default: "individual"
        },
        idProfType: {
            type: String,
            enum: ["passport", "Aadhaar", "PAN", "voterId", "driving License"],
            default: "Aadhaar"
        },
        idProofNumber: {
            type: String,
            required: true,
        },
        photoURL: {
            type: String,
            default: ""
        },