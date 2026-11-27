require('dotenv').config();

console.log("API key loaded:", !!process.env.GEMINI_API_KEY);

const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { GoogleGenAI } = require('@google/genai');
const { MongoClient, ObjectId } = require('mongodb');

const { router: adminAuthRoutes, verifyAdmin } = require('./routes/adminAuth');

const app = express();

const mongoClient = new MongoClient(process.env.MONGODB_URI);

let db;
let dbPromise;

async function connectDB() {
    if (db) return db;

    if (!dbPromise) {
        dbPromise = mongoClient.connect()
            .then(async () => {
                db = mongoClient.db("learnova");

                // Admin indexes
                await db.collection("admins").createIndex(
                    { email: 1 },
                    { unique: true }
                );

                await db.collection("admins").createIndex(
                    { role: 1 },
                    {
                        unique: true,
                        partialFilterExpression: { role: "owner" }
                    }
                );

                // Student indexes
                await db.collection("studentAccounts").createIndex(
                    { email: 1 },
                    { unique: true }
                );

                // Learning content indexes
                await db.collection("courseNotes").createIndex(
                    { course: 1 }
                );

                await db.collection("quizzes").createIndex(
                    { course: 1 }
                );

                await db.collection("quizResults").createIndex(
                    { studentId: 1, submittedAt: -1 }
                );

                await db.collection("studentProgress").createIndex(
                    { studentId: 1, course: 1 },
                    { unique: true }
                );

                console.log("MongoDB connected successfully!");

                return db;
            })
            .catch(error => {
                dbPromise = null;
                console.error("MongoDB connection failed:", error);
                throw error;
            });
    }

    return dbPromise;
}

app.locals.connectDB = connectDB;

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';

app.use(cors());
app.use(express.json());

app.use('/api/admin', adminAuthRoutes);

app.use(express.static(path.join(__dirname, 'public')));


// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

function verifyStudent(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Please log in first."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.type !== "student") {
            return res.status(403).json({
                message: "Invalid student account."
            });
        }

        req.student = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Session expired. Please log in again."
        });
    }
}


// Allows public access, but identifies logged-in students.
function optionalStudentAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next();
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.type === "student") {
            req.student = decoded;
        }
    } catch (error) {
        // Public access is still allowed.
    }

    next();
}


// ==========================================
// STUDENT REGISTRATION
// ==========================================

app.post('/api/student/register', async (req, res) => {
    try {
        await connectDB();

        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all the fields."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingStudent = await db.collection("studentAccounts")
            .findOne({ email: normalizedEmail });

        if (existingStudent) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const student = {
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            createdAt: new Date()
        };

        const result = await db.collection("studentAccounts")
            .insertOne(student);

        const token = jwt.sign(
            {
                studentId: result.insertedId.toString(),
                email: normalizedEmail,
                type: "student"
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(201).json({
            message: "Registration successful!",
            token,
            student: {
                id: result.insertedId,
                name: student.name,
                email: student.email
            }
        });

    } catch (error) {
        console.error("Student registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        res.status(500).json({
            message: "Could not register student."
        });
    }
});


// ==========================================
// STUDENT LOGIN
// ==========================================

app.post('/api/student/login', async (req, res) => {
    try {
        await connectDB();

        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const student = await db.collection("studentAccounts")
            .findOne({ email: normalizedEmail });

        if (!student) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                studentId: student._id.toString(),
                email: student.email,
                type: "student"
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            message: "Login successful!",
            token,
            student: {
                id: student._id,
                name: student.name,
                email: student.email
            }
        });

    } catch (error) {
        console.error("Student login error:", error);

        res.status(500).json({
            message: "Could not log in."
        });
    }
});


// ==========================================
// GET LOGGED-IN STUDENT PROFILE
// ==========================================

app.get('/api/student/profile', verifyStudent, async (req, res) => {
    try {
        await connectDB();

        const student = await db.collection("studentAccounts")
            .findOne(
                { _id: new ObjectId(req.student.studentId) },
                { projection: { password: 0 } }
            );

        if (!student) {
            return res.status(404).json({
                message: "Student account not found."
            });
        }

        res.json({
            id: student._id,
            name: student.name,
            email: student.email
        });

    } catch (error) {
        console.error("Profile error:", error);

        res.status(500).json({
            message: "Could not fetch profile."
        });
    }
});


// ==========================================
// STUDENT MY LEARNING DASHBOARD
// ==========================================

app.get('/api/student/my-learning', verifyStudent, async (req, res) => {
    try {
        await connectDB();

        const email = req.student.email;
        const studentId = new ObjectId(req.student.studentId);

        // Find all enrollments belonging to this email.
        const enrollments = await db.collection("enrollments")
            .find({ email })
            .sort({ enrolledAt: -1 })
            .toArray();

        // Find saved progress.
        const progress = await db.collection("studentProgress")
            .find({ studentId })
            .toArray();

        // Find quiz history.
        const quizHistory = await db.collection("quizResults")
            .find({ studentId })
            .sort({ submittedAt: -1 })
            .toArray();

        res.json({
            enrollments,
            progress,
            quizHistory
        });

    } catch (error) {
        console.error("My Learning error:", error);

        res.status(500).json({
            message: "Could not load your learning dashboard."
        });
    }
});


// ==========================================
// SAVE STUDENT COURSE PROGRESS
// ==========================================

app.post('/api/student/progress', verifyStudent, async (req, res) => {
    try {
        await connectDB();

        const { course, completedItems, totalItems } = req.body || {};

        if (!course || completedItems == null || totalItems == null) {
            return res.status(400).json({
                message: "Missing progress information."
            });
        }

        const completed = Number(completedItems);
        const total = Number(totalItems);

        if (
            !Number.isInteger(completed) ||
            !Number.isInteger(total) ||
            total < 0 ||
            completed < 0 ||
            completed > total
        ) {
            return res.status(400).json({
                message: "Invalid progress values."
            });
        }

        const studentId = new ObjectId(req.student.studentId);

        const progress = {
            studentId,
            course: course.trim(),
            completedItems: completed,
            totalItems: total,
            percentage: total === 0
                ? 0
                : Math.round((completed / total) * 100),
            updatedAt: new Date()
        };

        await db.collection("studentProgress").updateOne(
            { studentId, course: course.trim() },
            { $set: progress },
            { upsert: true }
        );

        res.json({
            message: "Progress saved successfully!",
            progress
        });

    } catch (error) {
        console.error("Progress error:", error);

        res.status(500).json({
            message: "Could not save progress."
        });
    }
});


// ==========================================
// PUBLIC COURSE NOTES
// ==========================================

app.get('/api/learning/notes', async (req, res) => {
    try {
        await connectDB();

        const { course } = req.query;

        if (!course) {
            return res.status(400).json({
                message: "Please select a course."
            });
        }

        const notes = await db.collection("courseNotes")
            .find({ course: course.trim() })
            .sort({ createdAt: 1 })
            .toArray();

        res.json(notes);

    } catch (error) {
        console.error("Notes error:", error);

        res.status(500).json({
            message: "Could not fetch course notes."
        });
    }
});


// ==========================================
// PUBLIC COURSE QUIZZES
// Correct answers are NEVER sent to the browser.
// ==========================================

app.get('/api/learning/quizzes', async (req, res) => {
    try {
        await connectDB();

        const { course } = req.query;

        if (!course) {
            return res.status(400).json({
                message: "Please select a course."
            });
        }

        const quizzes = await db.collection("quizzes")
            .find({ course: course.trim() })
            .toArray();

        const safeQuizzes = quizzes.map(quiz => ({
            _id: quiz._id,
            course: quiz.course,
            title: quiz.title,
            description: quiz.description,
            questions: (quiz.questions || []).map(question => ({
                question: question.question,
                options: question.options
            }))
        }));

        res.json(safeQuizzes);

    } catch (error) {
        console.error("Quiz fetch error:", error);

        res.status(500).json({
            message: "Could not fetch quizzes."
        });
    }
});


// ==========================================
// SUBMIT QUIZ
// Anyone can attempt. Logged-in students get saved results.
// The server calculates the score.
// ==========================================

app.post(
    '/api/learning/quiz-submit',
    optionalStudentAuth,
    async (req, res) => {
        try {
            await connectDB();

            const { quizId, answers } = req.body || {};

            if (
                !ObjectId.isValid(quizId) ||
                !Array.isArray(answers)
            ) {
                return res.status(400).json({
                    message: "Invalid quiz submission."
                });
            }

            const quiz = await db.collection("quizzes")
                .findOne({ _id: new ObjectId(quizId) });

            if (!quiz) {
                return res.status(404).json({
                    message: "Quiz not found."
                });
            }

            const questions = quiz.questions || [];

            if (answers.length !== questions.length) {
                return res.status(400).json({
                    message: "Please answer all questions."
                });
            }

            let score = 0;

            questions.forEach((question, index) => {
                if (
                    String(answers[index]) ===
                    String(question.correctAnswer)
                ) {
                    score++;
                }
            });

            const total = questions.length;

            const percentage = total === 0
                ? 0
                : Math.round((score / total) * 100);

            const resultData = {
                quizId: quiz._id,
                quizTitle: quiz.title,
                course: quiz.course,
                score,
                total,
                percentage,
                submittedAt: new Date()
            };

            let saved = false;

            if (req.student) {
                resultData.studentId = new ObjectId(
                    req.student.studentId
                );

                await db.collection("quizResults")
                    .insertOne(resultData);

                saved = true;
            }

            res.json({
                message: "Quiz submitted successfully!",
                score,
                total,
                percentage,
                saved
            });

        } catch (error) {
            console.error("Quiz submission error:", error);

            res.status(500).json({
                message: "Could not submit quiz."
            });
        }
    }
);


// ==========================================
// STUDENT ENROLLMENT API
// EXISTING FUNCTIONALITY PRESERVED
// ==========================================

app.post('/api/enroll', async (req, res) => {
    try {
        await connectDB();

        const { name, email, age, state, phone, course } = req.body || {};

        if (!name || !email || !age || !state || !phone || !course) {
            return res.status(400).json({
                message: "Please fill all the fields."
            });
        }

        const student = {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            age: Number(age),
            state: state.trim(),
            phone: phone.trim(),
            course: course.trim(),
            enrolledAt: new Date()
        };

        const result = await db.collection("enrollments")
            .insertOne(student);

        res.status(201).json({
            message: "Enrollment successful!",
            enrollmentId: result.insertedId
        });

    } catch (error) {
        console.error("Enrollment error:", error);

        res.status(500).json({
            message: "Could not save enrollment."
        });
    }
});


// ==========================================
// ADMIN: GET ALL ENROLLED STUDENTS
// ==========================================

app.get('/api/students', verifyAdmin, async (req, res) => {
    try {
        await connectDB();

        const students = await db.collection("enrollments")
            .find()
            .sort({ enrolledAt: -1 })
            .toArray();

        res.json(students);

    } catch (error) {
        console.error("Error fetching students:", error);

        res.status(500).json({
            message: "Could not fetch students."
        });
    }
});


// ==========================================
// ADMIN: DELETE ENROLLMENT
// ==========================================

app.delete('/api/students/:id', verifyAdmin, async (req, res) => {
    try {
        await connectDB();

        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid student ID."
            });
        }

        const result = await db.collection("enrollments").deleteOne({
            _id: new ObjectId(req.params.id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        res.json({
            message: "Student deleted successfully!"
        });

    } catch (error) {
        console.error("Error deleting student:", error);

        res.status(500).json({
            message: "Could not delete student."
        });
    }
});


// ==========================================
// ADMIN: UPDATE ENROLLMENT
// ==========================================

app.put('/api/students/:id', verifyAdmin, async (req, res) => {
    try {
        await connectDB();

        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid student ID."
            });
        }

        const { name, email, age, state, phone, course } = req.body;

        const result = await db.collection("enrollments").updateOne(
            { _id: new ObjectId(req.params.id) },
            {
                $set: {
                    name,
                    email: email.trim().toLowerCase(),
                    age: Number(age),
                    state,
                    phone,
                    course
                }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        res.json({
            message: "Student updated successfully!"
        });

    } catch (error) {
        console.error("Error updating student:", error);

        res.status(500).json({
            message: "Could not update student."
        });
    }
});


// ==========================================
// GEMINI AI CHATBOT
// EXISTING FUNCTIONALITY PRESERVED
// ==========================================

app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body || {};

        if (!message || typeof message !== 'string') {
            return res.status(400).json({
                reply: 'Please send a message.'
            });
        }

        console.log('Chat request received:', message.slice(0, 80));

        const geminiCall = await ai.models.generateContentStream({
            model: MODEL,
            contents: message.slice(0, 2000),
            config: {
                systemInstruction:
                    'You are Learnova AI, a friendly learning assistant for the Learnova online course website. Courses available: Complete Web Development, Python Programming, Introduction to Data Science, UI/UX Design Fundamentals, and Digital Marketing Essentials. All are beginner level. Help students choose courses and learn. Keep answers short and clear.'
            }
        });

        for await (const chunk of geminiCall) {
            if (chunk.text) {
                res.write(chunk.text);
            }
        }

        res.end();

        console.log('Gemini streaming completed');

    } catch (error) {
        console.error('Gemini error:', error);

        if (!res.headersSent) {
            res.status(500).json({
                reply: 'Something went wrong on the server.'
            });
        } else {
            res.end();
        }
    }
});


// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 3000;

if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`Learnova running at http://localhost:${PORT}`);
        });
    }).catch(console.error);
}

module.exports = app;
