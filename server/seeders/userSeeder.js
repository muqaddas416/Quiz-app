const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const users = [
  {
    username: 'admin',
    email: 'admin@quiznest.com',
    password: 'Admin123!',
    role: 'admin'
  },
  {
    username: 'teacher1',
    email: 'teacher1@quiznest.com',
    password: 'Teacher123!',
    role: 'teacher'
  },
  {
    username: 'teacher2',
    email: 'teacher2@quiznest.com',
    password: 'Teacher123!',
    role: 'teacher'
  },
  {
    username: 'student1',
    email: 'student1@quiznest.com',
    password: 'Student123!',
    role: 'student'
  },
  {
    username: 'student2',
    email: 'student2@quiznest.com',
    password: 'Student123!',
    role: 'student'
  },
  {
    username: 'student3',
    email: 'student3@quiznest.com',
    password: 'Student123!',
    role: 'student'
  }
];

const seedUsers = async () => {
  try {
    // Clear existing users
    await User.deleteMany({});
    
    // Hash passwords and create users
    const hashedUsers = await Promise.all(
      users.map(async (user) => {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        return {
          ...user,
          password: hashedPassword
        };
      })
    );

    // Insert users
    await User.insertMany(hashedUsers);
    console.log('Users seeded successfully');
  } catch (error) {
    console.error('Error seeding users:', error);
  }
};

module.exports = seedUsers;
