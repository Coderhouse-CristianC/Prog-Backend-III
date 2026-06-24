const express = require('express');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config');

const router = express.Router();

const VALID_USERNAME = 'admin';
const VALID_PASSWORD = '1234';

router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (username !== VALID_USERNAME || password !== VALID_PASSWORD) {
        return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const payload = {
        id: 1,
        username: 'admin',
        role: 'admin',
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.json({ token });
});

module.exports = router;
