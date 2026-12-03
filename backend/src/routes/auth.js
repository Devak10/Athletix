import { Router } from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import { authenticate, jwtSecret } from "../middleware/authenticate.js";
import jwt from "jsonwebtoken";

const router = Router();

router.post("/register", async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || !email || !password) {
        return res.status(400).json({ message: "Name, email, and password are required." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters." });
    }
    if (Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({ message: "Password cannot exceed 72 UTF-8 bytes." });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ name, email, passwordHash });
        return res.status(201).json({
            message: "Account created. Please log in.",
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message });
        }
        return res.status(500).json({ message: "Unable to create the account." });
    }
});

router.post("/login", async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {
        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const token = jwt.sign({ userId: user._id.toString() }, jwtSecret, { expiresIn: "1d" });
        return res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch {
        return res.status(500).json({ message: "Unable to log in." });
    }
});

router.get("/me", authenticate, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("name email role");
        if (!user) {
            return res.status(401).json({ message: "Account not found." });
        }
        return res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
    } catch {
        return res.status(500).json({ message: "Unable to load your account." });
    }
});

export default router;