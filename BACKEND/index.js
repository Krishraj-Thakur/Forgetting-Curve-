const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); 
const PORT = 5000;
require('dotenv').config();

const app = express();

//middleware
app.use(express.json());
app.use(cors());
//


const authRoutes = require('./routes/auth');
const topicRoutes = require('./routes/topics');
const entryRoutes = require('./routes/entries');

app.use('/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/entries', entryRoutes);

// test route
app.get('/', (req, res) => {
  res.send('Backend is running!');
});

// connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch(err => console.error('❌ MongoDB connection error:', err)); 
