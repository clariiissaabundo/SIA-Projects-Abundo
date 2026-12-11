const express = require('express');
const app = express();
const PORT = 5003;

// Sample data - 5 orders
// productId maps to Product Service foods:
//   1 = Cheeseburger      (₱89.50)
//   2 = Pepperoni Pizza   (₱249.00)
//   3 = Chicken Adobo     (₱120.00)
//   4 = Beef Ramen        (₱199.00)
//   5 = Halo-Halo         (₱75.00)
// userId maps to User Service users:
//   1 = Alice Johnson, 2 = Bob Smith, 3 = Carol Davis, 4 = David Wilson, 5 = Eva Martinez
const orders = [
  { 
    id: 1, 
    userId: 1, 
    productId: 1, 
    status: 'Delivered', 
    total: 89.50 
  },
  { 
    id: 2, 
    userId: 2, 
    productId: 3, 
    status: 'Shipped', 
    total: 120.00 
  },
  { 
    id: 3, 
    userId: 3, 
    productId: 2, 
    status: 'Processing', 
    total: 249.00 
  },
  { 
    id: 4, 
    userId: 1, 
    productId: 4, 
    status: 'Delivered', 
    total: 199.00 
  },
  { 
    id: 5, 
    userId: 5, 
    productId: 5, 
    status: 'Pending', 
    total: 75.00 
  }
];

// Endpoint: GET /orders
app.get('/orders', (req, res) => {
  console.log('Order Service: Returning', orders.length, 'orders');
  res.json({
    service: 'Order Service',
    status: 'success',
    count: orders.length,
    data: orders,
    timestamp: new Date().toISOString()
  });
});

// Health check: GET /ping
app.get('/ping', (req, res) => {
  res.json({ status: 'online', service: 'Order Service' });
});

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(40));
  console.log('ORDER SERVICE STARTED');
  console.log('='.repeat(40));
  console.log(`Port: ${PORT}`);
  console.log(`GET /orders - Returns ${orders.length} orders`);
  console.log('GET /ping - Health check');
  console.log('='.repeat(40));
});