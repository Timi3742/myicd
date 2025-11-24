
// /backend/src/utils/db.js
import mariadb from 'mariadb';

const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5,
  
  idleTimeout: 30000,       // Close idle connections after 30s
  acquireTimeout: 30000     // Wait max 30s to acquire connection
});

export default pool;
 
 
  
