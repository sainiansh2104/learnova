const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const getDB = (req) => req.app.locals.connectDB();

// Verify admin authentication token
function verifyAdmin(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Login required" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.admin = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}

// Owner creates a new admin account
// First account becomes Owner; only Owner can create admins
router.post("/create", async (req, res) => {
    try {
        const { name, email, password, setupKey } = req.body;

        if (!name || !email || !password || password.length < 8) {
            return res.status(400).json({
                message: "Enter all details. Password must be at least 8 characters."
            });
        }

        const db = await getDB(req);
        const admins = db.collection("admins");

        const adminCount = await admins.countDocuments();

        let role;

        if (adminCount === 0) {
            if (setupKey !== process.env.OWNER_SETUP_KEY) {
                return res.status(403).json({
                    message: "Invalid owner setup key."
                });
            }

            role = "owner";
        } else {
            const token = req.headers.authorization?.split(" ")[1];

            if (!token) {
                return res.status(401).json({
                    message: "Owner login required."
                });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            if (decoded.role !== "owner") {
                return res.status(403).json({
                    message: "Only the owner can create admins."
                });
            }

            role = "admin";
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingAdmin = await admins.findOne({
            email: normalizedEmail
        });

        if (existingAdmin) {
            return res.status(409).json({
                message: "Admin already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await admins.insertOne({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role,
            createdAt: new Date()
        });

        res.status(201).json({
            message: role === "owner"
                ? "Owner account created successfully."
                : "Admin account created successfully."
        });

    } catch (error) {
        console.error("Account creation error:", error);
        res.status(500).json({
            message: "Could not create account."
        });
    }
});

// Admin login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const db = await getDB(req);

        const admin = await db.collection("admins").findOne({
            email: email.toLowerCase()
        });

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                adminId: admin._id.toString(),
                email: admin.email,
                role: admin.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful.",
            token,
            admin: {
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);
        res.status(500).json({
            message: "Login failed."
        });
    }
});

module.exports = { router, verifyAdmin };