const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const bcrypt = require("bcrypt")
const Quiz = require("./models/Quiz")
const User = require("./models/User")

const app = express()

app.use(cors())
app.use(express.json())

app.post("/login", async (req, res) => {

    const { name, email, password, role } = req.body

    let user = await User.findOne({ email })

    if (!user) {

        user = new User({
            name,
            email,
            password,
            role
        })

        await user.save()

    }

    res.json(user)

})
mongoose.connect("mongodb://127.0.0.1:27017/quizDB")
    .then(() => console.log("MongoDB Connected"))

/* REGISTER */
app.post("/register", async (req, res) => {

    const { name, email, password, role } = req.body

    let user = await User.findOne({ email })

    if (user) {
        return res.json({ error: "User already exists" })
    }

    user = new User({
        name,
        email,
        password,
        role
    })

    await user.save()

    res.json({ user })

})
/* USERS */
app.get("/users", async (req, res) => {
    const users = await User.find({ role: "student" })
    res.json(users)
})

/* CREATE QUIZ */
app.post("/quiz", async (req, res) => {
    const quiz = new Quiz(req.body)
    await quiz.save()
    res.json(quiz)
})

/* GET QUIZZES */
app.get("/quiz", async (req, res) => {
    const quizzes = await Quiz.find()
    res.json(quizzes)
})

/* UPDATE QUIZ */
app.put("/quiz/:id", async (req, res) => {
    const quiz = await Quiz.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    )
    res.json(quiz)
})

/* DELETE QUIZ */
app.delete("/quiz/:id", async (req, res) => {
    await Quiz.findByIdAndDelete(req.params.id)
    res.json({ message: "Quiz deleted" })
})

/* SUBMIT QUIZ */
app.post("/quiz/:id/submit", async (req, res) => {

    const { answers, name } = req.body

    const quiz = await Quiz.findById(req.params.id)

    const alreadySubmitted = quiz.submissions.find(s => s.name === name)

    if (alreadySubmitted) {
        return res.json({ message: "Already submitted" })
    }

    let score = 0

    quiz.questions.forEach((q, i) => {
        if (answers[i] === q.answer) score++
    })

    quiz.submissions.push({
        name,
        score
    })

    await quiz.save()

    res.json({
        score,
        total: quiz.questions.length
    })

})

/* LEADERBOARD */
app.get("/quiz/:id/leaderboard", async (req, res) => {

    const quiz = await Quiz.findById(req.params.id)

    const sorted = quiz.submissions.sort((a, b) => b.score - a.score)

    res.json(sorted)

})
app.get("/", (req, res) => {
    res.send("QuizMaster API Running 🚀")
})
app.listen(3000, () => console.log("Server running on port 3000"))