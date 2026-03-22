const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const pool = require('./db');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// GET /api/inventory
app.get('/api/inventory', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
          bu.blood_unit_id as id, 
          bu.status, 
          bu.expiry_date, 
          CONCAT(bt.blood_group, bt.rh_factor) as type, 
          bt.component, 
          CONCAT(o.org_name, ' (', i.storage_loc, ')') as location
      FROM blood_unit bu
      JOIN blood_type bt ON bu.blood_type_id = bt.blood_type_id
      JOIN inventory i ON bu.inventory_id = i.inventory_id
      JOIN organization o ON i.org_id = o.org_id
    `);
    
    // Map db results to frontend expected structure
    const inventory = rows.map(row => ({
      id: '#BU-' + String(row.id).padStart(4, '0'),
      type: row.type,
      component: row.component,
      expiry: new Date(row.expiry_date).toLocaleDateString('en-US', {month: 'short', day: '2-digit', year: 'numeric'}),
      location: row.location,
      status: row.status === 'AVAILABLE' ? 'Available' : (row.status === 'ALLOCATED' ? 'Reserved' : row.status)
    }));
    
    res.json(inventory);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

// POST /api/request
app.post('/api/request', async (req, res) => {
  try {
    const { bloodType, component, qty, urgency, org } = req.body;
    
    // Parse blood group and RH
    let bGroup = bloodType.replace('+', '').replace('-', '');
    let rh = bloodType.includes('+') ? '+' : '-';

    const [bTypes] = await pool.query('SELECT blood_type_id FROM blood_type WHERE blood_group = ? AND rh_factor = ? LIMIT 1', [bGroup, rh]);
    const bloodTypeId = bTypes.length > 0 ? bTypes[0].blood_type_id : 1;

    // Use default Hospital ID 3 (MY Hospital) if not mapping organization correctly for prototype
    const [result] = await pool.query(
      'INSERT INTO request (request_date, request_status, quantity, urgency_lvl, org_id, user_id, blood_type_id) VALUES (NOW(), ?, ?, ?, ?, ?, ?)',
      ['PENDING', qty, urgency.toUpperCase(), 3, 3, bloodTypeId]
    );
    res.status(201).json({ id: result.insertId, message: 'Request submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit request' });
  }
});

// GET /api/dashboard-stats
app.get('/api/dashboard-stats', async (req, res) => {
  try {
    const [inventoryCount] = await pool.query('SELECT COUNT(*) as total FROM blood_unit WHERE status = "AVAILABLE"');
    const [requests] = await pool.query('SELECT COUNT(*) as total FROM request WHERE request_status = "PENDING"');
    
    res.json({
      totalUnits: inventoryCount[0].total,
      pendingRequests: requests[0].total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// POST /api/login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [users] = await pool.query('SELECT * FROM user WHERE u_email = ? AND password = ?', [email, password]);
    
    if (users.length > 0) {
      res.json({ success: true, user: { id: users[0].user_id, name: users[0].u_name, email: users[0].u_email } });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/users
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, role, org } = req.body;
    
    let roleId = 1;
    if (role === 'Administrator') roleId = 1;
    else if (role === 'Physician') roleId = 3; 
    else if (role === 'Logistic Coord.') roleId = 4;
    
    let orgId = 1;
    if (org === 'St. Jude Medical Center') orgId = 4; // Charak Hospital mapping as example
    else if (org === 'City General Hospital') orgId = 3; // MY Hospital mapping
    else if (org === 'National Blood Bank') orgId = 2; // Indore City mapping

    const [result] = await pool.query(
      'INSERT INTO user (u_name, u_email, password, status, role_id, org_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, 'password123', 'ACTIVE', roleId, orgId]
    );

    res.status(201).json({ id: result.insertId, message: 'User added successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add user' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend API running on http://localhost:${PORT}`);
});
