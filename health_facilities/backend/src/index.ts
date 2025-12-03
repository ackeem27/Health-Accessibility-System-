import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import facilitiesRouter from './routes/facilities';
import pool from './config/database';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
}));
app.use(express.json());

// Routes
app.use('/api', facilitiesRouter);

// Health check
app.get('/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT PostGIS_Version() as version');
        res.json({
            status: 'healthy',
            database: 'connected',
            postgis_version: result.rows[0].version
        });
    } catch (error) {
        res.status(500).json({
            status: 'unhealthy',
            database: 'disconnected',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    pool.end();
    process.exit(0);
});
