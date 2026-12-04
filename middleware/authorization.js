const jwt = require('jsonwebtoken')
const userModel = require('../models/userModel')

const secret = process.env.JWT_SECRET


exports.authenticate = async (req, res, next)=>{
    try {
        const auth = req.headers.authorization

        if(!auth){
            return res.status(401).json({
                message: `Auth not found`
            })
        }

   

        const token = auth.split(' ')[1]

        const decodedToken = await jwt.verify(token, secret)

        const user = await userModel.findById(decodedToken.id)

        if(user == null){
            return res.status(401).json({
                message: `Auth failed: User not found`
            })
        }

        req.user = decodedToken

console.log(decodedToken)
        next()
        
    } catch (error) {

        if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
          return res.status(500).json({
            message: `Token is invalid or expired, please login again`
        })
        }    
    }
}