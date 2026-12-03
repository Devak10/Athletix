import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import api from "../api.js"

const assessmentSchema = z.object({
  age: z.number().int().min(5, "Age must be at least 5.").max(120, "Enter a valid age."),
  height: z.number().min(50, "Height must be at least 50 cm.").max(260, "Enter a valid height."),
  weight: z.number().min(10, "Weight must be at least 10 kg.").max(500, "Enter a valid weight."),
  restingHeartRate: z.number().int().min(20, "Enter a valid resting heart rate.").max(250, "Enter a valid resting heart rate."),
  endurance: z.number().min(0).max(100, "Score must be between 0 and 100."),
  strength: z.number().min(0).max(100, "Score must be between 0 and 100."),
  flexibility: z.number().min(0).max(100, "Score must be between 0 and 100."),
  assessmentDate: z.string().min(1, "Choose an assessment date."),
})

const inputClass = "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#7046B5] focus:outline-none focus:ring-2 focus:ring-violet-100"
const seriesColors = ["#7046B5", "#0F766E", "#E28B36"]
const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : ""
const formatDate = (value) => new Date(value).toLocaleDateString(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
})

const MetricChart = ({ assessments, metrics, minValue, maxValue, label }) => {
  const width = 640
  const height = 250
  const left = 44
  const right = 18
  const top = 22
  const bottom = 48
  const plotWidth = width - left - right
  const plotHeight = height - top - bottom
  const values = assessments.flatMap((assessment) =>
    metrics.map((metric) => assessment[metric.key])
  )
  const min = minValue ?? Math.max(0, Math.floor(Math.min(...values) - 2))
  const max = maxValue ?? Math.ceil(Math.max(...values) + 2)
  const range = max - min || 1
  const x = (index) => assessments.length < 2
    ? left + plotWidth / 2
    : left + (index / (assessments.length - 1)) * plotWidth
  const y = (value) => top + ((max - value) / range) * plotHeight
  const gridValues = Array.from({ length: 5 }, (_, index) => max - (range * index) / 4)

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto min-w-[520px] w-full" role="img" aria-label={label}>
        {gridValues.map((value, index) => (
          <g key={index}>
            <line x1={left} x2={width - right} y1={y(value)} y2={y(value)} stroke="#E8EBF1" strokeDasharray="4 5" />
            <text x={left - 8} y={y(value) + 4} textAnchor="end" fill="#8791A2" fontSize="10">{Math.round(value * 10) / 10}</text>
          </g>
        ))}
        {metrics.map((metric, metricIndex) => {
          const points = assessments.map((assessment, index) => `${x(index)},${y(assessment[metric.key])}`).join(" ")
          return (
            <g key={metric.key}>
              {assessments.length > 1 && <polyline points={points} fill="none" stroke={seriesColors[metricIndex % seriesColors.length]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
              {assessments.map((assessment, index) => (
                <circle key={assessment._id} cx={x(index)} cy={y(assessment[metric.key])} r="4.5" fill="white" stroke={seriesColors[metricIndex % seriesColors.length]} strokeWidth="3">
                  <title>{`${metric.label}: ${assessment[metric.key]} on ${formatDate(assessment.assessmentDate)}`}</title>
                </circle>
              ))}
            </g>
          )
        })}
        {assessments.map((assessment, index) => (
          <text key={assessment._id} x={x(index)} y={height - 15} textAnchor="middle" fill="#8791A2" fontSize="10">
            {formatDate(assessment.assessmentDate)}
          </text>
        ))}
      </svg>
    </div>
  )
}

const Analytics = () => {
  const [assessments, setAssessments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const loadAssessments = () => api.get("/assessments")
    .then(({ data }) => setAssessments(data))
    .catch((requestError) => {
      setError(requestError.response?.data?.message ?? "Unable to load assessment history.")
    })
    .finally(() => setLoading(false))

  useEffect(() => { loadAssessments() }, [])

  const orderedAssessments = useMemo(() => [...assessments].sort(
    (a, b) => new Date(a.assessmentDate) - new Date(b.assessmentDate)
  ), [assessments])
  const latest = orderedAssessments[orderedAssessments.length - 1]
  const previous = orderedAssessments[orderedAssessments.length - 2]

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
  }

  const handleSave = async (values) => {
    setError("")
    const payload = { ...values }
    try {
      if (editing) {
        const { data } = await api.put(`/assessments/${editing._id}`, payload)
        setAssessments((current) => current.map((item) => item._id === data.assessment._id ? data.assessment : item))
      } else {
        const { data } = await api.post("/assessments", payload)
        setAssessments((current) => [...current, data])
      }
      closeForm()
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Unable to save the assessment.")
    }
  }

  const handleDelete = async (assessment) => {
    if (!window.confirm(`Delete the assessment from ${formatDate(assessment.assessmentDate)}?`)) return
    setError("")
    try {
      await api.delete(`/assessments/${assessment._id}`)
      setAssessments((current) => current.filter((item) => item._id !== assessment._id))
      if (editing?._id === assessment._id) closeForm()
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Unable to delete the assessment.")
    }
  }

  const comparisonMetrics = [
    { key: "endurance", label: "Endurance", unit: "pts", better: "higher" },
    { key: "strength", label: "Strength", unit: "pts", better: "higher" },
    { key: "flexibility", label: "Flexibility", unit: "pts", better: "higher" },
    { key: "restingHeartRate", label: "Resting heart rate", unit: "bpm", better: "lower" },
  ]

  return (
    <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#7046B5]">Measure your progress</p>
          <h1 className="text-3xl font-bold tracking-tight text-[#101A2D]">Fitness Assessment &amp; Progress Tracking</h1>
          <p className="mt-2 text-sm text-slate-500">Record assessments and compare your results over time.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditing(null); setFormOpen((open) => !open) }}
          className="rounded-lg bg-[#7046B5] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5634A0]"
        >
          {formOpen ? "Close form" : "+ Record assessment"}
        </button>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {formOpen && (
        <AssessmentForm
          key={editing?._id ?? "new"}
          assessment={editing}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      {loading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading assessment history...</p>
      ) : (
        <>
          {latest ? (
            <>
              <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Latest fitness assessment">
                {[
                  ["Age", `${latest.age}`, "years"],
                  ["BMI", `${latest.bmi}`, "kg/m²"],
                  ["Resting heart rate", `${latest.restingHeartRate}`, "bpm"],
                  ["Performance score", `${Math.round((latest.endurance + latest.strength + latest.flexibility) / 3)}`, "/100"],
                ].map(([label, value, unit]) => (
                  <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-semibold text-slate-500">{label}</p>
                    <p className="mt-3 text-3xl font-bold text-[#101A2D]">{value}<span className="ml-1 text-xs font-medium text-slate-400">{unit}</span></p>
                    <p className="mt-1 text-xs text-slate-400">Latest · {formatDate(latest.assessmentDate)}</p>
                  </article>
                ))}
              </section>

              {previous && (
                <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="mb-4">
                    <h2 className="text-lg font-bold text-[#101A2D]">Since your previous assessment</h2>
                    <p className="mt-1 text-sm text-slate-500">{formatDate(previous.assessmentDate)} compared with {formatDate(latest.assessmentDate)}</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {comparisonMetrics.map(({ key, label, unit, better }) => {
                      const change = Math.round((latest[key] - previous[key]) * 10) / 10
                      const improved = change !== 0 && (better === "higher" ? change > 0 : change < 0)
                      const declined = change !== 0 && !improved
                      return (
                        <article key={key} className="rounded-xl bg-slate-50 p-4">
                          <p className="text-xs font-medium text-slate-500">{label}</p>
                          <p className="mt-2 text-xl font-bold text-slate-800">{change > 0 ? "+" : ""}{change} <span className="text-xs font-medium text-slate-400">{unit}</span></p>
                          <p className={`mt-1 text-xs font-semibold ${improved ? "text-emerald-700" : declined ? "text-amber-700" : "text-slate-500"}`}>
                            {improved ? "Improved" : declined ? "Declined" : "No change"}
                          </p>
                        </article>
                      )
                    })}
                  </div>
                </section>
              )}

              <section className="mb-5 grid gap-5 xl:grid-cols-2">
                <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="mb-3">
                    <h2 className="text-lg font-bold text-[#101A2D]">Performance over time</h2>
                    <p className="mt-1 text-sm text-slate-500">Saved endurance, strength, and flexibility scores (0–100)</p>
                  </div>
                  <div className="mb-2 flex flex-wrap gap-4">
                    {["Endurance", "Strength", "Flexibility"].map((label, index) => (
                      <span key={label} className="flex items-center gap-2 text-xs font-medium text-slate-600"><i className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seriesColors[index] }} />{label}</span>
                    ))}
                  </div>
                  <MetricChart
                    assessments={orderedAssessments}
                    metrics={[
                      { key: "endurance", label: "Endurance" },
                      { key: "strength", label: "Strength" },
                      { key: "flexibility", label: "Flexibility" },
                    ]}
                    minValue={0}
                    maxValue={100}
                    label="Fitness assessment history chart for endurance, strength, and flexibility scores"
                  />
                </article>
                <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="mb-3">
                    <h2 className="text-lg font-bold text-[#101A2D]">BMI history</h2>
                    <p className="mt-1 text-sm text-slate-500">Calculated from each saved height and weight assessment</p>
                  </div>
                  <div className="mb-2 flex gap-4">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-600"><i className="h-2.5 w-2.5 rounded-full bg-[#7046B5]" />BMI</span>
                  </div>
                  <MetricChart
                    assessments={orderedAssessments}
                    metrics={[{ key: "bmi", label: "BMI" }]}
                    label="Calculated BMI history chart"
                  />
                </article>
              </section>
            </>
          ) : (
            <div className="mb-5 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <p className="font-semibold text-slate-800">No fitness assessments yet</p>
              <p className="mt-1 text-sm text-slate-500">Your charts and comparisons will appear here after you save real assessment data.</p>
            </div>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#101A2D]">Assessment history</h2>
                <p className="mt-1 text-sm text-slate-500">{assessments.length} saved {assessments.length === 1 ? "assessment" : "assessments"}</p>
              </div>
            </div>
            {orderedAssessments.length ? (
              <div className="space-y-3">
                {[...orderedAssessments].reverse().map((assessment) => (
                  <article key={assessment._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-4">
                    <div className="min-w-[220px] flex-1">
                      <p className="font-semibold text-slate-800">{formatDate(assessment.assessmentDate)}</p>
                      <p className="mt-1 text-sm text-slate-500">Age {assessment.age} · {assessment.height} cm · {assessment.weight} kg · BMI {assessment.bmi}</p>
                      <p className="mt-1 text-xs text-slate-500">Resting HR {assessment.restingHeartRate} bpm · Endurance {assessment.endurance} · Strength {assessment.strength} · Flexibility {assessment.flexibility}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { setEditing(assessment); setFormOpen(true) }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Edit</button>
                      <button type="button" onClick={() => handleDelete(assessment)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700">Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="py-5 text-center text-sm text-slate-500">Saved assessments will appear here.</p>}
          </section>
        </>
      )}
    </main>
  )
}

const AssessmentForm = ({ assessment, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(assessmentSchema),
    defaultValues: {
      age: assessment?.age ?? "",
      height: assessment?.height ?? "",
      weight: assessment?.weight ?? "",
      restingHeartRate: assessment?.restingHeartRate ?? "",
      endurance: assessment?.endurance ?? "",
      strength: assessment?.strength ?? "",
      flexibility: assessment?.flexibility ?? "",
      assessmentDate: dateValue(assessment?.assessmentDate) || new Date().toISOString().slice(0, 10),
    },
  })

  const [height, weight] = watch(["height", "weight"])
  const bmi = Number(height) > 0 && Number(weight) > 0
    ? (Number(weight) / ((Number(height) / 100) ** 2)).toFixed(1)
    : "—"
  const fields = [
    { name: "age", label: "Age (years)", min: 5, max: 120, step: 1 },
    { name: "height", label: "Height (cm)", min: 50, max: 260, step: 0.1 },
    { name: "weight", label: "Weight (kg)", min: 10, max: 500, step: 0.1 },
    { name: "restingHeartRate", label: "Resting heart rate (bpm)", min: 20, max: 250, step: 1 },
    { name: "endurance", label: "Endurance score (0–100)", min: 0, max: 100, step: 1 },
    { name: "strength", label: "Strength score (0–100)", min: 0, max: 100, step: 1 },
    { name: "flexibility", label: "Flexibility score (0–100)", min: 0, max: 100, step: 1 },
  ]

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-1 text-lg font-bold text-[#101A2D]">{assessment ? "Edit fitness assessment" : "Record fitness assessment"}</h2>
      <p className="mb-5 text-sm text-slate-500">Scores for endurance, strength, and flexibility use a 0–100 scale.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {fields.map(({ name, label, min, max, step }) => (
          <label key={name} className="text-sm font-semibold text-slate-700">
            {label}
            <input type="number" min={min} max={max} step={step} {...register(name, { valueAsNumber: true })} aria-invalid={Boolean(errors[name])} className={inputClass} />
            {errors[name] && <span role="alert" className="mt-1 block text-xs text-red-700">{errors[name].message}</span>}
          </label>
        ))}
        <label className="text-sm font-semibold text-slate-700">
          Assessment date
          <input type="date" {...register("assessmentDate")} aria-invalid={Boolean(errors.assessmentDate)} className={inputClass} />
          {errors.assessmentDate && <span role="alert" className="mt-1 block text-xs text-red-700">{errors.assessmentDate.message}</span>}
        </label>
        <div className="rounded-xl bg-[#F6F3FB] p-3">
          <p className="text-xs font-semibold text-slate-500">Calculated BMI</p>
          <p className="mt-1 text-2xl font-bold text-[#5634A0]">{bmi}<span className="ml-1 text-xs font-medium text-slate-500">kg/m²</span></p>
          <p className="text-xs text-slate-500">Automatically calculated from height and weight.</p>
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <button type="submit" disabled={isSubmitting} className="rounded-lg bg-[#7046B5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5634A0] disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? "Saving..." : assessment ? "Save changes" : "Save assessment"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
      </div>
    </form>
  )
}

export default Analytics
