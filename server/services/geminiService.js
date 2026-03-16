const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  async generateQuestions(subject, topic, bloomLevel, numberOfQuestions = 5) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not configured');
      }

      console.log('Generating questions with params:', { subject, topic, bloomLevel, numberOfQuestions });

      const prompt = `Generate ${numberOfQuestions} multiple-choice questions for Intermediate (11th/12th) students in Pakistan for ${subject} on the topic "${topic}" at Bloom's Taxonomy level "${bloomLevel}".

For each question:
1. The question should be clear and appropriate for the subject and topic
2. Provide 4 options (A, B, C, D)
3. Indicate the correct answer
4. Include a brief explanation of why the answer is correct
5. Ensure the difficulty matches the Bloom's level: ${bloomLevel}

Format each question as a JSON object like this:
{
  "question": "The question text",
  "options": [
    {"text": "Option A", "isCorrect": false},
    {"text": "Option B", "isCorrect": true},
    {"text": "Option C", "isCorrect": false},
    {"text": "Option D", "isCorrect": false}
  ],
  "explanation": "Explanation of the correct answer"
}

Return an array of ${numberOfQuestions} question objects.`;

      console.log('Sending prompt to Gemini...');
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      console.log('Received response from Gemini');
      
      // Extract the JSON array from the response
      const startIndex = text.indexOf('[');
      const endIndex = text.lastIndexOf(']');
      
      if (startIndex === -1 || endIndex === -1) {
        console.error('Invalid response format:', text);
        throw new Error('Invalid response format from AI');
      }
      
      const jsonStr = text.substring(startIndex, endIndex + 1);
      
      try {
        const questions = JSON.parse(jsonStr);
        
        if (!Array.isArray(questions) || questions.length === 0) {
          throw new Error('No questions generated');
        }

        // Validate question format
        const validatedQuestions = questions.map((q, index) => {
          if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 || !q.explanation) {
            console.error(`Invalid question format at index ${index}:`, q);
            throw new Error(`Invalid question format at index ${index}`);
          }
          return {
            ...q,
            bloomLevel
          };
        });

        console.log(`Successfully generated ${validatedQuestions.length} questions`);
        return validatedQuestions;
      } catch (parseError) {
        console.error('Error parsing questions:', parseError);
        throw new Error('Failed to parse generated questions');
      }
    } catch (error) {
      console.error('Error in generateQuestions:', error);
      throw new Error(error.message || 'Failed to generate questions. Please try again.');
    }
  }
}

module.exports = new GeminiService();
