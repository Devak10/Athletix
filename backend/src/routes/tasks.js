import { Router } from "express"
import mongoose from "mongoose"
import Task from "../models/Task.js"

const router = Router()
const trainingFields = [
  "title",
  "trainingType",
  "date",
  "time",
  "duration",
  "intensity",
  "description",
  "status",
]

const trainingInput = (body) => {
  const source = body && typeof body === "object" ? body : {}
  return Object.fromEntries(
    trainingFields
      .filter((field) => Object.hasOwn(source, field))
      .map((field) => [field, source[field]])
  )
}

router.get("/", async (req, res) => {
  try {
    const sessions = await Task.find({ userId: req.userId }).sort({ date: 1, time: 1 })
    return res.json(sessions)
  } catch {
    return res.status(500).json({ message: "Unable to load training sessions." })
  }
})

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid session ID." })
  }
  try {
    const session = await Task.findOne({ _id: req.params.id, userId: req.userId })
    if (!session) {
      return res.status(404).json({ message: "Training session not found." })
    }
    return res.json(session)
  } catch {
    return res.status(500).json({ message: "Unable to load the training session." })
  }
})

router.post("/", async (req, res) => {
  try {
    const session = await Task.create({
      ...trainingInput(req.body),
      userId: req.userId,
    })
    return res.status(201).json(session)
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message })
    }
    return res.status(500).json({ message: "Unable to save the training session." })
  }
})

router.put("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid session ID." })
  }
  try {
    const session = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: trainingInput(req.body) },
      { returnDocument: "after", runValidators: true }
    )
    if (!session) {
      return res.status(404).json({ message: "Training session not found." })
    }
    return res.json({ message: "Training session updated.", task: session })
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message })
    }
    return res.status(500).json({ message: "Unable to update the training session." })
  }
})

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid session ID." })
  }
  try {
    const session = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    })
    if (!session) {
      return res.status(404).json({ message: "Training session not found." })
    }
    return res.json({ message: "Training session deleted.", taskId: session.id })
  } catch {
    return res.status(500).json({ message: "Unable to delete the training session." })
  }
})

export default router
