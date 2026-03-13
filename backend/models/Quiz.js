const mongoose = require("mongoose")

const QuizSchema = new mongoose.Schema({

  title: String,

  questions: [
    {
      question: String,
      options: [String],
      answer: String
    }
  ],

  submissions: [
    {
      name: String,
      score: Number
    }
  ]

})

module.exports = mongoose.model("Quiz", QuizSchema)