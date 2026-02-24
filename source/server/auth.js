const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('./config/db');

async function login(email, password) {
  try {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return { success: false, message: 'Invalid credentials' };
    }
    const user = rows[0];
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return { success: false, message: 'Invalid credentials' };
    }
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return { success: true, token, user: { id: user.id, email: user.email } };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, message: 'Internal server error' };
  }
}

async function register(email, password) {
  try {
    const [existing] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return { success: false, message: 'User already exists' };
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword]);
    const newUserId = result.insertId;
    const token = jwt.sign({ id: newUserId, email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return { success: true, token, user: { id: newUserId, email } };
  } catch (error) {
    console.error('Register error:', error);
    return { success: false, message: 'Internal server error' };
  }
}

module.exports = { login, register };
