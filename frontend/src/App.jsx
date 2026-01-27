import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import InitialDashboard from './pages/InitialDashboard'
import WhatsAppDashboard from './pages/WhatsAppDashboard'
import Contacts from './pages/Contacts'
import Broadcasts from './pages/Broadcasts'
import BroadcastCreate from './pages/BroadcastCreate'
import Messages from './pages/Messages'
import Tickets from './pages/Tickets'
import Tags from './pages/Tags'
import Analytics from './pages/Analytics'
import TeamInbox from './pages/TeamInbox'
import Templates from './pages/Templates'
import Users from './pages/Users'
import Layout from './components/Layout'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }
  
  // Allow login/register pages to handle their own redirects
  // This way login page always shows first, then redirects if user is already authenticated
  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Default route - redirect to login if not authenticated, or to home if authenticated */}
      <Route 
        path="/" 
        element={<Navigate to="/login" replace />}
      />
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />
      <Route 
        path="/register" 
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        } 
      />
      <Route
        path="/home"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<InitialDashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="whatsapp" element={<WhatsAppDashboard />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="broadcasts" element={<Broadcasts />} />
        <Route path="broadcasts/create" element={<BroadcastCreate />} />
        <Route path="messages" element={<Messages />} />
        <Route path="tickets" element={<Tickets />} />
        <Route path="tags" element={<Tags />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="inbox" element={<TeamInbox />} />
        <Route path="templates" element={<Templates />} />
        <Route path="users" element={<Users />} />
      </Route>
      {/* Redirect all other routes to login if not authenticated */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  )
}

export default App
