const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { login, register } = require('./auth');
const pool = require('./config/db');

require('dotenv').config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..'))); // Serve static files from source/

// Load products (fallback to JSON if DB fails)
let products = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8'));

// Routes
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM products');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    if (rows.length > 0) {
      res.json(rows[0]);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const result = await login(email, password);
  if (result.success) {
    res.json(result);
  } else {
    res.status(result.message === 'Invalid credentials' ? 401 : 500).json(result);
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;
  const result = await register(email, password);
  if (result.success) {
    res.json(result);
  } else {
    res.status(result.message === 'User already exists' ? 400 : 500).json(result);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
