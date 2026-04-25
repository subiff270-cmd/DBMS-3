const { query } = require('../config/database');

const addCareer = async (req, res, next) => {
  try {
    const { company_name, role, salary, start_date, end_date, is_current, description, location } = req.body;

    if (!company_name || !role || !start_date) {
      return res.status(400).json({ error: 'company_name, role, and start_date are required' });
    }

    // Get profile id
    const profileResult = await query('SELECT id FROM alumni_profiles WHERE user_id = $1', [req.user.id]);
    if (profileResult.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    const profileId = profileResult.rows[0].id;

    // If marking as current, unmark other current jobs
    if (is_current) {
      await query('UPDATE careers SET is_current = false WHERE profile_id = $1', [profileId]);
    }

    // Ensure company exists
    const companyCheck = await query('SELECT id FROM companies WHERE LOWER(name) = LOWER($1)', [company_name]);
    let companyId = null;
    if (companyCheck.rows.length > 0) {
      companyId = companyCheck.rows[0].id;
    } else {
      const newCompany = await query('INSERT INTO companies (name) VALUES ($1) RETURNING id', [company_name]);
      companyId = newCompany.rows[0].id;
    }

    const result = await query(
      `INSERT INTO careers (profile_id, company_id, company_name, role, salary, start_date, end_date, is_current, description, location)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [profileId, companyId, company_name, role, salary || null, start_date, end_date || null, is_current || false, description || null, location || null]
    );

    // Log activity
    await query(
      'INSERT INTO activity_log (user_id, action, description) VALUES ($1, $2, $3)',
      [req.user.id, 'career_add', `Added ${role} at ${company_name}`]
    );

    res.status(201).json({ career: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

const updateCareer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { company_name, role, salary, start_date, end_date, is_current, description, location } = req.body;

    const profileResult = await query('SELECT id FROM alumni_profiles WHERE user_id = $1', [req.user.id]);
    const profileId = profileResult.rows[0].id;

    if (is_current) {
      await query('UPDATE careers SET is_current = false WHERE profile_id = $1 AND id != $2', [profileId, id]);
    }

    const result = await query(
      `UPDATE careers SET
        company_name = COALESCE($1, company_name),
        role = COALESCE($2, role),
        salary = COALESCE($3, salary),
        start_date = COALESCE($4, start_date),
        end_date = $5,
        is_current = COALESCE($6, is_current),
        description = COALESCE($7, description),
        location = COALESCE($8, location),
        updated_at = NOW()
       WHERE id = $9 AND profile_id = $10
       RETURNING *`,
      [company_name, role, salary, start_date, end_date, is_current, description, location, id, profileId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Career entry not found' });
    }

    res.json({ career: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

const deleteCareer = async (req, res, next) => {
  try {
    const { id } = req.params;

    const profileResult = await query('SELECT id FROM alumni_profiles WHERE user_id = $1', [req.user.id]);
    const profileId = profileResult.rows[0].id;

    const result = await query('DELETE FROM careers WHERE id = $1 AND profile_id = $2 RETURNING id', [id, profileId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Career entry not found' });
    }

    res.json({ message: 'Career entry deleted' });
  } catch (err) {
    next(err);
  }
};

const getCareers = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user.id;
    const profileResult = await query('SELECT id FROM alumni_profiles WHERE user_id = $1', [userId]);
    if (profileResult.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const result = await query(
      'SELECT * FROM careers WHERE profile_id = $1 ORDER BY is_current DESC, start_date DESC',
      [profileResult.rows[0].id]
    );

    res.json({ careers: result.rows });
  } catch (err) {
    next(err);
  }
};

module.exports = { addCareer, updateCareer, deleteCareer, getCareers };
