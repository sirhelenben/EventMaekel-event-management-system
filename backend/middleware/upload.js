const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'EventMeakel', 
    resource_type: 'auto',  
  },
});

// limits: cap file size so a huge accidental upload doesn't hang the server or eat your free quota fast
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB per file
});

module.exports = upload;