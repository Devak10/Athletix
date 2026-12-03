import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthPage = ["/login", "/register"].includes(window.location.pathname)
    if (error.response?.status === 401 && !isAuthPage && localStorage.getItem("authToken")) {
      localStorage.removeItem("authToken")
      localStorage.removeItem("authUser")
      window.location.assign("/login")
    }
    return Promise.reject(error)
  }
)

export default api
