// Almacenamiento de imágenes. En desarrollo se guarda en disco (carpeta backend/uploads);
// la interfaz (saveImage / deleteByUrl) permite cambiar a Cloudinary sin tocar los controladores.
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const config = require('../config/env');
const HttpError = require('../utils/httpError');

// Se detecta el tipo real por los primeros bytes (no se confía en el nombre ni en el mimetype enviado)
function detectImageType(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: '.jpg' };
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: '.png' };
  if (buf.length >= 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return { ext: '.webp' };
  return null;
}

async function saveImage(buffer, folder) {
  const type = detectImageType(buffer);
  if (!type) throw new HttpError(400, 'El archivo no es una imagen válida. Usa JPG, PNG o WEBP.');
  const name = crypto.randomBytes(16).toString('hex') + type.ext;
  const dir = path.join(config.uploadDir, folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buffer);
  return { url: `/uploads/${folder}/${name}` };
}

// Elimina un archivo propio (ignora URLs externas y evita salir de la carpeta de subidas)
async function deleteByUrl(url) {
  if (!url || !url.startsWith('/uploads/')) return;
  const target = path.resolve(config.uploadDir, url.slice('/uploads/'.length));
  if (!target.startsWith(config.uploadDir + path.sep)) return;
  await fs.unlink(target).catch(() => {});
}

module.exports = { saveImage, deleteByUrl, detectImageType };
