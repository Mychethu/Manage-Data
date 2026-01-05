const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = 3000;

// MongoDB Connection
// MongoDB Atlas (Cloud) - Connection established via VS Code Extension
// Username: root
// Database: cluster0.lzdo1yk.mongodb.net
// Note: Password contains special character @ which is URL-encoded as %40
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://root:chethan%40321@cluster0.lzdo1yk.mongodb.net/person_db?retryWrites=true&w=majority';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ Connected to MongoDB successfully');
  console.log('MongoDB URI: ' + (MONGODB_URI.includes('mongodb+srv') ? 'MongoDB Atlas (Cloud)' : 'Local MongoDB'));
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  console.error('\nMongoDB Connection Troubleshooting:');
  console.error('1. Ensure MongoDB is running on your system');
  console.error('2. Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas');
  console.error('3. Set MONGODB_URI environment variable with your connection string');
  console.error('\nTo use MongoDB Atlas:');
  console.error('   set MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/person_db');
  process.exit(1);
});

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: 0, // Disable caching for public files to ensure fresh favicon
  etag: false
}));

// Favicon route with cache-busting
app.get('/icon.png', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(path.join(__dirname, 'public', 'icon.png'));
});

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Person Schema and Model
const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true
  },
  mobileNumber: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const Person = mongoose.model('Person', personSchema);

// Routes

// GET /person - Display list of all people
app.get('/person', async (req, res) => {
  try {
    const people = await Person.find();
    res.render('list', { people: people });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /person - Display form to create a new person
app.post('/person', (req, res) => {
  res.render('create');
});

// POST /person/save - Handle form submission for creating a person
app.post('/person/save', async (req, res) => {
  const person = new Person({
    name: req.body.name,
    age: req.body.age,
    gender: req.body.gender,
    mobileNumber: req.body.mobileNumber
  });

  try {
    const newPerson = await person.save();
    res.redirect('/person');
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /person/:id - Display form to edit a person
app.put('/person/:id', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      return res.status(404).json({ message: 'Person not found' });
    }
    res.render('edit', { person: person });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /person/:id/edit - Display form to edit a person (alternative route)
app.get('/person/:id/edit', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      return res.status(404).render('error', { message: 'Person not found' });
    }
    res.render('edit', { person: person });
  } catch (err) {
    res.status(500).render('error', { message: err.message });
  }
});

// POST /person/:id/update - Handle form submission for updating a person
app.post('/person/:id/update', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      return res.status(404).json({ message: 'Person not found' });
    }

    person.name = req.body.name;
    person.age = req.body.age;
    person.gender = req.body.gender;
    person.mobileNumber = req.body.mobileNumber;

    await person.save();
    res.redirect('/person');
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /person/:id - Display confirmation page for deleting a person
app.delete('/person/:id', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      return res.status(404).json({ message: 'Person not found' });
    }
    res.render('delete', { person: person });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /person/:id/delete - Display confirmation page for deleting a person (alternative route)
app.get('/person/:id/delete', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      return res.status(404).render('error', { message: 'Person not found' });
    }
    res.render('delete', { person: person });
  } catch (err) {
    res.status(500).render('error', { message: err.message });
  }
});

// POST /person/:id/confirm-delete - Handle deletion confirmation
app.post('/person/:id/confirm-delete', async (req, res) => {
  try {
    const person = await Person.findByIdAndDelete(req.params.id);
    if (!person) {
      return res.status(404).json({ message: 'Person not found' });
    }
    res.redirect('/person');
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Root route
app.get('/', (req, res) => {
  res.redirect('/person');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { message: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`GET  /person              - View all people`);
  console.log(`POST /person              - Show create form`);
  console.log(`GET  /person/:id/edit     - Show edit form`);
  console.log(`GET  /person/:id/delete   - Show delete confirmation`);
});

module.exports = app;
