const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        require: true
    },
    email: {
        type: String,
        unique: true,
        require: true
    },
    password: {
        type: String,
        require: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    otp: {
        type: String,
        default: null
    },
    otpExpiresAt: {
        type: Date,
        default: null
    },
    profilePicture: {
        imagePath: {
            type: String,
            default: null
        },
        imageId: {
            type: String,
            default: null
        }
    }
}, {
    timestamps: true
})

const userModel = mongoose.model('Users', userSchema)


module.exports = userModel

