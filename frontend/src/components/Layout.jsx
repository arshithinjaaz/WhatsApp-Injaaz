import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import MetaConnectionStatus from './MetaConnectionStatus'
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Send,
  Ticket,
  Tag,
  BarChart3,
  FileText,
  Inbox,
  Users as UsersIcon,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'

const navigation = [
  { name: 'Home', href: '/home', icon: LayoutDashboard },
  { name: 'Main Dashboard', href: '/home/dashboard', icon: BarChart3 },
  { name: 'WhatsApp Dashboard', href: '/home/whatsapp', icon: MessageSquare },
  { name: 'Team Inbox', href: '/home/inbox', icon: Inbox },
  { name: 'Contacts', href: '/home/contacts', icon: Users },
  { name: 'Broadcasts', href: '/home/broadcasts', icon: Send },
  { name: 'Messages', href: '/home/messages', icon: MessageSquare },
  { name: 'Tickets', href: '/home/tickets', icon: Ticket },
  { name: 'Tags', href: '/home/tags', icon: Tag },
  { name: 'Templates', href: '/home/templates', icon: FileText },
  { name: 'Analytics', href: '/home/analytics', icon: BarChart3 },
]

const adminNavigation = [
  { name: 'User Management', href: '/home/users', icon: UsersIcon },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const isWhatsAppPage = location.pathname === '/home/whatsapp'

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  // Hide sidebar for WhatsApp page
  if (isWhatsAppPage) {
    return <Outlet />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-100 shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100 bg-gradient-to-r from-primary-600 to-primary-700">
            <div className="flex items-center space-x-3">
              <div className="relative w-12 h-12">
                <img
                  src="https://raw.githubusercontent.com/arshithinjaaz/Injaaz-App/Test-Case/static/icons/icon-144x144.png"
                  alt="Injaaz Logo"
                  className="w-full h-full rounded-lg bg-white p-0.5 object-contain shadow-sm"
                  onError={(e) => {
                    // Fallback to icon if image fails to load
                    e.target.style.display = 'none'
                    const fallback = e.target.parentElement.querySelector('.logo-fallback')
                    if (fallback) fallback.style.display = 'flex'
                  }}
                />
                <div className="logo-fallback w-12 h-12 bg-white rounded-lg hidden items-center justify-center absolute inset-0 shadow-sm">
                  <MessageSquare className="w-6 h-6 text-primary-600" />
                </div>
              </div>
              <span className="text-xl font-bold text-white">Injaaz</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white/80 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 shadow-sm border border-primary-100'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon className={`w-5 h-5 mr-3 ${isActive ? 'text-primary-600' : 'text-gray-500'}`} />
                  {item.name}
                </Link>
              )
            })}
            
            {/* Admin Navigation */}
            {user?.role === 'admin' && (
              <>
                <div className="px-4 py-2 mt-4 mb-2">
                  <div className="h-px bg-gray-200"></div>
                </div>
                <div className="px-4 py-1 mb-2">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin</span>
                </div>
                {adminNavigation.map((item) => {
                  const isActive = location.pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-purple-50 text-purple-700 shadow-sm border border-purple-100'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <item.icon className={`w-5 h-5 mr-3 ${isActive ? 'text-purple-600' : 'text-gray-500'}`} />
                      {item.name}
                    </Link>
                  )
                })}
              </>
            )}
          </nav>

          {/* User section */}
          <div className="border-t border-gray-100 p-4 bg-gray-50/50">
            <div className="flex items-center space-x-3 mb-3 p-3 rounded-xl bg-white border border-gray-100">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center shadow-sm">
                <span className="text-white font-semibold text-sm">
                  {user?.username?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{user?.username}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center px-4 py-2.5 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl transition-all duration-200 shadow-sm hover:shadow"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      {!isWhatsAppPage ? (
        <div className="lg:pl-64">
          {/* Top bar */}
          <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
            <div className="flex items-center justify-between h-16 px-6">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex-1 lg:flex-none"></div>
              <div className="flex items-center space-x-4">
                <MetaConnectionStatus />
                <div className="hidden sm:flex items-center space-x-2 text-sm">
                  <span className="text-gray-500">Welcome back,</span>
                  <span className="font-semibold text-gray-900">{user?.username}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </header>

          {/* Page content */}
          <main className="p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      ) : (
        <div className="w-full h-screen">
          <Outlet />
        </div>
      )}
    </div>
  )
}
