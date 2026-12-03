import mongoose from "mongoose"

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    trainingType: {
      type: String,
      required: true,
      enum: ["Cardio", "Strength", "Flexibility", "Speed", "Recovery", "Other"],
    },
    date: { type: Date, required: true },
    time: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    duration: { type: Number, required: true, min: 1, max: 1440 },
    intensity: { type: String, required: true, enum: ["Low", "Moderate", "High"] },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    owner: { type: String, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    status: {
      type: String,
      enum: ["scheduled", "completed"],
      default: "scheduled",
    },
  },
  { timestamps: true }
)

const Task = mongoose.model("Task", taskSchema, "tasks")
export default Task