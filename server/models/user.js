const mongoose = require("mongoose");
const bycrypt = require("bcryptjs");
const userSchema = mongoose.Schema(
  {
    name: {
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
    password: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    role: {
        type: String,
        enum: ["admin", "security", "host", "visitor"],
        default: "visitor"
    },
    isActive: {
        type: Boolean,
        default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", userSchema);