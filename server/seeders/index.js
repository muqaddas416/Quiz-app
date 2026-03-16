require('dotenv').config();
const mongoose = require('mongoose');
const seedUsers = require('./userSeeder');
const seedQuizzes = require('./quizSeeder');

const runSeeders = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Run seeders in sequence
    console.log('Starting database seeding...');
    
    // Seed users first
    await seedUsers();
    console.log('Users seeding completed');
    
    // Then seed quizzes
    await seedQuizzes();
    console.log('Quizzes seeding completed');

    console.log('All seeders completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error running seeders:', error);
    process.exit(1);
  }
};

runSeeders();
