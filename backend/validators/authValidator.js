const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (
    typeof name !== 'string' ||
    name.trim().length < 2
  ) {
    errors.push('Full name must be at least 2 characters long.');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (
    typeof email !== 'string' ||
    !emailRegex.test(email.trim())
  ) {
    errors.push('Please enter a valid email address.');
  }

  if (typeof password !== 'string' || !password) {
    errors.push('Password is required.');
  } else if (password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
    errors.push(
      'Password must contain uppercase, lowercase, and numeric characters.'
    );
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    errors.push('Please enter a valid email address.');
  }

  if (typeof password !== 'string' || !password) {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
};