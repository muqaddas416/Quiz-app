const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const { auth, checkRole } = require('../middleware/auth');
const geminiService = require('../services/geminiService');

// Middleware to check if user is a teacher
const teacherAuth = [auth, checkRole(['teacher'])];

// Generate a new quiz (teachers only)
router.post('/generate', auth, checkRole(['teacher']), async (req, res) => {
  console.log('Quiz generation request received:', { user: req.user, body: req.body });
  try {
    console.log('Quiz generation request received:', req.body);
    const { subject, topic, bloomLevel, bloomsLevel, numberOfQuestions, classLevel } = req.body;
    const taxonomyLevel = bloomLevel || bloomsLevel; // Support both formats

    // Validate required fields
    if (!subject || !topic || !taxonomyLevel || !classLevel) {
      console.log('Missing required fields:', { subject, topic, taxonomyLevel, classLevel });
      return res.status(400).json({
        message: 'Please provide all required fields',
        details: {
          subject: !subject ? 'Subject is required' : null,
          topic: !topic ? 'Topic is required' : null,
          bloomLevel: !taxonomyLevel ? 'Bloom\'s Taxonomy level is required' : null,
          classLevel: !classLevel ? 'Class level is required' : null
        }
      });
    }

    console.log('Generating questions with params:', {
      subject,
      topic,
      bloomLevel: taxonomyLevel,
      numberOfQuestions: numberOfQuestions || 5,
      classLevel
    });

    // Generate questions using Gemini
    const questions = await geminiService.generateQuestions(
      subject,
      topic,
      taxonomyLevel,
      numberOfQuestions || 5
    );

    if (!questions || questions.length === 0) {
      console.error('No questions were generated');
      return res.status(500).json({ message: 'Failed to generate questions. Please try again.' });
    }

    console.log(`Successfully generated ${questions.length} questions`);

    // Create new quiz
    const quiz = new Quiz({
      subject,
      topic,
      questions,
      createdBy: req.user.userId,
      class: classLevel
    });

    await quiz.save();
    console.log('Quiz saved successfully:', { quizId: quiz._id });
    res.status(201).json(quiz);
  } catch (error) {
    console.error('Error generating quiz:', error);
    res.status(500).json({
      message: 'Failed to generate quiz',
      error: error.message
    });
  }
});

// Get all quizzes for a user (teachers only)
router.get('/myquizzes', teacherAuth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.user.userId })
      .sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a specific quiz
router.get('/:id', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching quiz', error: error.message });
  }
});

// Submit quiz answers
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const { answers } = req.body;
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Invalid answers format' });
    }

    // Calculate score
    let score = 0;
    const results = answers.map((answer) => {
      const question = quiz.questions.find(
        (q) => q._id.toString() === answer.questionId
      );
      if (!question) {
        return null;
      }
      const isCorrect = question.correctAnswer === answer.answer;
      if (isCorrect) score++;
      return {
        questionId: answer.questionId,
        isCorrect,
        correctAnswer: question.correctAnswer,
        userAnswer: answer.answer,
      };
    });

    res.json({
      score,
      totalQuestions: quiz.questions.length,
      results,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting quiz', error: error.message });
  }
});

// Delete a quiz
router.delete('/:id', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    if (quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this quiz' });
    }
    await quiz.deleteOne();
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all quizzes (with filters)
router.get('/', auth, async (req, res) => {
  try {
    const { subject, creator } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;
    if (creator) filter.creator = creator;

    const quizzes = await Quiz.find(filter).populate('creator', 'username');
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching quizzes', error: error.message });
  }
});

// Get a specific quiz
router.get('/:id', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('creator', 'username');
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching quiz', error: error.message });
  }
});

// Update a quiz (teachers only)
router.put('/:id', teacherAuth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Check if user is the creator or admin
    if (quiz.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this quiz' });
    }

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedQuiz);
  } catch (error) {
    res.status(500).json({ message: 'Error updating quiz', error: error.message });
  }
});

// Delete a quiz
router.delete('/:id', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Check if user is the creator or admin
    if (quiz.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this quiz' });
    }

    await Quiz.findByIdAndDelete(req.params.id);
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting quiz', error: error.message });
  }
});

module.exports = router;
