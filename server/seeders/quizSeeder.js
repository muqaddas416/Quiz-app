const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

const quizzes = [
  {
    title: 'Basic Mathematics',
    subject: 'Mathematics',
    description: 'Test your basic math skills',
    bloomsLevel: 'knowledge',
    questions: [
      {
        text: 'What is 2 + 2?',
        options: [
          { text: '3', isCorrect: false },
          { text: '4', isCorrect: true },
          { text: '5', isCorrect: false },
          { text: '6', isCorrect: false }
        ],
        points: 1
      },
      {
        text: 'What is 5 × 5?',
        options: [
          { text: '20', isCorrect: false },
          { text: '25', isCorrect: true },
          { text: '30', isCorrect: false },
          { text: '35', isCorrect: false }
        ],
        points: 1
      }
    ],
    timeLimit: 10, // minutes
    passingScore: 70
  },
  {
    title: 'Basic Science',
    subject: 'Science',
    description: 'Test your basic science knowledge',
    bloomsLevel: 'comprehension',
    questions: [
      {
        text: 'What is the chemical symbol for water?',
        options: [
          { text: 'WA', isCorrect: false },
          { text: 'H2O', isCorrect: true },
          { text: 'W', isCorrect: false },
          { text: 'HO', isCorrect: false }
        ],
        points: 1
      },
      {
        text: 'What is the largest planet in our solar system?',
        options: [
          { text: 'Mars', isCorrect: false },
          { text: 'Saturn', isCorrect: false },
          { text: 'Jupiter', isCorrect: true },
          { text: 'Neptune', isCorrect: false }
        ],
        points: 1
      }
    ],
    timeLimit: 10,
    passingScore: 70
  },
  {
    title: 'English Grammar',
    subject: 'English',
    description: 'Test your English grammar skills',
    bloomsLevel: 'application',
    questions: [
      {
        text: 'Which of these is a proper noun?',
        options: [
          { text: 'car', isCorrect: false },
          { text: 'London', isCorrect: true },
          { text: 'happy', isCorrect: false },
          { text: 'run', isCorrect: false }
        ],
        points: 1
      },
      {
        text: 'What is the past tense of "eat"?',
        options: [
          { text: 'eat', isCorrect: false },
          { text: 'ate', isCorrect: true },
          { text: 'eaten', isCorrect: false },
          { text: 'eating', isCorrect: false }
        ],
        points: 1
      }
    ],
    timeLimit: 10,
    passingScore: 70
  }
];

const seedQuizzes = async () => {
  try {
    // Clear existing quizzes
    await Quiz.deleteMany({});

    // Get a teacher user to assign as creator
    const teacher = await User.findOne({ role: 'teacher' });
    
    if (!teacher) {
      console.error('No teacher found. Please run user seeder first.');
      return;
    }

    // Add teacher reference to quizzes
    const quizzesWithTeacher = quizzes.map(quiz => ({
      ...quiz,
      creator: teacher._id
    }));

    // Insert quizzes
    await Quiz.insertMany(quizzesWithTeacher);
    console.log('Quizzes seeded successfully');
  } catch (error) {
    console.error('Error seeding quizzes:', error);
  }
};

module.exports = seedQuizzes;
