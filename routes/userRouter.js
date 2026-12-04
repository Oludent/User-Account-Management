const router = require('express').Router()


const {userSignUp, resendUserOtp, userVerifyEmail, userLogin, userForgotPassword, userResetPassword, userChangePassword, getUserProfile, uploadFile, updateUserProfile} = require('../controllers/userController')


const{userSignUpValidator, userVerifyEmailValidator, userLoginValidator, userResetPasswordValidator} = require('../middleware/validation')

const { authenticate } = require('../middleware/authorization')


const upload = require('../middleware/multer')






router.post('/signup-user', userSignUpValidator, userSignUp),

router.post('/resend-otp', resendUserOtp)

router.post('/verify-email',userVerifyEmailValidator , userVerifyEmail);

router.post('/user-login',userLoginValidator, userLogin);

router.post('/forgot-password', userForgotPassword);

router.post('/reset-password', userResetPasswordValidator, userResetPassword);

router.patch('/change-password', authenticate, userChangePassword)

router.get('/get-profile', authenticate,  getUserProfile )

router.patch('/upload-file', authenticate, upload.single('profilePicture'), uploadFile);

router.patch('/update-profile', authenticate, updateUserProfile);


module.exports = router