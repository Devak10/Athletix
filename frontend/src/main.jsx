import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import App from './App.jsx'
import Tasks from './components/Tasks.jsx'
import TaskDetails from './components/TaskDetails.jsx'
import Analytics from './components/Analytics.jsx'
import HomeLayout from './components/HomeLayout.jsx'
import Login from './components/pages/login.jsx'
import Register from './components/pages/register.jsx'
import PublicLayout from './components/layout/publiclayout.jsx'
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<HomeLayout />}>
        <Route path="/home" element={<App />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/tasks/:taskId" element={<TaskDetails />} />
        <Route path="/analytics" element={<Analytics />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </BrowserRouter>
)