const pool = require('./config/db');
const fs = require('fs');
const path = require('path');

async function createTables() {
  try {
    // Create users table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create products table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        originalPrice DECIMAL(10,2),
        description TEXT,
        image VARCHAR(500),
        rating DECIMAL(3,2),
        category VARCHAR(100),
        stock INT DEFAULT 10
      )
    `);

    // Create cart_items table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT DEFAULT 1,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    // Create contacts table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
  }
}

async function migrateProducts() {
  try {
    const productsPath = path.join(__dirname, 'products.json');
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

    for (const product of products) {
      await pool.execute(`
        INSERT INTO products (name, price, originalPrice, description, image, rating, category, stock)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        name=VALUES(name), price=VALUES(price), originalPrice=VALUES(originalPrice),
        description=VALUES(description), image=VALUES(image), rating=VALUES(rating),
        category=VALUES(category), stock=VALUES(stock)
      `, [product.name, product.price, product.originalPrice, product.description, product.image, product.rating, product.category, 10]);
    }

    console.log('Products migrated successfully');
  } catch (error) {
    console.error('Error migrating products:', error);
  }
}

async function runMigration() {
  await createTables();
  await migrateProducts();
  process.exit();
}

runMigration();
