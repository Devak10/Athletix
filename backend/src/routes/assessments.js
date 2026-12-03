import { Router } from "express"
import mongoose from "mongoose"
import Assessment from "../models/Assessment.js"

const router = Router()
const assessmentFields = [
  "age",
  "height",
  "weight",
  "restingHeartRate",
  "endurance",
  "strength",
  "flexibility",
  "assessmentDate",
]

const assessmentInput = (body) => {
  const source = body && typeof body === "object" ? body : {}
  return Object.fromEntries(
    assessmentFields
      .filter((field) => Object.hasOwn(source, field))
      .map((field) => [field, source[field]])
  )
}

router.get("/", async (req, res) => {
  try {
    const assessments = await Assessment.find({ userId: req.userId }).sort({
      assessmentDate: 1,
      createdAt: 1,
    })
    return res.json(assessments)
  } catch {
    return res.status(500).json({ message: "Unable to load assessment history." })
  }
})

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid assessment ID." })
  }
  try {
    const assessment = await Assessment.findOne({
      _id: req.params.id,
      userId: req.userId,
    })
    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found." })
    }
    return res.json(assessment)
  } catch {
    return res.status(500).json({ message: "Unable to load the assessment." })
  }
})

router.post("/", async (req, res) => {
  try {
    const assessment = await Assessment.create({
      ...assessmentInput(req.body),
      userId: req.userId,
    })
    return res.status(201).json(assessment)
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message })
    }
    return res.status(500).json({ message: "Unable to save the assessment." })
  }
})

router.put("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid assessment ID." })
  }
  try {
    const assessment = await Assessment.findOne({
      _id: req.params.id,
      userId: req.userId,
    })
    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found." })
    }
    Object.assign(assessment, assessmentInput(req.body))
    await assessment.save()
    return res.json({ message: "Assessment updated.", assessment })
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message })
    }
    return res.status(500).json({ message: "Unable to update the assessment." })
  }
})

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid assessment ID." })
  }
  try {
    const assessment = await Assessment.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    })
    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found." })
    }
    return res.json({ message: "Assessment deleted.", assessmentId: assessment.id })
  } catch {
    return res.status(500).json({ message: "Unable to delete the assessment." })
  }
})

export default router
