const express = require('express');
const mongoose = require('mongoose');
const userAPI = require('./routes/users.routes');
const nodeAPI = require('./routes/nodes.routes');

const app = express();

const databaseString = process.env.DATABASE_URL;
mongoose.connect(databaseString);

mongoose.connection.once('open', function(){
    console.log("Success: connect mongoose");
});

mongoose.connection.on('error', error => {
    console.log("Error: ", error);
});


app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(function (req, res, next) {
    const allowedOrigins = ['*'];
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
    if (req.method === 'OPTIONS') {
      res.header('Access-Control-Allow-Methods', 'OPTIONS, GET, POST, PATCH, PUT, DELETE');
  
      return res.status(200).json({});
    }
  
    next();
});

app.use('/api/users', userAPI);
app.use('/api/nodes', nodeAPI);

app.use((err, _req, res, _next) => {
  console.error('Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

module.exports = app;
