const bcrypt = require('bcrypt');
const express = require('express');
const path = require('path');
const app = express();

// Middleware to parse JSON request bodies
app.use(express.json());

// Serve the public folder (login.html, dashboards, css)
app.use(express.static(path.join(__dirname, 'public')));

// ---------- In-memory "database" ----------
// Starts EMPTY. Populate it via POST /api/users from Postman.
let users = [];
let nextId = 1;

// ---------- Helpers ----------
const findUserById = (id) => users.find(u => u.id === id);

const findUserByEmail = (email) =>
  users.find(u => u.email.toLowerCase() === String(email).toLowerCase());

// Strip password before sending to the client
const sanitizeUser = (user) => {
  const { password, ...safe } = user;
  return safe;
};

// ---------- User CRUD Routes ----------

// GET /api/users - List all users
app.get('/api/users', (req, res) => {
  res.json(users.map(sanitizeUser));
});

// POST /api/users - Create a new user
app.post('/api/users', async (req, res) => {
  const { name, email, password, role } = req.body;

  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  // Simple email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format.' });
  }

  // Prevent duplicate accounts (case-insensitive)
  if (findUserByEmail(email)) {
    return res.status(409).json({ error: 'Email already registered.' });
  }

  // Normalize role: 'admin' | 'staff' | 'user'
  let normalizedRole = 'user';
  if (role === 'admin') normalizedRole = 'admin';
  else if (role === 'staff') normalizedRole = 'staff';

  const hashed = await bcrypt.hash(password, 10);
  const newUser = {
    id: nextId++,
    name,
    email,
    password: hashed,
    role: normalizedRole
  };
  users.push(newUser);
  res.status(201).json(sanitizeUser(newUser));
});

// GET /api/users/:id - Get user by ID
app.get('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }

  const user = findUserById(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  res.json(sanitizeUser(user));
});

// PUT /api/users/:id - Update user
app.put('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }

  const { name, email, password, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format.' });
  }

  const user = findUserById(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const existing = findUserByEmail(email);
  if (existing && existing.id !== id) {
    return res.status(409).json({ error: 'Email already registered.' });
  }

  user.name = name;
  user.email = email;
  if (password) user.password = password; // only change if provided

  if (role === 'admin') user.role = 'admin';
  else if (role === 'staff') user.role = 'staff';
  else if (role === 'user') user.role = 'user';

  res.json(sanitizeUser(user));
});

// DELETE /api/users/:id - Delete user
app.delete('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }

  const index = users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  users.splice(index, 1);
  res.status(204).send();
});

// ---------- Login Route ----------
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = findUserByEmail(email);
  if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ error: 'Invalid email or password.' });

  let redirectTo = '/user.html';
  if (user.role === 'admin') redirectTo = '/admin.html';
  else if (user.role === 'staff') redirectTo = '/staff.html';

  res.json({
    message: 'Login successful',
    user: sanitizeUser(user),
    redirectTo
  });
});

// ---------- Start Server ----------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Login page: http://localhost:${PORT}/login.html`);
});
