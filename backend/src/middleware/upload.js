const multer = require('multer');
const config = require('../config/env');
const HttpError = require('../utils/httpError');

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxImageBytes, files: 1, fields: 5 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype)) return cb(new HttpError(400, 'Formato no permitido. Usa JPG, PNG o WEBP.'));
    cb(null, true);
  },
});

module.exports = { singleImage: upload.single('image') };
