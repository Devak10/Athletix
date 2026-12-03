import mongoose from "mongoose"

const assessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    age: { type: Number, required: true, min: 5, max: 120 },
    height: { type: Number, required: true, min: 50, max: 260 },
    weight: { type: Number, required: true, min: 10, max: 500 },
    bmi: { type: Number, required: true, min: 5, max: 100 },
    restingHeartRate: { type: Number, required: true, min: 20, max: 250 },
    endurance: { type: Number, required: true, min: 0, max: 100 },
    strength: { type: Number, required: true, min: 0, max: 100 },
    flexibility: { type: Number, required: true, min: 0, max: 100 },
    assessmentDate: { type: Date, required: true },
  },
  { timestamps: true }
)

assessmentSchema.pre("validate", function calculateBmi() {
  if (this.height > 0 && this.weight > 0) {
    const heightInMeters = this.height / 100
    this.bmi = Math.round((this.weight / (heightInMeters * heightInMeters)) * 10) / 10
  }
})

const Assessment = mongoose.model("Assessment", assessmentSchema, "assessments")
export default Assessment
