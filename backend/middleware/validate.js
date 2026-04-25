const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validateRegistration = (req, res, next) => {
  const { email, password, first_name, last_name } = req.body;

  if (!email || !password || !first_name || !last_name) {
    return res.status(400).json({ error: 'All fields are required: email, password, first_name, last_name' });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  if (first_name.length < 2 || last_name.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters' });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  next();
};

const validateProfile = (req, res, next) => {
  const { first_name, last_name } = req.body;

  if (first_name && first_name.length < 2) {
    return res.status(400).json({ error: 'First name must be at least 2 characters' });
  }

  if (last_name && last_name.length < 2) {
    return res.status(400).json({ error: 'Last name must be at least 2 characters' });
  }

  next();
};

module.exports = { validateRegistration, validateLogin, validateProfile };
