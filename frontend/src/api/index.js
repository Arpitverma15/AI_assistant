import axios from 'axios'

const BASE_URL = 'http://localhost:8000/api'

const api = axios.create({
  baseURL: BASE_URL,
})

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401, clear session and bounce to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// ---------- AUTH ----------
export const login = (email, password) =>
  api.post('/auth/login', { email, password })

export const register = (name, email, password) =>
  api.post('/auth/register', { name, email, password })

export const getMe = () => api.get('/auth/me')

// Google Identity Services token flow: POST the ID token credential.
export const googleLogin = (credential) =>
  api.post('/auth/google', { credential })

// NOTE: there is no backend support for editing profile, avatar upload,
// or account deletion. Those actions are intentionally not exposed here.

// ---------- DOCUMENTS ----------
export const getDocs = (params = {}) => api.get('/documents', { params })

// folderPath and name are optional. Multipart field must be "pdf".
export const uploadDoc = (file, { name, folderPath } = {}) => {
  const formData = new FormData()
  formData.append('pdf', file)
  if (name) formData.append('name', name)
  if (folderPath) formData.append('folderPath', folderPath)
  return api.post('/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

// Full document, including base64 PDF, chat history, summary, flashcards, quiz.
export const getDoc = (id) => api.get(`/documents/${id}`)

export const renameDoc = (id, name) => api.patch(`/documents/${id}`, { name })

export const deleteDoc = (id) => api.delete(`/documents/${id}`)

// ---------- FOLDERS (path-based, live under /documents/folders) ----------
export const getFolders = (path = '/') => api.get('/documents/folders', { params: { path } })

export const createFolder = (path) => api.post('/documents/folders', { path })

export const deleteFolder = (path) => api.delete('/documents/folders', { data: { path } })

// ---------- CHAT (document-scoped; no history/clear endpoints) ----------
// answerMode: 'document' | 'document_internet'
export const sendDocMessage = (id, question, answerMode = 'document') =>
  api.post(`/documents/${id}/chat`, { question, answerMode })

// ---------- SUMMARY ----------
// Auto-generates & caches on first call. Pass regenerate=true to force a refresh.
export const getSummary = (id, regenerate = false) =>
  api.get(`/documents/${id}/summary`, { params: regenerate ? { regenerate: 'true' } : {} })

// ---------- FLASHCARDS ----------
export const getFlashcards = (id) => api.get(`/documents/${id}/flashcards`)

// Always adds a fixed batch of 5, capped at 30 total. No count param supported.
export const generateFlashcards = (id) => api.post(`/documents/${id}/flashcards`)

export const exportFlashcards = (id) =>
  api.get(`/documents/${id}/flashcards/export`, { responseType: 'blob' })

// ---------- QUIZ ----------
export const getQuiz = (id) => api.get(`/documents/${id}/quiz`)

// difficulty: easy|medium|hard, sourceMode: document|document_internet, total: 5|10|15|20
export const generateQuiz = (id, { difficulty, sourceMode, total }) =>
  api.post(`/documents/${id}/quiz/generate`, { difficulty, sourceMode, total })

// answers: array of selectedIndexOrNull, in question order
export const submitQuiz = (id, answers) =>
  api.post(`/documents/${id}/quiz/attempt`, { answers })

export const exportQuiz = (id) =>
  api.get(`/documents/${id}/quiz/export`, { responseType: 'blob' })

// ---------- QUIZ ROOMS (multiplayer) ----------
export const createRoom = ({ title, questions }) =>
  api.post('/quiz-rooms', { title, questions })

export const joinRoom = (code) => api.post('/quiz-rooms/join', { code })

export const getRoom = (code) => api.get(`/quiz-rooms/${code}`)

export const startRoom = (code) => api.post(`/quiz-rooms/${code}/start`)

export const submitRoomAnswers = (code, answers) =>
  api.post(`/quiz-rooms/${code}/submit`, { answers })

export const finishRoom = (code) => api.post(`/quiz-rooms/${code}/finish`)

// ---------- TASKS ----------
export const getTasks = () => api.get('/tasks')

export const createTask = (title, notes, dueDate) =>
  api.post('/tasks', { title, notes, dueDate })

export const updateTask = (id, updates) => api.patch(`/tasks/${id}`, updates)

export const deleteTask = (id) => api.delete(`/tasks/${id}`)

// ---------- DASHBOARD ----------
export const getDashboard = () => api.get('/dashboard')

// ---------- HEALTH ----------
export const checkHealth = () => api.get('/health')

export default api
