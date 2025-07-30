const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const path = require('path');
const { pool } = require('./scripts/db-config');
require('dotenv').config();

const PORT = process.env.PORT || 5501;

const app = express();

// Configuración de CORS para permitir solicitudes desde el frontend
app.use(cors({
    origin: [
        'http://localhost:5501',
        'http://127.0.0.1:5501',
        'https://your-app.netlify.app', // Reemplaza con tu dominio de Netlify
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Middleware para logging de solicitudes
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Agregar endpoint de health check antes de las otras rutas
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Rutas de autenticación
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Agregar logging para debug
        console.log('Registro solicitado:', { username });

        if (!username || !password) {
            return res.status(400).json({ error: 'Username y password son requeridos' });
        }

        // Verificar si el usuario ya existe
        const [existingUsers] = await pool.execute(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ error: 'El usuario ya existe' });
        }

        // Encriptar contraseña
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
        // Insertar nuevo usuario
        const [result] = await pool.execute(
            'INSERT INTO users (username, password_hash) VALUES (?, ?)',
            [username, hashedPassword]
        );

        // Crear personaje inicial para el usuario
        await pool.execute(
            'INSERT INTO characters (user_id, level, exp, exp_to_level, physical_points, mental_points, social_points, financial_points, spiritual_points) VALUES (?, 1, 0, 100, 0, 0, 0, 0, 0)',
            [result.insertId]
        );

        // Crear ranking inicial
        await pool.execute(
            'INSERT INTO rankings (user_id, total_points, rank_position) VALUES (?, 0, (SELECT COUNT(*) FROM users))',
            [result.insertId]
        );

        res.json({ 
            message: 'Usuario registrado exitosamente',
            userId: result.insertId,
            username: username
        });
    } catch (error) {
        console.error('Error detallado en el registro:', error);
        res.status(500).json({ 
            error: 'Error en el servidor',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Agregar logging para debug
        console.log('Login solicitado:', { username });

        if (!username || !password) {
            return res.status(400).json({ error: 'Username y password son requeridos' });
        }

        // Buscar usuario
        const [users] = await pool.execute(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Usuario no encontrado' });
        }

        // Verificar contraseña
        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);

        if (!validPassword) {
            return res.status(401).json({ error: 'Contraseña incorrecta' });
        }

        // Obtener datos del personaje
        const [characters] = await pool.execute(
            'SELECT * FROM characters WHERE user_id = ?',
            [user.id]
        );

        res.json({
            message: 'Login exitoso',
            user: {
                id: user.id,
                username: user.username,
                character: characters[0]
            }
        });
    } catch (error) {
        console.error('Error detallado en el login:', error);
        res.status(500).json({ 
            error: 'Error en el servidor',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Rutas de Rankings
app.get('/api/rankings', async (req, res) => {
    try {
        const [rankings] = await pool.execute(`
            SELECT 
                r.rank_position,
                u.username,
                c.level,
                c.physical_points + c.mental_points + c.social_points + 
                c.financial_points + c.spiritual_points as total_points,
                c.physical_points,
                c.mental_points,
                c.social_points,
                c.financial_points,
                c.spiritual_points
            FROM rankings r
            JOIN users u ON r.user_id = u.id
            JOIN characters c ON u.id = c.user_id
            ORDER BY rank_position ASC
            LIMIT 10
        `);
        
        res.json(rankings);
    } catch (error) {
        console.error('Error al obtener rankings:', error);
        res.status(500).json({ error: 'Error al obtener rankings' });
    }
});

// Ruta para actualizar puntos
app.post('/api/update-points', async (req, res) => {
    try {
        const { userId, category, points } = req.body;
        
        // Validar parámetros
        if (!userId || !category || points === undefined) {
            return res.status(400).json({ error: 'Faltan parámetros requeridos' });
        }

        // Validar categoría
        const validCategories = ['physical', 'mental', 'social', 'financial', 'spiritual'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({ error: 'Categoría inválida' });
        }

        // Actualizar puntos del personaje
        await pool.execute(
            `UPDATE characters 
             SET ${category}_points = ${category}_points + ?
             WHERE user_id = ?`,
            [points, userId]
        );        // Recalcular ranking
        await pool.execute(`
            UPDATE rankings r
            JOIN (
                SELECT 
                    c.user_id,
                    (c.physical_points + c.mental_points + c.social_points + 
                     c.financial_points + c.spiritual_points) as total,
                    @rank := @rank + 1 as new_rank
                FROM characters c,
                (SELECT @rank := 0) r
                ORDER BY total DESC
            ) ranks ON r.user_id = ranks.user_id
            SET r.rank_position = ranks.new_rank,
                r.total_points = ranks.total
            WHERE r.user_id = ?
        `, [userId]);        const [newRank] = await pool.execute(
            'SELECT rank_position, total_points FROM rankings WHERE user_id = ?',
            [userId]
        );
        
        res.json({
            message: 'Puntos actualizados exitosamente',
            newRank: newRank[0]
        });
    } catch (error) {
        console.error('Error al actualizar puntos:', error);
        res.status(500).json({ error: 'Error al actualizar puntos' });
    }
});

// Modificar el inicio del servidor para mejor manejo de errores
const startServer = async () => {
    try {
        // Verificar conexión a la base de datos primero
        const connection = await pool.getConnection();
        console.log('Base de datos conectada exitosamente');
        connection.release();

        // Iniciar el servidor
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Error al iniciar el servidor:', error);
        process.exit(1);
    }
};

process.on('SIGINT', () => {
    pool.end(() => {
        console.log('Pool de conexiones cerrado');
        process.exit(0);
    });
});

// Iniciar el servidor
startServer();
