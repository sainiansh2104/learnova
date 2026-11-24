require('dotenv').config();
console.log("API key loaded:", !!process.env.GEMINI_API_KEY);
const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
const { MongoClient } = require('mongodb');

const app = express();
const mongoClient = new MongoClient(process.env.MONGODB_URI);

let db;
let dbPromise;

async function connectDB() {
    if (db) return db;

    if (!dbPromise) {
        dbPromise = mongoClient.connect()
            .then(() => {
                db = mongoClient.db("learnova");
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
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// STUDENT ENROLLMENT API

app.post('/api/enroll', async (req, res) => {
    try {

        await connectDB();

        const { name, email, age, state, phone, course } = req.body || {};

        // Validate student details
        if (!name || !email || !age || !state || !phone || !course) {
            return res.status(400).json({
                message: "Please fill all the fields."
            });
        }

        // Create enrollment record
        const student = {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            age: Number(age),
            state: state.trim(),
            phone: phone.trim(),
            course: course.trim(),
            enrolledAt: new Date()
        };

        // Save record in MongoDB
        const result = await db.collection("enrollments").insertOne(student);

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


// Get all enrolled students
app.get('/api/students', async (req, res) => {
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

// Delete a student enrollment
app.delete('/api/students/:id', async (req, res) => {
    try {

        await connectDB();

        const { ObjectId } = require('mongodb');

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


// Update a student enrollment
app.put('/api/students/:id', async (req, res) => {
    try {
        await connectDB();
        
        const { ObjectId } = require('mongodb');

        const { name, email, age, state, phone, course } = req.body;

        const result = await db.collection("enrollments").updateOne(
            { _id: new ObjectId(req.params.id) },
            {
                $set: { name, email, age, state, phone, course }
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


app.post('/api/chat', async (req, res) => {
    try {
      const { message } = req.body || {};
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ reply: 'Please send a message.' });
      }
  
      console.log('Chat request received:', message.slice(0, 80));
  
      const geminiCall = await 
      ai.models.generateContentStream({
        model: MODEL,
        contents: message.slice(0, 2000),
        config: {
          systemInstruction:
            'You are Learnova AI, a friendly learning assistant for the Learnova online course website. Courses available: Complete Web Development, Python Programming, Introduction to Data Science, UI/UX Design Fundamentals, and Digital Marketing Essentials. All are beginner level. Help students choose courses and learn. Keep answers short and clear.'
        }
      });

        
      for await (const chunk of geminiCall) {
          if (chunk.text) {
              console.log(Date.now(), "Chunk received:", chunk.text);
              res.write(chunk.text);
          }
      }

      res.end();

      console.log('Gemini streaming completed');
    } catch (error) {
      console.error('Gemini error:', error);
      res.status(500).json({ reply: 'Something went wrong on the server.' });
    }
  });

const PORT = process.env.PORT || 3000;

if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`Learnova running at http://localhost:${PORT}`);
        });
    }).catch(console.error);
}

module.exports = app;
