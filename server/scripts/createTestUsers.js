const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const testUsers = [
  {
    username: 'student1',
    email: 'student1@test.com',
    password: 'student123',
    role: 'student'
  },
  {
    username: 'student2',
    email: 'student2@test.com',
    password: 'student123',
    role: 'student'
  },
  {
    username: 'teacher1',
    email: 'teacher1@test.com',
    password: 'teacher123',
    role: 'teacher'
  },
  {
    username: 'teacher2',
    email: 'teacher2@test.com',
    password: 'teacher123',
    role: 'teacher'
  }
];

async function createTestUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create users
    for (const userData of testUsers) {
      try {
        const existingUser = await User.findOne({ email: userData.email });
        if (!existingUser) {
          const user = new User(userData);
          await user.save();
          console.log(`Created user: ${userData.email} (${userData.role})`);
        } else {
          console.log(`User already exists: ${userData.email}`);
        }
      } catch (error) {
        console.error(`Error creating user ${userData.email}:`, error.message);
      }
    }

    console.log('\nTest users created successfully!');
    console.log('\nTest Account Details:');
    console.log('\nStudent Accounts:');
    console.log('1. Email: student1@test.com, Password: student123');
    console.log('2. Email: student2@test.com, Password: student123');
    console.log('\nTeacher Accounts:');
    console.log('1. Email: teacher1@test.com, Password: teacher123');
    console.log('2. Email: teacher2@test.com, Password: teacher123');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createTestUsers();
