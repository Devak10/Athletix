import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import api from "../api.js"
import TaskForm from "./TaskForm.jsx"

const getSessionId = (session) => session?._id ?? session?.id
const formatDate = (date) => new Date(date).toLocaleDateString(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
})

const Tasks = () => {
  const [sessions, setSessions] = useState([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingSession, setEditingSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("all")
  const [today] = useState(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  })

  const loadSessions = () => api.get("/tasks")
    .then(({ data }) => setSessions(data))
    .catch((requestError) => {
      setError(requestError.response?.data?.message ?? "Unable to load training sessions.")
    })
    .finally(() => setLoading(false))

  useEffect(() => { loadSessions() }, [])

  const closeForm = () => {
    setEditingSession(null)
    setIsFormOpen(false)
  }

  const handleSave = async (formData) => {
    setError("")
    try {
      if (editingSession) {
        const { data } = await api.put(`/tasks/${getSessionId(editingSession)}`, formData)
        setSessions((current) => current.map((item) =>
          getSessionId(item) === getSessionId(data.task) ? data.task : item
        ))
      } else {
        const { data } = await api.post("/tasks", formData)
        setSessions((current) => [...current, data])
      }
      closeForm()
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Unable to save the training session.")
    }
  }

  const handleDelete = async (session) => {
    if (!window.confirm(`Delete "${session.title}"?`)) return
    setError("")
    try {
      await api.delete(`/tasks/${getSessionId(session)}`)
      setSessions((current) => current.filter((item) => getSessionId(item) !== getSessionId(session)))
      if (getSessionId(editingSession) === getSessionId(session)) closeForm()
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Unable to delete the training session.")
    }
  }

  const handleComplete = async (session) => {
    setError("")
    try {
      const { data } = await api.put(`/tasks/${getSessionId(session)}`, { status: "completed" })
      setSessions((current) => current.map((item) =>
        getSessionId(item) === getSessionId(session) ? data.task : item
      ))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Unable to update the session status.")
    }
  }

  const counts = useMemo(() => ({
    all: sessions.length,
    upcoming: sessions.filter((item) => item.status === "scheduled" && new Date(item.date) >= today).length,
    completed: sessions.filter((item) => item.status === "completed").length,
  }), [sessions, today])

  const visibleSessions = useMemo(() => sessions
    .filter((session) => {
      const matchesSearch = `${session.title} ${session.trainingType} ${session.description ?? ""}`
        .toLowerCase().includes(query.toLowerCase())
      const matchesFilter = filter === "all" ||
        (filter === "upcoming" && session.status === "scheduled" && new Date(session.date) >= today) ||
        (filter === "completed" && session.status === "completed")
      return matchesSearch && matchesFilter
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date)), [sessions, query, filter, today])

  return (
    <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#7046B5]">Plan your training</p>
          <h1 className="text-3xl font-bold tracking-tight text-[#101A2D]">Training Schedule Management</h1>
          <p className="mt-2 text-sm text-slate-500">Build your schedule, track completion, and stay consistent.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingSession(null); setIsFormOpen((open) => !open) }}
          className="rounded-lg bg-[#7046B5] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5634A0]"
        >
          {isFormOpen ? "Close form" : "+ Add training session"}
        </button>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {isFormOpen && <TaskForm key={getSessionId(editingSession) ?? "new"} task={editingSession} onSubmit={handleSave} onCancel={closeForm} />}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <label className="min-w-[220px] flex-1">
            <span className="sr-only">Search training sessions</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, type, or description..."
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-[#7046B5] focus:outline-none focus:ring-2 focus:ring-violet-100"
            />
          </label>
          <div className="flex flex-wrap gap-2" aria-label="Filter training sessions">
            {[
              ["all", "All"],
              ["upcoming", "Upcoming"],
              ["completed", "Completed"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  filter === value
                    ? "border-[#7046B5] bg-[#7046B5] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-violet-300"
                }`}
              >
                {label} <span className="ml-1 opacity-70">{counts[value]}</span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">Loading training schedule...</p>
        ) : visibleSessions.length ? (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {visibleSessions.map((session) => (
              <article key={getSessionId(session)} className="rounded-xl border border-slate-200 p-5 transition hover:border-violet-200 hover:shadow-sm">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/tasks/${getSessionId(session)}`} className="text-lg font-bold text-[#101A2D] hover:text-[#7046B5] hover:underline">{session.title}</Link>
                    <p className="mt-1 text-sm font-medium text-[#7046B5]">{session.trainingType}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${session.status === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-violet-50 text-violet-700"}`}>{session.status}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                  <div><p className="text-xs text-slate-500">Date &amp; time</p><p className="mt-1 font-semibold text-slate-800">{formatDate(session.date)} · {session.time}</p></div>
                  <div><p className="text-xs text-slate-500">Duration</p><p className="mt-1 font-semibold text-slate-800">{session.duration} minutes</p></div>
                  <div><p className="text-xs text-slate-500">Intensity</p><p className="mt-1 font-semibold text-slate-800">{session.intensity}</p></div>
                </div>
                <p className="my-4 min-h-10 whitespace-pre-wrap text-sm leading-5 text-slate-500">{session.description || "No session notes added."}</p>
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {session.status !== "completed" && (
                    <button type="button" onClick={() => handleComplete(session)} className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100">Mark completed</button>
                  )}
                  <button type="button" onClick={() => { setEditingSession(session); setIsFormOpen(true) }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Edit</button>
                  <button type="button" onClick={() => handleDelete(session)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700">Delete</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 px-6 py-12 text-center">
            <p className="font-semibold text-slate-700">{query || filter !== "all" ? "No matching sessions" : "Your schedule is ready"}</p>
            <p className="mt-1 text-sm text-slate-500">{query || filter !== "all" ? "Change your search or filter to see other sessions." : "Create a session to start tracking your training."}</p>
          </div>
        )}
      </section>
    </main>
  )
}

export default Tasks
