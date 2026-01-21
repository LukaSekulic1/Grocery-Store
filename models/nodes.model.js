const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ["OFFICE", "STORE"],
    required: true,
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'nodes',
    default: null
  },
  hierarchyPath: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'nodes'
    }
  ]
});

const Node = mongoose.model('nodes', nodeSchema);

module.exports = Node;
