const express = require('express');
const app = express();
const PORT = 5002;

// Sample data - 5 foods
const products = [
  { 
    id: 1, 
    name: 'Cheeseburger', 
    price: 89.50, 
    category: 'Fast Food', 
    inStock: true 
  },
  { 
    id: 2, 
    name: 'Pepperoni Pizza', 
    price: 249.00, 
    category: 'Fast Food', 
    inStock: true 
  },
  { 
    id: 3, 
    name: 'Chicken Adobo', 
    price: 120.00, 
    category: 'Filipino Dish', 
    inStock: false 
  },
  { 
    id: 4, 
    name: 'Beef Ramen', 
    price: 199.00, 
    category: 'Japanese', 
    inStock: true 
  },
  { 
    id: 5, 
    name: 'Halo-Halo', 
    price: 75.00, 
    category: 'Dessert', 
    inStock: true 
  }
];

// Endpoint: GET /products
app.get('/products', (req, res) => {
  console.log('Product Service: Returning', products.length, 'foods');
  res.json({
    service: 'Product Service',
    status: 'success',
    count: products.length,
    data: products,
    timestamp: new Date().toISOString()
  });
});

// Health check: GET /ping
app.get('/ping', (req, res) => {
  res.json({ status: 'online', service: 'Product Service' });
});

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(40));
  console.log('PRODUCT SERVICE STARTED');
  console.log('='.repeat(40));
  console.log(`Port: ${PORT}`);
  console.log(`GET /products - Returns ${products.length} foods`);
  console.log('GET /ping - Health check');
  console.log('='.repeat(40));
});