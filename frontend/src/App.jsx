import { useEffect, useMemo, useState } from "react"
import { Link, useOutletContext } from "react-router-dom"
import api from "./api.js"

const dateLabel = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Not recorded"

const Dashboard = () => {
  const { user } = useOutletContext()
  const [sessions, setSessions] = useState([])
  const [assessments, setAssessments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [today] = useState(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  })

  useEffect(() => {
    let active = true
    Promise.all([api.get("/tasks"), api.get("/assessments")])
      .then(([sessionResponse, assessmentResponse]) => {
        if (active) {
          setSessions(sessionResponse.data)
          setAssessments(assessmentResponse.data)
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message ?? "Unable to load your dashboard.")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const { upcoming, completed, recent } = useMemo(() => {
    return {
      upcoming: sessions.filter((session) => session.status === "scheduled" && new Date(session.date) >= today).length,
      completed: sessions.filter((session) => session.status === "completed").length,
      recent: [...sessions]
        .sort((a, b) => new Date(b.updatedAt || b.date) - new Date(a.updatedAt || a.date))
        .slice(0, 5),
    }
  }, [sessions, today])

  const latest = assessments[assessments.length - 1]
  const previous = assessments[assessments.length - 2]
  const latestScore = latest
    ? Math.round((latest.endurance + latest.strength + latest.flexibility) / 3)
    : null
  const previousScore = previous
    ? Math.round((previous.endurance + previous.strength + previous.flexibility) / 3)
    : null
  const scoreChange = latestScore !== null && previousScore !== null
    ? latestScore - previousScore
    : null

  return (
    <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#7046B5]">Your performance center</p>
          <h1 className="text-3xl font-bold tracking-tight text-[#101A2D]">Welcome back, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-sm text-slate-500">A clear view of your training and fitness progress.</p>
        </div>
        <Link to="/tasks" className="rounded-lg bg-[#7046B5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#5634A0]">+ Schedule training</Link>
      </div>

      {error && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading your training data...</p>
      ) : (
        <>
          <section aria-label="Training and fitness statistics" className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total sessions", value: sessions.length, detail: "Training sessions recorded", icon: "◷" },
              { label: "Completed", value: completed, detail: "Sessions finished", icon: "✓" },
              { label: "Upcoming", value: upcoming, detail: "Scheduled from today", icon: "↗" },
              { label: "Fitness score", value: latestScore === null ? "—" : `${latestScore}/100`, detail: scoreChange === null ? (latest ? "Latest recorded assessment" : "Record your first assessment") : `${scoreChange > 0 ? "+" : ""}${scoreChange} points vs. previous`, icon: "◎" },
            ].map((card) => (
              <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F1EDFA] font-bold text-[#7046B5]">{card.icon}</span>
                </div>
                <p className="text-3xl font-bold text-[#101A2D]">{card.value}</p>
                <p className="mt-1 text-xs text-slate-500">{card.detail}</p>
              </article>
            ))}
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#101A2D]">Recent training</h2>
                  <p className="mt-1 text-sm text-slate-500">Your latest scheduled and completed sessions</p>
                </div>
                <Link to="/tasks" className="text-sm font-semibold text-[#7046B5] hover:underline">View schedule</Link>
              </div>
              {recent.length ? (
                <div className="divide-y divide-slate-100">
                  {recent.map((session) => (
                    <div key={session._id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800">{session.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{session.trainingType} · {dateLabel(session.date)} · {session.duration} min</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${session.status === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-violet-50 text-violet-700"}`}>{session.status}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
                  <p className="font-semibold text-slate-700">No training sessions yet</p>
                  <p className="mt-1 text-sm text-slate-500">Add your first session to start building your schedule.</p>
                </div>
              )}
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#101A2D]">Latest assessment</h2>
                  <p className="mt-1 text-sm text-slate-500">{latest ? dateLabel(latest.assessmentDate) : "No assessments recorded"}</p>
                </div>
                <Link to="/analytics" className="text-sm font-semibold text-[#7046B5] hover:underline">View progress</Link>
              </div>
              {latest ? (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["BMI", latest.bmi, "kg/m²"],
                    ["Resting heart rate", latest.restingHeartRate, "bpm"],
                    ["Endurance", latest.endurance, "/100"],
                    ["Strength", latest.strength, "/100"],
                  ].map(([label, value, unit]) => (
                    <div key={label} className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-medium text-slate-500">{label}</p>
                      <p className="mt-2 text-xl font-bold text-[#101A2D]">{value}<span className="ml-1 text-xs font-medium text-slate-400">{unit}</span></p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
                  <p className="font-semibold text-slate-700">Start tracking your fitness</p>
                  <p className="mt-1 text-sm text-slate-500">Your dashboard will show results after you save an assessment.</p>
                  <Link to="/analytics" className="mt-4 inline-flex rounded-lg bg-[#7046B5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5634A0]">Record assessment</Link>
                </div>
              )}
            </article>
          </section>
        </>
      )}
    </main>
  )
}

export default Dashboard
