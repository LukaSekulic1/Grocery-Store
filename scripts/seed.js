require('dotenv').config();
const mongoose = require('mongoose');
const Node = require('../models/nodes.model'); 
const User = require('../models/users.model'); 
const nodesData = require('./nodes.json');
const usersData = require('./users.json'); 

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL); 
    console.log('Connected to MongoDB for seeding');

    await Node.deleteMany({});
    console.log('Deleted all existing nodes');
    
    await User.deleteMany({});
    console.log('Deleted all existing users');

    const nodes = await Node.insertMany(nodesData);
    console.log(`Inserted ${nodes.length} nodes`);

    const users = await User.insertMany(usersData);
    console.log(`Inserted ${users.length} users`);

    console.log('\n Seed successful!');

  } catch (error) {
    console.error('Error with seeding:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n Connection closed');
    process.exit(0);
  }
};

seedDatabase();