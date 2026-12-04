const userModel = require('../models/userModel')
const bcrypt = require('bcrypt');
const otpGenerator = require('otp-generator');
const sendEmail = require('../utils/email')
const {signUpTemplate, verifyEmailTemplate, resendOtpTemplate} = require('../utils/emailTemplate')
const jwt = require('jsonwebtoken')
const cloudinary = require('../config/cloudinary')
const fs = require('fs')


exports.userSignUp = async(req, res)=>{
    try {
        const {fullName, email, password, confirmPassword} = req.body

        const user = await userModel.findOne({email: email.toLowerCase()})

        if(user){
            return res.status(400).json({
                message: `User with this email: ${email} already exists! `
            })
        }

        const saltedRounds = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, saltedRounds)

       

        if(password !== confirmPassword){
            return res.status(400).json({
                message: `Password doesn't not match!`
            })
        }

        const otp = otpGenerator.generate(6, {upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false})

         const hashedOtp = await bcrypt.hash(otp, saltedRounds)


        const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000)

        const data = {
            fullName,
            email: email.toLowerCase(),
            password: hashedPassword,
            otp: hashedOtp,
            otpExpiresAt
        }


        const signUp = await userModel.create(data)

         const emailContent = {
            name: signUp.fullName,
            email: signUp.email,
            subject: `Welcome to DennisApp`,
            htmlContent: signUpTemplate(signUp.fullName, otp, otpExpiresAt.toLocaleString())

        }

        await sendEmail(emailContent)

        res.status(201).json({
            message: `User sign up successfully!`,
            data: signUp
        })


    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


exports.resendUserOtp = async (req, res)=>{
    try {
        const {email} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})
        if(!user){
            return res.status(404).json({
                message: `User not found!`
            })
        }
        const otp = otpGenerator.generate(6, {upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false})

        const saltedRounds = await bcrypt.genSalt(10)
        const hashedOtp = await bcrypt.hash(otp, saltedRounds)

        const otpExpiresAt  = new Date(Date.now() + 15 * 60 * 1000)

        const emailContent = {
            subject: 'New OTP',
            email,
            name: user.fullName,
            htmlContent: resendOtpTemplate(user.fullName, otp, otpExpiresAt.toLocaleString())
        }

        user.otp = hashedOtp;
        user.otpExpiresAt = otpExpiresAt;

        await sendEmail(emailContent)
        await user.save()

        res.status(200).json({
            message: `New OTP sent, please check your email!`
        })
    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}


exports.userVerifyEmail = async (req, res)=>{
    try {
        const {email, otp} = req.body

        const user = await userModel.findOne({email: email.toLowerCase()})

        if(!user){
            return res.status(404).json({
                message: `User not found`
            })
        }

        const isOtpCorrect = await bcrypt.compare(otp, user.otp)

        if(!isOtpCorrect || user.otpExpiresAt < new Date()){
            return res.status(400).json({
                message: `Invalid or Expired OTP`
            })
        }

        if(user.isVerified){
            return res.status(400).json({
                message: `User already verified please, proceed to login`
            })

        }
        
        user.isVerified = true
        user.otp = null

        await user.save()

        res.status(200).json({
            message: `Email:${email} Verification is Successful✔️ `,
            data: user
        })
    } catch (error) {
         res.status(500).json({
            message: error.message
        })
    }
}



exports.userLogin = async (req, res)=>{
    try {
        const {email, password} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})

        if(!user){
            return res.status(404).json({
                message: `User doesn't exists!`
            })
        }

        const correctedPassword = await bcrypt.compare(password, user.password)

        if(correctedPassword == false){
            return res.status(400).json({
                message: `Incorrect password, please enter the correct password`
            })
        }

          if(user.isVerified == false){
            return res.status(400).json({
                message: `User not verified, please check your email for the OTP sent to you`
            })
        }
        const token = await jwt.sign({
            id: user._id, 
            email: user.email
        }, process.env.JWT_SECRET, {expiresIn: '30 minutes'})


        res.status(200).json({
            message: `Login Successful`,
            data: user,
            token
        })
        
    } catch (error) {
          res.status(500).json({
            message: error.message
        })
    }
}


exports.userForgotPassword = async (req, res)=>{
    try {
        const {email} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})
        if(!user){
            return res.status(404).json({
                message: `User not found!`
            })
        }
        const otp = otpGenerator.generate(6, {upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false})

        const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000)

        const saltedRounds = await bcrypt.genSalt(10)

        const hashedOtp = await bcrypt.hash(otp, saltedRounds);


      const emailContent = {
            subject: 'Password Reset',
            email,
            name: user.fullName,
            htmlContent: verifyEmailTemplate(user.fullName, otp, otpExpiresAt.toLocaleString())
        }


        user.otp = hashedOtp;
        user.otpExpiresAt = otpExpiresAt

        await sendEmail(emailContent)
        await user.save()

        res.status(200).json({
            message: `Forgot Password is successful`
        })
    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}


exports.userResetPassword = async (req, res)=>{
    try {
        const {email, otp, newPassword, confirmPassword} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})

        if (!user){
            return res.status(404).json({
                message: `User not found`
            })
        }

        console.log("OTP:", otp);
        console.log("Old OTP:", user.otp);
        console.log("Expiry:", user.otpExpiresAt);
        console.log("Current:", new Date());


        const isOtpCorrect = await bcrypt.compare(otp, user.otp)

        if(!isOtpCorrect || user.otpExpiresAt < new Date()){
            return res.status(400).json({
                message: `Invalid or Expired OTP`
            })
        }


     

        if(newPassword !== confirmPassword){
            return res.status(400).json({
                message: `Confirm password does not match`
            })
        }

        const saltedRounds = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, saltedRounds)


        user.password = hashedPassword
        user.otp = null

        await user.save()

        res.status(200).json({
            message: 'Password Reset Successfully'
        })

        
    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}



exports.userChangePassword = async (req, res)=>{
    try {
        const {id, email} = req.user
        const {oldPassword, newPassword, confirmPassword} = req.body
        const user = await userModel.findById(id)

        if(newPassword !== confirmPassword){
            return res.status(400).json({
                message: `Password does not match`
            })
        }
        const verifyPassword = await bcrypt.compare(oldPassword, user.password)

        if(verifyPassword == false){
            return res.status(400).json({
                message: `Incorrect Existing Password `
            })
        }

        const saltedRounds = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, saltedRounds);

        user.password = hashedPassword

        
        await user.save()

        res.status(200).json({
            message: `Password changed successfully1`
        })


    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}

exports.getUserProfile = async (req, res)=>{
    try {
        const {id} = req.user

        const user = await userModel.findById(id).select('fullName email isVerified profilePicture')
        if(!user){
            return res.status(404).json({
                message: `User not found`
            })
        }
        res.status(200).json({
            message: `User Profile found!`,
            data: user
        })
    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}

exports.uploadFile = async (req, res) => {
    try {
        const {id} = req.user;
        const {fullName} = req.body
        const user = await userModel.findById(id)
        const file = req.file

        if (!user){
            return res.status(404).json({
                message: 'User not found'
            })
        }

        const data = {
            fullName
        }

        if (file) {
            if (user.profilePicture && user.profilePicture.imageId) {
                 await cloudinary.uploader.destroy(user.profilePicture.imageId);
            }

            const result = await cloudinary.uploader.upload(file.path);

            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }

            data.profilePicture = {
                imagePath: result.secure_url,
                imageId: result.public_id
            };
        }


        const profilePic = await userModel.findOneAndUpdate({_id: id}, data, {new: true}).select('-password -otp -otpExpiresAt');

        res.status(200).json({
            message: `User Onboarded Successfully`,
            data: profilePic
        })



    } catch (error) {
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
        res.status(500).json({
            message: error.message
        })  
    }
}


exports.updateUserProfile = async (req, res)=>{
    try {
        const {id} = req.user;
        const {fullName} = req.body;
        const user = await userModel.findById(id);

        if(!user){
            return res.status(404).json({
                message: `User not found`
            })
        }
        const data = {
            fullName
        }

        const updatedProfile = await userModel.findByIdAndUpdate(id, data, {new: true}).select('-password -otp -otpExpiresAt');

        res.status(200).json({
            message: `User Profile updated successfully`,
            data: updatedProfile
        })
    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }       
}

