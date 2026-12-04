const Joi = require('joi');

exports.userSignUpValidator = (req, res, next)=>{
    const userSchema = Joi.object({
        fullName: Joi.string().trim().pattern(new RegExp("^[\\p{L}]+([\\s'\\-\\.][\\p{L}]+)*$", "u")).required().messages({
            "any.required": "Fullname is required",
            "string.empty": "Fullname cannot be empty",
            "string.pattern.base": "Fullname must contain only letters, spaces, hyphens, apostrophes, and periods"
        }),
         email: Joi.string().trim().email().required().messages({
            "any.required": "Email is required",
            "string.empty": "Email cannot be empty",
            "string.email": "Email must be a valid email address"
        }),
        password: Joi.string().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'
)).required().messages({
            "any.required": "Password is required",
            "string.empty": "Password is not allowed to be empty",
            "string.pattern.base": "Password must contain at least a Lowercase, Uppercase,Digit and a Special Character and must be at least 8 Characters"
        }),
        confirmPassword: Joi.string().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'
)).required().messages({
            "any.required": "Confirm password is required",
            "string.empty": "Confirm password is not allowed to be empty",
            "string.pattern.base": "Confirm password must contain at least a Lowercase, Uppercase,Digit and a Special Character and must be at least 8 Characters"
        }),

    })
    const {error} = userSchema.validate(req.body)
    if(error){
        return res.status(400).json({
            message: error.details[0].message
        })
    }

    next()
}

exports.userVerifyEmailValidator = (req, res, next)=>{
     const emailSchema = Joi.object({
        email: Joi.string().trim().email().required().messages({
            "any.required": "Email is required",
            "string.empty": "Email cannot be empty",
            "string.email": "Email must be a valid email address"
        }),
       otp: Joi.string().trim().required().messages({
             "any.required": "OTP is required",
             "string.empty": "OTP cannot be empty"
        }),

    })

    
    const {error} = emailSchema.validate(req.body)
    if(error){
        return res.status(400).json({
            message: error.details[0].message
        })

    }

next()    
};


exports.userLoginValidator = (req, res, next) =>{
    const loginSchema = Joi.object({
        email: Joi.string().trim().email().required().messages({
            "any.required": "Email is required",
            "string.empty": "Email cannot be empty",
            "string.email": "Email must be a valid email address"
        }),
        password: Joi.string().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'
)).required().messages({
            "any.required": "Password is required",
            "string.empty": "Password is not allowed to be empty",
            "string.pattern.base": "Password must contain at least a Lowercase, Uppercase,Digit and a Special Character and must be at least 8 Characters"
        })

    })

    
    const {error} = loginSchema.validate(req.body)
    if(error){
        return res.status(400).json({
            message: error.details[0].message
        })

    }

next()    
};




exports.userResetPasswordValidator = (req, res, next)=>{
    const resetSchema = Joi.object({
         email: Joi.string().trim().email().required().messages({
            "any.required": "Email is required",
            "string.empty": "Email cannot be empty",
            "string.email": "Email must be a valid email address"
        }),
        otp: Joi.string().trim().required().messages({
             "any.required": "OTP is required",
             "string.empty": "OTP cannot be empty"
        }),
        newPassword: Joi.string().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'
)).required().messages({
            "any.required": "New password is required",
            "string.empty": "New password is not allowed to be empty",
            "string.pattern.base": "New password must contain at least a Lowercase, Uppercase,Digit and a Special Character and must be at least 8 Characters"
        }),
        confirmPassword: Joi.string().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'
)).required().messages({
            "any.required": "Confirm password is required",
            "string.empty": "Confirm password is not allowed to be empty",
            "string.pattern.base": "Confirm password must contain at least a Lowercase, Uppercase,Digit and a Special Character and must be at least 8 Characters"
        })


    })


    const {error} = resetSchema.validate(req.body)
    if(error){
        return res.status(400).json({
            message: error.details[0].message
        })

    }


next()
};