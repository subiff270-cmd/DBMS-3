const bcrypt = require('bcryptjs');
const { pool, query } = require('../config/database');

const seedData = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Create tables from schema
    const fs = require('fs');
    const path = require('path');
    const schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');

    await pool.query(schema);
    console.log('✅ Schema created');

    // Create admin user
    const adminHash = await bcrypt.hash('admin123', 12);
    const adminResult = await query(
      "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin') ON CONFLICT (email) DO NOTHING RETURNING id",
      ['admin@alumni.com', adminHash]
    );

    if (adminResult.rows.length > 0) {
      await query(
        `INSERT INTO alumni_profiles (user_id, first_name, last_name, headline, department, graduation_year, degree)
         VALUES ($1, 'System', 'Admin', 'Platform Administrator', 'Computer Science', 2020, 'B.Tech')
         ON CONFLICT (user_id) DO NOTHING`,
        [adminResult.rows[0].id]
      );
    }
    console.log('✅ Admin user created (admin@alumni.com / admin123)');

    // Create sample alumni
    const alumniData = [
      { email: 'rahul.sharma@alumni.com', first: 'Rahul', last: 'Sharma', headline: 'Senior Software Engineer at Google', dept: 'Computer Science', year: 2019, degree: 'B.Tech', location: 'Bangalore, India', bio: 'Passionate about building scalable systems and mentoring aspiring engineers.' },
      { email: 'priya.patel@alumni.com', first: 'Priya', last: 'Patel', headline: 'Product Manager at Microsoft', dept: 'Information Technology', year: 2020, degree: 'B.Tech', location: 'Hyderabad, India', bio: 'Building products that impact millions of users worldwide.' },
      { email: 'arjun.kumar@alumni.com', first: 'Arjun', last: 'Kumar', headline: 'Data Scientist at Amazon', dept: 'Computer Science', year: 2018, degree: 'M.Tech', location: 'Seattle, USA', bio: 'ML enthusiast focused on recommendation systems.' },
      { email: 'neha.gupta@alumni.com', first: 'Neha', last: 'Gupta', headline: 'UX Designer at Apple', dept: 'Design', year: 2021, degree: 'B.Des', location: 'Cupertino, USA', bio: 'Designing intuitive experiences for the next generation of products.' },
      { email: 'vikram.singh@alumni.com', first: 'Vikram', last: 'Singh', headline: 'DevOps Engineer at Netflix', dept: 'Computer Science', year: 2017, degree: 'B.Tech', location: 'Los Gatos, USA', bio: 'Infrastructure as code enthusiast. Kubernetes ninja.' },
      { email: 'ananya.rao@alumni.com', first: 'Ananya', last: 'Rao', headline: 'Backend Developer at Stripe', dept: 'Computer Science', year: 2020, degree: 'B.Tech', location: 'San Francisco, USA', bio: 'Building the future of internet payments.' },
      { email: 'karthik.nair@alumni.com', first: 'Karthik', last: 'Nair', headline: 'ML Engineer at Meta', dept: 'AI & ML', year: 2019, degree: 'M.Tech', location: 'Menlo Park, USA', bio: 'Working on large-scale ML systems for content recommendations.' },
      { email: 'sneha.reddy@alumni.com', first: 'Sneha', last: 'Reddy', headline: 'Frontend Engineer at Spotify', dept: 'Information Technology', year: 2021, degree: 'B.Tech', location: 'Stockholm, Sweden', bio: 'Building music experiences that bring joy to millions.' },
      { email: 'aditya.joshi@alumni.com', first: 'Aditya', last: 'Joshi', headline: 'Consultant at McKinsey', dept: 'Business', year: 2018, degree: 'MBA', location: 'Mumbai, India', bio: 'Strategy consultant helping Fortune 500 companies transform.' },
      { email: 'meera.das@alumni.com', first: 'Meera', last: 'Das', headline: 'Full Stack Developer at Razorpay', dept: 'Computer Science', year: 2022, degree: 'B.Tech', location: 'Bangalore, India', bio: 'Fintech enthusiast building payment solutions for India.' },
      { email: 'rohan.mehta@alumni.com', first: 'Rohan', last: 'Mehta', headline: 'Investment Analyst at Goldman Sachs', dept: 'Finance', year: 2019, degree: 'B.Com', location: 'New York, USA', bio: 'Analyzing markets and building quantitative models.' },
      { email: 'divya.krishnan@alumni.com', first: 'Divya', last: 'Krishnan', headline: 'Cloud Architect at AWS', dept: 'Computer Science', year: 2016, degree: 'M.Tech', location: 'Seattle, USA', bio: 'Designing cloud-native architectures for enterprises.' },
    ];

    const skillMapping = {
      'Rahul': ['JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
      'Priya': ['Python', 'SQL', 'Figma', 'TypeScript'],
      'Arjun': ['Python', 'Machine Learning', 'Data Science', 'PostgreSQL', 'AWS'],
      'Neha': ['Figma', 'JavaScript', 'React', 'TypeScript'],
      'Vikram': ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'Go', 'Python'],
      'Ananya': ['Go', 'PostgreSQL', 'Redis', 'Docker', 'GraphQL'],
      'Karthik': ['Python', 'Machine Learning', 'Data Science', 'C++', 'AWS'],
      'Sneha': ['TypeScript', 'React', 'Vue.js', 'JavaScript', 'Figma'],
      'Aditya': ['Python', 'SQL', 'Data Science'],
      'Meera': ['JavaScript', 'React', 'Node.js', 'MongoDB', 'TypeScript'],
      'Rohan': ['Python', 'SQL', 'Data Science'],
      'Divya': ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Python', 'Go'],
    };

    const careerMapping = {
      'Rahul': [
        { company: 'Infosys', role: 'Junior Developer', salary: 45000, start: '2019-07-01', end: '2020-12-31', current: false },
        { company: 'Google', role: 'Senior Software Engineer', salary: 185000, start: '2021-01-15', end: null, current: true },
      ],
      'Priya': [
        { company: 'TCS', role: 'Business Analyst', salary: 38000, start: '2020-06-01', end: '2021-08-31', current: false },
        { company: 'Microsoft', role: 'Product Manager', salary: 165000, start: '2021-09-15', end: null, current: true },
      ],
      'Arjun': [
        { company: 'Wipro', role: 'Data Analyst', salary: 40000, start: '2018-07-01', end: '2020-03-31', current: false },
        { company: 'Amazon', role: 'Data Scientist', salary: 175000, start: '2020-04-15', end: null, current: true },
      ],
      'Neha': [
        { company: 'Apple', role: 'UX Designer', salary: 145000, start: '2021-08-01', end: null, current: true },
      ],
      'Vikram': [
        { company: 'Flipkart', role: 'SRE', salary: 55000, start: '2017-06-01', end: '2019-05-31', current: false },
        { company: 'Netflix', role: 'DevOps Engineer', salary: 195000, start: '2019-06-15', end: null, current: true },
      ],
      'Ananya': [
        { company: 'Stripe', role: 'Backend Developer', salary: 170000, start: '2020-08-01', end: null, current: true },
      ],
      'Karthik': [
        { company: 'Infosys', role: 'ML Intern', salary: 25000, start: '2019-01-01', end: '2019-06-30', current: false },
        { company: 'Meta', role: 'ML Engineer', salary: 200000, start: '2019-08-01', end: null, current: true },
      ],
      'Sneha': [
        { company: 'Spotify', role: 'Frontend Engineer', salary: 130000, start: '2021-07-01', end: null, current: true },
      ],
      'Aditya': [
        { company: 'Deloitte', role: 'Analyst', salary: 55000, start: '2018-07-01', end: '2020-06-30', current: false },
        { company: 'McKinsey', role: 'Consultant', salary: 160000, start: '2020-07-15', end: null, current: true },
      ],
      'Meera': [
        { company: 'Razorpay', role: 'Full Stack Developer', salary: 65000, start: '2022-06-01', end: null, current: true },
      ],
      'Rohan': [
        { company: 'JPMorgan Chase', role: 'Analyst', salary: 85000, start: '2019-07-01', end: '2021-12-31', current: false },
        { company: 'Goldman Sachs', role: 'Investment Analyst', salary: 150000, start: '2022-01-15', end: null, current: true },
      ],
      'Divya': [
        { company: 'TCS', role: 'Developer', salary: 30000, start: '2016-06-01', end: '2018-05-31', current: false },
        { company: 'Amazon', role: 'Cloud Engineer', salary: 120000, start: '2018-06-15', end: '2021-12-31', current: false },
        { company: 'Amazon', role: 'Cloud Architect', salary: 210000, start: '2022-01-01', end: null, current: true },
      ],
    };

    const passwordHash = await bcrypt.hash('password123', 12);

    for (const alumni of alumniData) {
      const userResult = await query(
        "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'alumni') ON CONFLICT (email) DO NOTHING RETURNING id",
        [alumni.email, passwordHash]
      );

      if (userResult.rows.length > 0) {
        const userId = userResult.rows[0].id;
        const profileResult = await query(
          `INSERT INTO alumni_profiles (user_id, first_name, last_name, headline, department, graduation_year, degree, location, bio)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (user_id) DO NOTHING RETURNING id`,
          [userId, alumni.first, alumni.last, alumni.headline, alumni.dept, alumni.year, alumni.degree, alumni.location, alumni.bio]
        );

        if (profileResult.rows.length > 0) {
          const profileId = profileResult.rows[0].id;

          // Add skills
          const skills = skillMapping[alumni.first] || [];
          for (const skillName of skills) {
            const skillResult = await query('SELECT id FROM skills WHERE name = $1', [skillName]);
            if (skillResult.rows.length > 0) {
              await query(
                'INSERT INTO profile_skills (profile_id, skill_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                [profileId, skillResult.rows[0].id]
              );
            }
          }

          // Add careers
          const careers = careerMapping[alumni.first] || [];
          for (const career of careers) {
            const companyResult = await query('SELECT id FROM companies WHERE LOWER(name) = LOWER($1)', [career.company]);
            let companyId = null;
            if (companyResult.rows.length > 0) {
              companyId = companyResult.rows[0].id;
            } else {
              const newCompany = await query('INSERT INTO companies (name) VALUES ($1) RETURNING id', [career.company]);
              companyId = newCompany.rows[0].id;
            }

            await query(
              `INSERT INTO careers (profile_id, company_id, company_name, role, salary, start_date, end_date, is_current)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [profileId, companyId, career.company, career.role, career.salary, career.start, career.end, career.current]
            );
          }

          // Log activity
          await query(
            'INSERT INTO activity_log (user_id, action, description) VALUES ($1, $2, $3)',
            [userId, 'register', `${alumni.first} ${alumni.last} joined the platform`]
          );
        }
      }
    }
    console.log('✅ Sample alumni created (password: password123)');

    // Create some connections
    const allUsers = await query("SELECT id FROM users WHERE role = 'alumni' ORDER BY created_at LIMIT 12");
    const userIds = allUsers.rows.map(u => u.id);

    for (let i = 0; i < userIds.length; i++) {
      for (let j = i + 1; j < Math.min(i + 3, userIds.length); j++) {
        await query(
          "INSERT INTO connections (requester_id, receiver_id, status) VALUES ($1, $2, 'accepted') ON CONFLICT DO NOTHING",
          [userIds[i], userIds[j]]
        );
      }
    }
    console.log('✅ Sample connections created');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('   Admin: admin@alumni.com / admin123');
    console.log('   Alumni: rahul.sharma@alumni.com / password123');
    console.log('   (All alumni use password: password123)');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seedData();
