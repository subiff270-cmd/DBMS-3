const { query } = require('../config/database');

const getDashboardStats = async (req, res, next) => {
  try {
    // Total alumni
    const totalAlumni = await query("SELECT COUNT(*) FROM users WHERE role = 'alumni' AND is_active = true");

    // Active users (logged in within 30 days)
    const activeUsers = await query(
      "SELECT COUNT(*) FROM users WHERE updated_at >= NOW() - INTERVAL '30 days' AND is_active = true"
    );

    // Average salary
    const avgSalary = await query(
      'SELECT ROUND(AVG(salary), 2) as avg_salary FROM careers WHERE salary IS NOT NULL AND salary > 0'
    );

    // Placement rate (alumni with at least one career entry)
    const placedAlumni = await query(
      `SELECT COUNT(DISTINCT p.id) FROM alumni_profiles p
       JOIN careers c ON c.profile_id = p.id`
    );
    const totalProfiles = await query('SELECT COUNT(*) FROM alumni_profiles');
    const placementRate = totalProfiles.rows[0].count > 0
      ? Math.round((placedAlumni.rows[0].count / totalProfiles.rows[0].count) * 100)
      : 0;

    // Salary distribution
    const salaryDistribution = await query(
      `SELECT
        CASE
          WHEN salary < 50000 THEN '< 50K'
          WHEN salary >= 50000 AND salary < 100000 THEN '50K-100K'
          WHEN salary >= 100000 AND salary < 150000 THEN '100K-150K'
          WHEN salary >= 150000 AND salary < 200000 THEN '150K-200K'
          ELSE '200K+'
        END as range,
        COUNT(*) as count
       FROM careers WHERE salary IS NOT NULL AND salary > 0
       GROUP BY range
       ORDER BY MIN(salary)`
    );

    // Alumni growth by year
    const alumniGrowth = await query(
      `SELECT graduation_year as year, COUNT(*) as count
       FROM alumni_profiles
       WHERE graduation_year IS NOT NULL
       GROUP BY graduation_year
       ORDER BY graduation_year`
    );

    // Top hiring companies
    const topCompanies = await query(
      `SELECT company_name, COUNT(*) as hires
       FROM careers
       GROUP BY company_name
       ORDER BY hires DESC
       LIMIT 10`
    );

    // Recent activity
    const recentActivity = await query(
      `SELECT a.*, p.first_name, p.last_name, p.avatar_url
       FROM activity_log a
       LEFT JOIN alumni_profiles p ON p.user_id = a.user_id
       ORDER BY a.created_at DESC
       LIMIT 15`
    );

    // Top skills
    const topSkills = await query(
      `SELECT s.name, COUNT(ps.profile_id) as count
       FROM skills s
       JOIN profile_skills ps ON ps.skill_id = s.id
       GROUP BY s.id, s.name
       ORDER BY count DESC
       LIMIT 10`
    );

    // Department distribution
    const departmentStats = await query(
      `SELECT department, COUNT(*) as count
       FROM alumni_profiles
       WHERE department IS NOT NULL
       GROUP BY department
       ORDER BY count DESC`
    );

    res.json({
      stats: {
        totalAlumni: parseInt(totalAlumni.rows[0].count),
        activeUsers: parseInt(activeUsers.rows[0].count),
        avgSalary: parseFloat(avgSalary.rows[0].avg_salary) || 0,
        placementRate,
      },
      charts: {
        salaryDistribution: salaryDistribution.rows,
        alumniGrowth: alumniGrowth.rows,
        topCompanies: topCompanies.rows,
        topSkills: topSkills.rows,
        departmentStats: departmentStats.rows,
      },
      recentActivity: recentActivity.rows,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats };
