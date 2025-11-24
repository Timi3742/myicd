 
// /backend/src/controllers/dashboardController.js
import pool from '../utils/db.js';

export const getDashboard = async (req, res) => {
  try {
    const conn = await pool.getConnection();
    
    // Example queries (customize to your needs)
    const [userStats] = await conn.query(
      `SELECT COUNT(*) AS total_users,
              SUM(CASE WHEN active THEN 1 ELSE 0 END) AS active_users 
       FROM users`
    );

    const [recentActivity] = await conn.query(
      `SELECT event_type, COUNT(*) AS count 
       FROM activity_log 
       WHERE timestamp > DATE_SUB(NOW(), INTERVAL 7 DAY)
       GROUP BY event_type`
    );

    conn.release();

    res.json({
      userMetrics: userStats[0],
      activityMetrics: recentActivity,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
