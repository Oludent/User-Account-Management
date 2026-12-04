const multer = require('multer')

const storage = multer.diskStorage({
    destination: (req, file, cb)=>{
        cb(null, './gallery')

    },
    filename: (req, file, cb)=>{
        const date = Date.now();
        const randomNumber = Math.floor(Math.random() * 1E8);
        const extension = file.originalname.split('.').pop();
        const fileName = `IMG_${date}_${randomNumber}.${extension}`;
        cb(null, fileName)

    }
})

const fileFilter = (req, file, cb)=>{
    if(file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/') || file.mimetype.startsWith('application/pdf')){
        cb(null, true)
    }else{
        cb(new Error(`Only images, videos and pdf are allowed`))
    }
}

const limits = {
    fileSize: 1024 * 1024 * 10
}


const upload = multer({
    storage,
    fileFilter,
    limits
})

module.exports = upload