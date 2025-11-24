import { fileURLToPath } from 'url';
import { dirname } from 'path';
// REMOVED: DBService import (no longer needed)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mariadb from 'mariadb';
import authRoutes from './src/routes/authRoutes.js';
import dashboardRoutes from './src/routes/dashboardRoutes.js';
import profileRouter from './src/routes/profileRoutes.js';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// MariaDB connection pool (unchanged)
const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  connectionLimit: 10,
  allowPublicKeyRetrieval: true
});

// SIMPLIFIED DB initialization
async function initializeDB() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Connected to MariaDB!');
    conn.release();
    return pool;
  } catch (err) {
    // REMOVED: Automatic service start logic
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  }
}

// Table creation function (unchanged)
async function createTables() {
  // ... (same table creation logic)
}

// Middleware (unchanged)
app.use(cors());
app.use(express.json());
app.use('/api/profile', profileRouter);

// Database initialization (unchanged)
(async () => {
  await initializeDB();
  await createTables();
})();

// Inject database pool (unchanged)
app.use((req, res, next) => {
  req.db = pool;
  next();
});

// Routes (unchanged)
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Start server (unchanged)
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// SIMPLIFIED graceful shutdown
const gracefulShutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  
  server.close(async () => {
    console.log('🔒 HTTP server closed');
    
    // Close database connections (REMOVED service stop)
    try {
      await pool.end();
      console.log('🔌 Database connections closed');
    } catch (err) {
      console.error('❌ Error closing database pool:', err);
    }
    
    // REMOVED: DBService.stop() call
    process.exit(0);
  });
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Error handlers (unchanged)
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  gracefulShutdown('UNHANDLED_REJECTION');
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});
