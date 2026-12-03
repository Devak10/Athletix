import { useEffect, useState } from "react"
import { Navigate, NavLink, Outlet, useNavigate } from "react-router-dom"
import api from "../api.js"
import Navbar from "./Navbar.jsx"

const HomeLayout = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem("authToken")))
  const [authError, setAuthError] = useState("")

  useEffect(() => {
    if (!localStorage.getItem("authToken")) {
      return
    }

    let active = true
    api.get("/auth/me")
      .then(({ data }) => {
        if (active) {
          setUser(data)
          localStorage.setItem("authUser", JSON.stringify(data))
        }
      })
      .catch((requestError) => {
        if (active) {
          if (requestError.response?.status === 401) {
            localStorage.removeItem("authToken")
            localStorage.removeItem("authUser")
          } else {
            setAuthError(requestError.response?.data?.message ?? "Could not verify your account. Check that the API server is running.")
          }
        }
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => { active = false }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("authUser")
    navigate("/login", { replace: true })
  }

  if (checking) {
    return <main className="grid min-h-dvh place-items-center text-sm text-slate-500">Loading your ATHLETIX workspace...</main>
  }
  if (authError) {
    return <main className="grid min-h-dvh place-items-center px-5"><div className="max-w-md rounded-xl border border-red-200 bg-white p-6 text-center"><p role="alert" className="text-sm text-red-700">{authError}</p><button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-lg bg-[#7046B5] px-4 py-2 text-sm font-semibold text-white">Try again</button></div></main>
  }
  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="min-h-dvh bg-[#F5F6FA] text-[#182338]">
      <Navbar user={user} onLogout={handleLogout} />
      <div className="flex min-h-[calc(100dvh-76px)] max-md:flex-col">
        <aside className="w-[260px] shrink-0 border-r border-slate-200 bg-white px-4 py-6 max-md:w-full max-md:border-b max-md:border-r-0 max-md:px-3 max-md:py-3">
          <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400 max-md:hidden">Training workspace</p>
          <nav aria-label="Main navigation" className="flex flex-col gap-1.5 max-md:flex-row max-md:overflow-x-auto">
            {[
              { to: "/home", label: "Dashboard", icon: "▦", end: true },
              { to: "/tasks", label: "Training Schedule Management", icon: "◷" },
              { to: "/analytics", label: "Fitness Assessment & Progress Tracking", icon: "↗" },
            ].map(({ to, label, icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition max-md:min-w-max ${
                  isActive
                    ? "bg-[#F1EDFA] text-[#5634A0]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[#5634A0]"
                }`}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F1EDFA] text-base text-[#7046B5]">{icon}</span>
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 flex-1">
          <Outlet context={{ user }} />
        </div>
      </div>
    </div>
  )
}

export default HomeLayout
