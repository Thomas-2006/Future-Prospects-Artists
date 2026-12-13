const { Router } = require('express');
const ctrl = require('../controllers/artists.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const { singleImage } = require('../middleware/upload');

const router = Router();

// Rutas del artista autenticado (antes de /:id para que "me" no se confunda con un id)
router.get('/me', requireAuth, requireRole('artist'), ctrl.getOwn);
router.put('/me', requireAuth, requireRole('artist'), ctrl.updateOwn);
router.post('/me/avatar', requireAuth, requireRole('artist'), singleImage, ctrl.uploadAvatar);
router.post('/me/banner', requireAuth, requireRole('artist'), singleImage, ctrl.uploadBanner);

// Perfil público
router.get('/:id', ctrl.getPublic);

module.exports = router;
