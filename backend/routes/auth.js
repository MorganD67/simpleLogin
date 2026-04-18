const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const SECRET = 'mi_clave_secreta_123';

router.post('/register', async (req, res) => {
    const { nombre, apellido, email, password } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        const [r] = await db.query(
        'INSERT INTO usuarios (nombre, apellido, email, password) VALUES (?,?,?,?)',
        [nombre, apellido, email, hash]
        );
        res.json({ success: true, id: r.insertId });
    } catch (e) {
        res.status(400).json({ error: 'El correo ya está registrado.' });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const [[user]] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'Credenciales incorrectas.' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Credenciales incorrectas.' });
    const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: '8h' });
    res.json({ token, user: { id: user.id, nombre: user.nombre, email: user.email } });
    });

    router.get('/users', auth, async (req, res) => {
    const [rows] = await db.query('SELECT id, nombre, apellido, email, rol FROM usuarios');
    res.json(rows);
    });

    router.put('/users/:id', auth, async (req, res) => {
    const { nombre, apellido, email, password } = req.body;
    let query = 'UPDATE usuarios SET nombre=?, apellido=?, email=? WHERE id=?';
    let params = [nombre, apellido, email, req.params.id];
    if (password) {
    const hash = await bcrypt.hash(password, 10);
    query = 'UPDATE usuarios SET nombre=?, apellido=?, email=?, password=? WHERE id=?';
    params = [nombre, apellido, email, hash, req.params.id];
    }
    await db.query(query, params);
    res.json({ success: true });
    });

    router.delete('/users/:id', auth, async (req, res) => {
    await db.query('DELETE FROM usuarios WHERE id = ?', [req.params.id]);
    res.json({ success: true });
    });

    function auth(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Sin token.' });
    try {
    req.user = jwt.verify(token, SECRET);
    next();
    } catch {
    res.status(401).json({ error: 'Token inválido.' });
}
}

module.exports = router;