const { query } = require('../config/database');

const getProfile = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user.id;

    const result = await query(
      `SELECT p.*, u.email, u.role, u.created_at as joined_at,
              COALESCE(
                json_agg(DISTINCT jsonb_build_object('id', s.id, 'name', s.name, 'category', s.category))
                FILTER (WHERE s.id IS NOT NULL), '[]'
              ) as skills,
              COALESCE(
                json_agg(DISTINCT jsonb_build_object(
                  'id', c.id, 'company_name', c.company_name, 'role', c.role,
                  'salary', c.salary, 'start_date', c.start_date, 'end_date', c.end_date,
                  'is_current', c.is_current, 'description', c.description, 'location', c.location
                )) FILTER (WHERE c.id IS NOT NULL), '[]'
              ) as careers
       FROM alumni_profiles p
       JOIN users u ON u.id = p.user_id
       LEFT JOIN profile_skills ps ON ps.profile_id = p.id
       LEFT JOIN skills s ON s.id = ps.skill_id
       LEFT JOIN careers c ON c.profile_id = p.id
       WHERE p.user_id = $1
       GROUP BY p.id, u.email, u.role, u.created_at`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({ profile: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const {
      first_name, last_name, headline, bio, graduation_year,
      degree, department, phone, location,
      linkedin_url, github_url, website_url, skills
    } = req.body;

    const result = await query(
      `UPDATE alumni_profiles SET
        first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        headline = COALESCE($3, headline),
        bio = COALESCE($4, bio),
        graduation_year = COALESCE($5, graduation_year),
        degree = COALESCE($6, degree),
        department = COALESCE($7, department),
        phone = COALESCE($8, phone),
        location = COALESCE($9, location),
        linkedin_url = COALESCE($10, linkedin_url),
        github_url = COALESCE($11, github_url),
        website_url = COALESCE($12, website_url),
        updated_at = NOW()
       WHERE user_id = $13
       RETURNING *`,
      [first_name, last_name, headline, bio, graduation_year,
       degree, department, phone, location,
       linkedin_url, github_url, website_url, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Update skills if provided
    if (skills && Array.isArray(skills)) {
      const profileId = result.rows[0].id;
      await query('DELETE FROM profile_skills WHERE profile_id = $1', [profileId]);

      for (const skillName of skills) {
        let skillResult = await query('SELECT id FROM skills WHERE name = $1', [skillName]);
        if (skillResult.rows.length === 0) {
          skillResult = await query(
            'INSERT INTO skills (name) VALUES ($1) RETURNING id',
            [skillName]
          );
        }
        await query(
          'INSERT INTO profile_skills (profile_id, skill_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [profileId, skillResult.rows[0].id]
        );
      }
    }

    // Log activity
    await query(
      'INSERT INTO activity_log (user_id, action, description) VALUES ($1, $2, $3)',
      [req.user.id, 'profile_update', 'Updated their profile']
    );

    res.json({ message: 'Profile updated', profile: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

const searchAlumni = async (req, res, next) => {
  try {
    const { search, company, skill, department, graduation_year, page = 1, limit = 12, sort = 'name' } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE u.is_active = true AND u.is_blocked = false';
    const params = [];
    let paramCount = 0;

    if (search) {
      paramCount++;
      whereClause += ` AND (
        LOWER(p.first_name || ' ' || p.last_name) LIKE LOWER($${paramCount})
        OR LOWER(p.headline) LIKE LOWER($${paramCount})
      )`;
      params.push(`%${search}%`);
    }

    if (company) {
      paramCount++;
      whereClause += ` AND EXISTS (
        SELECT 1 FROM careers c2 WHERE c2.profile_id = p.id AND LOWER(c2.company_name) LIKE LOWER($${paramCount})
      )`;
      params.push(`%${company}%`);
    }

    if (skill) {
      paramCount++;
      whereClause += ` AND EXISTS (
        SELECT 1 FROM profile_skills ps2
        JOIN skills s2 ON s2.id = ps2.skill_id
        WHERE ps2.profile_id = p.id AND LOWER(s2.name) LIKE LOWER($${paramCount})
      )`;
      params.push(`%${skill}%`);
    }

    if (department) {
      paramCount++;
      whereClause += ` AND p.department = $${paramCount}`;
      params.push(department);
    }

    if (graduation_year) {
      paramCount++;
      whereClause += ` AND p.graduation_year = $${paramCount}`;
      params.push(parseInt(graduation_year));
    }

    let orderClause = 'ORDER BY p.first_name ASC';
    if (sort === 'recent') orderClause = 'ORDER BY u.created_at DESC';
    if (sort === 'year') orderClause = 'ORDER BY p.graduation_year DESC NULLS LAST';

    // Count total
    const countResult = await query(
      `SELECT COUNT(*) FROM alumni_profiles p JOIN users u ON u.id = p.user_id ${whereClause}`,
      params
    );

    paramCount++;
    params.push(parseInt(limit));
    paramCount++;
    params.push(parseInt(offset));

    const result = await query(
      `SELECT p.id, p.user_id, p.first_name, p.last_name, p.headline, p.avatar_url,
              p.graduation_year, p.degree, p.department, p.location,
              u.email,
              (SELECT company_name FROM careers WHERE profile_id = p.id AND is_current = true LIMIT 1) as current_company,
              (SELECT role FROM careers WHERE profile_id = p.id AND is_current = true LIMIT 1) as current_role
       FROM alumni_profiles p
       JOIN users u ON u.id = p.user_id
       ${whereClause}
       ${orderClause}
       LIMIT $${paramCount - 1} OFFSET $${paramCount}`,
      params
    );

    res.json({
      alumni: result.rows,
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

const getAllSkills = async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM skills ORDER BY name');
    res.json({ skills: result.rows });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile, searchAlumni, getAllSkills };
