 
import mariadb from 'mariadb';
import dotenv from 'dotenv';

dotenv.config();

const config = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  connectionLimit: 10
};

const pool = mariadb.createPool(config);

try {
  const conn = await pool.getConnection();
  
  // Create database if not exists
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`
  );
  
  // Switch to database
  await conn.query(`USE ${process.env.DB_NAME}`);
  
  // Create users table with complete schema
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      statux ENUM('active', 'inactive', 'pending') DEFAULT 'pending',
      role ENUM('admin', 'user', 'editor') DEFAULT 'user',
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  
  console.log('✅ Database & tables verified/created');
  conn.release();
} catch (err) {
  console.error('❌ Setup failed:', err.message);
  process.exit(1);
}

// Reconfigure pool to use the database
pool.config.database = process.env.DB_NAME;

export default pool;
 