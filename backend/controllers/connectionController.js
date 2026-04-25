const { query } = require('../config/database');

const sendRequest = async (req, res, next) => {
  try {
    const { receiverId } = req.body;
    const requesterId = req.user.id;

    if (requesterId === receiverId) {
      return res.status(400).json({ error: 'Cannot connect with yourself' });
    }

    // Check if connection already exists
    const existing = await query(
      `SELECT * FROM connections
       WHERE (requester_id = $1 AND receiver_id = $2) OR (requester_id = $2 AND receiver_id = $1)`,
      [requesterId, receiverId]
    );

    if (existing.rows.length > 0) {
      const conn = existing.rows[0];
      if (conn.status === 'accepted') {
        return res.status(400).json({ error: 'Already connected' });
      }
      if (conn.status === 'pending') {
        return res.status(400).json({ error: 'Connection request already pending' });
      }
      if (conn.status === 'rejected') {
        // Allow re-request
        await query(
          'UPDATE connections SET status = $1, requester_id = $2, receiver_id = $3, updated_at = NOW() WHERE id = $4',
          ['pending', requesterId, receiverId, conn.id]
        );
        return res.json({ message: 'Connection request re-sent' });
      }
    }

    await query(
      'INSERT INTO connections (requester_id, receiver_id, status) VALUES ($1, $2, $3)',
      [requesterId, receiverId, 'pending']
    );

    // Log activity
    await query(
      'INSERT INTO activity_log (user_id, action, description) VALUES ($1, $2, $3)',
      [requesterId, 'connection_request', 'Sent a connection request']
    );

    res.status(201).json({ message: 'Connection request sent' });
  } catch (err) {
    next(err);
  }
};

const respondToRequest = async (req, res, next) => {
  try {
    const { connectionId /* or id */ } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be "accept" or "reject"' });
    }

    const status = action === 'accept' ? 'accepted' : 'rejected';

    const result = await query(
      `UPDATE connections SET status = $1, updated_at = NOW()
       WHERE id = $2 AND receiver_id = $3 AND status = 'pending'
       RETURNING *`,
      [status, connectionId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Connection request not found' });
    }

    if (action === 'accept') {
      await query(
        'INSERT INTO activity_log (user_id, action, description) VALUES ($1, $2, $3)',
        [req.user.id, 'connection_accepted', 'Accepted a connection request']
      );
    }

    res.json({ message: `Connection ${status}`, connection: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

const getConnections = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const result = await query(
      `SELECT c.id as connection_id, c.status, c.created_at,
              CASE
                WHEN c.requester_id = $1 THEN c.receiver_id
                ELSE c.requester_id
              END as connected_user_id,
              p.first_name, p.last_name, p.headline, p.avatar_url, p.location,
              (SELECT company_name FROM careers WHERE profile_id = p.id AND is_current = true LIMIT 1) as current_company
       FROM connections c
       JOIN users u ON u.id = CASE WHEN c.requester_id = $1 THEN c.receiver_id ELSE c.requester_id END
       JOIN alumni_profiles p ON p.user_id = u.id
       WHERE (c.requester_id = $1 OR c.receiver_id = $1) AND c.status = 'accepted'
       ORDER BY c.updated_at DESC`,
      [userId]
    );

    res.json({ connections: result.rows });
  } catch (err) {
    next(err);
  }
};

const getPendingRequests = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT c.id as connection_id, c.created_at,
              c.requester_id,
              p.first_name, p.last_name, p.headline, p.avatar_url,
              (SELECT company_name FROM careers WHERE profile_id = p.id AND is_current = true LIMIT 1) as current_company
       FROM connections c
       JOIN alumni_profiles p ON p.user_id = c.requester_id
       WHERE c.receiver_id = $1 AND c.status = 'pending'
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );

    res.json({ requests: result.rows });
  } catch (err) {
    next(err);
  }
};

const getConnectionStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const result = await query(
      `SELECT id, status, requester_id, receiver_id FROM connections
       WHERE (requester_id = $1 AND receiver_id = $2) OR (requester_id = $2 AND receiver_id = $1)`,
      [req.user.id, userId]
    );

    if (result.rows.length === 0) {
      return res.json({ status: 'none' });
    }

    const conn = result.rows[0];
    res.json({
      connectionId: conn.id,
      status: conn.status,
      isRequester: conn.requester_id === req.user.id,
    });
  } catch (err) {
    next(err);
  }
};

const removeConnection = async (req, res, next) => {
  try {
    const { connectionId } = req.params;

    const result = await query(
      'DELETE FROM connections WHERE id = $1 AND (requester_id = $2 OR receiver_id = $2) RETURNING id',
      [connectionId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Connection not found' });
    }

    res.json({ message: 'Connection removed' });
  } catch (err) {
    next(err);
  }
};

module.exports = { sendRequest, respondToRequest, getConnections, getPendingRequests, getConnectionStatus, removeConnection };
