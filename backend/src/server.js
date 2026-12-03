import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import authRouter from "./routes/auth.js";
import taskRouter from "./routes/tasks.js";
import assessmentRouter from "./routes/assessments.js";
import { authenticate } from "./middleware/authenticate.js";

const app = express();
app.use(express.json());
app.use(cors());

app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
        console.log("Internal API");
    }
    console.log("Received request:", req.method, req.path);
    next();
});

app.get("/api/health", (_req, res) => {
    res.json({
        application: "ATHLETIX",
        status: "running"
    });
});

app.use("/api/auth", authRouter);
app.use("/api/tasks", authenticate, taskRouter);
app.use("/api/assessments", authenticate, assessmentRouter);

const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/pulseworks";
const port = process.env.PORT || 5000;

mongoose.connect(mongoUri).then(() => {
    console.log("MongoDB connected");
    app.listen(port, () => {
        console.log(`API running at http://localhost:${port}`);
    });
}).catch((error) => {
    console.error("Could not start the application:", error.message);
    process.exit(1);
})