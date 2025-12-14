// index.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // for serving frontend files
require('dotenv').config();

const app = express();

// -------------------- Middleware --------------------
app.use(cors());
app.use(express.json()); // parse JSON bodies

// Serve static frontend files from the public folder
app.use(express.static('public'));
// -------------------- API Routes --------------------
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/user', require('./routes/user'));

// -------------------- MongoDB Connection --------------------
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// -------------------- Frontend Routes --------------------

// Serve frontend automatically at root "/"
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Optional: serve index.html explicitly if requested
app.get('/index.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// -------------------- Start Server --------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
