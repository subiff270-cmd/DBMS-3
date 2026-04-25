const { query } = require('../config/database');

const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, role, status } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramCount = 0;

    if (search) {
      paramCount++;
      whereClause += ` AND (
        LOWER(p.first_name || ' ' || p.last_name) LIKE LOWER($${paramCount})
        OR LOWER(u.email) LIKE LOWER($${paramCount})
      )`;
      params.push(`%${search}%`);
    }

    if (role) {
      paramCount++;
      whereClause += ` AND u.role = $${paramCount}`;
      params.push(role);
    }

    if (status === 'active') {
      whereClause += ' AND u.is_active = true AND u.is_blocked = false';
    } else if (status === 'blocked') {
      whereClause += ' AND u.is_blocked = true';
    } else if (status === 'inactive') {
      whereClause += ' AND u.is_active = false';
    }

    const countResult = await query(
      `SELECT COUNT(*) FROM users u LEFT JOIN alumni_profiles p ON p.user_id = u.id ${whereClause}`,
      params
    );

    paramCount++;
    params.push(parseInt(limit));
    paramCount++;
    params.push(parseInt(offset));

    const result = await query(
      `SELECT u.id, u.email, u.role, u.is_active, u.is_blocked, u.created_at,
              p.first_name, p.last_name, p.avatar_url, p.department, p.graduation_year
       FROM users u
       LEFT JOIN alumni_profiles p ON p.user_id = u.id
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT $${paramCount - 1} OFFSET $${paramCount}`,
      params
    );

    res.json({
      users: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(countResult.rows[0].count / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

const toggleBlockUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (userId === req.user.id) {
      return res.status(400).json({ error: 'Cannot block yourself' });
    }

    const result = await query(
      'UPDATE users SET is_blocked = NOT is_blocked, updated_at = NOW() WHERE id = $1 RETURNING id, is_blocked',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const status = result.rows[0].is_blocked ? 'blocked' : 'unblocked';
    res.json({ message: `User ${status}`, user: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (userId === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete yourself' });
    }

    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id', [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

const changeUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['admin', 'alumni'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const result = await query(
      'UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 RETURNING id, role',
      [role, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'Role updated', user: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

const getAdminInsights = async (req, res, next) => {
  try {
    const totalUsers = await query('SELECT COUNT(*) FROM users');
    const totalAdmins = await query("SELECT COUNT(*) FROM users WHERE role = 'admin'");
    const blockedUsers = await query('SELECT COUNT(*) FROM users WHERE is_blocked = true');
    const totalConnections = await query("SELECT COUNT(*) FROM connections WHERE status = 'accepted'");
    const totalCareers = await query('SELECT COUNT(*) FROM careers');
    const totalCompanies = await query('SELECT COUNT(DISTINCT company_name) FROM careers');

    const registrationTrend = await query(
      `SELECT DATE_TRUNC('month', created_at) as month, COUNT(*) as count
       FROM users
       WHERE created_at >= NOW() - INTERVAL '12 months'
       GROUP BY month
       ORDER BY month`
    );

    res.json({
      insights: {
        totalUsers: parseInt(totalUsers.rows[0].count),
        totalAdmins: parseInt(totalAdmins.rows[0].count),
        blockedUsers: parseInt(blockedUsers.rows[0].count),
        totalConnections: parseInt(totalConnections.rows[0].count),
        totalCareers: parseInt(totalCareers.rows[0].count),
        totalCompanies: parseInt(totalCompanies.rows[0].count),
      },
      registrationTrend: registrationTrend.rows,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, toggleBlockUser, deleteUser, changeUserRole, getAdminInsights };
