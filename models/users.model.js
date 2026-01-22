const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["EMPLOYEE", "MANAGER"],
    required: true,
  },
  node: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "nodes",
    required: true
},
});

const User = mongoose.model('users', userSchema);

module.exports = User;