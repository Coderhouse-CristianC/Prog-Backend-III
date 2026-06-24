const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/profile', authMiddleware, (req, res) => {
    return res.json({
        message: 'Acceso concedido a la ruta protegida',
        user: req.user,
    });
});

module.exports = router;
