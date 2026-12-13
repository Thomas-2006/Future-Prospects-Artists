const { Router } = require('express');
const ctrl = require('../controllers/users.controller');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.get('/me/export', requireAuth, ctrl.exportData);
router.delete('/me', requireAuth, ctrl.deleteAccount);

module.exports = router;
