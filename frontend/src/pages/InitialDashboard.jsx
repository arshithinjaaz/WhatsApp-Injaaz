import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import {
  MessageSquare,
  Send,
  Users,
  BarChart3,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Inbox,
  Ticket,
  Tag,
  FileText
} from 'lucide-react'
import { format } from 'date-fns'

export default function InitialDashboard() {
  const navigate = useNavigate()

  // Fetch quick stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['initial-dashboard-stats'],
    queryFn: async () => {
      const [contactsRes, broadcastsRes, messagesRes, ticketsRes] = await Promise.all([
        api.get('/contacts'),
        api.get('/broadcast/history?limit=1'),
        api.get('/messages?limit=1'),
        api.get('/tickets?limit=1')
      ])
      
      return {
        contacts: contactsRes.data.pagination?.total || contactsRes.data.data?.length || 0,
        broadcasts: broadcastsRes.data.pagination?.total || broadcastsRes.data.data?.length || 0,
        messages: messagesRes.data.pagination?.total || messagesRes.data.data?.length || 0,
        tickets: ticketsRes.data.pagination?.total || ticketsRes.data.data?.length || 0,
      }
    },
  })

  // Fetch recent activity
  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['recent-activity'],
    queryFn: async () => {
      const [broadcastsRes, messagesRes] = await Promise.all([
        api.get('/broadcast/history?limit=5'),
        api.get('/messages?limit=5')
      ])
      
      return {
        recentBroadcasts: broadcastsRes.data.data || [],
        recentMessages: messagesRes.data.data || [],
      }
    },
  })

  const quickActions = [
    {
      title: 'WhatsApp Dashboard',
      description: 'View all conversations and messages',
      icon: MessageSquare,
      color: 'from-primary-600 to-primary-700',
      href: '/home/whatsapp',
      bgColor: 'bg-primary-50',
      iconColor: 'text-primary-600'
    },
    {
      title: 'Create Broadcast',
      description: 'Send messages to multiple contacts',
      icon: Send,
      color: 'from-green-600 to-green-700',
      href: '/home/broadcasts/create',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600'
    },
    {
      title: 'Manage Contacts',
      description: 'Add, edit, and organize contacts',
      icon: Users,
      color: 'from-blue-600 to-blue-700',
      href: '/home/contacts',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600'
    },
    {
      title: 'View Analytics',
      description: 'Track performance and insights',
      icon: BarChart3,
      color: 'from-purple-600 to-purple-700',
      href: '/home/analytics',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600'
    },
  ]

  const navigationCards = [
    {
      title: 'Team Inbox',
      description: 'Collaborative messaging',
      icon: Inbox,
      href: '/home/inbox',
      count: stats?.tickets || 0
    },
    {
      title: 'Tickets',
      description: 'Support tickets',
      icon: Ticket,
      href: '/home/tickets',
      count: stats?.tickets || 0
    },
    {
      title: 'Tags',
      description: 'Contact tags',
      icon: Tag,
      href: '/home/tags',
    },
    {
      title: 'Templates',
      description: 'Message templates',
      icon: FileText,
      href: '/home/templates',
    },
  ]

  if (statsLoading || activityLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Welcome to Injaaz
              </h1>
              <p className="text-lg text-gray-600">
                Your WhatsApp Business Dashboard
              </p>
            </div>
            <button
              onClick={() => navigate('/home/dashboard')}
              className="btn btn-primary flex items-center space-x-2"
            >
              <span>Go to Main Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary-100 rounded-lg">
                <Users className="w-6 h-6 text-primary-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats?.contacts || 0}</h3>
            <p className="text-sm text-gray-600">Total Contacts</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Send className="w-6 h-6 text-green-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats?.broadcasts || 0}</h3>
            <p className="text-sm text-gray-600">Broadcasts</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <MessageSquare className="w-6 h-6 text-blue-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats?.messages || 0}</h3>
            <p className="text-sm text-gray-600">Messages</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Ticket className="w-6 h-6 text-purple-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats?.tickets || 0}</h3>
            <p className="text-sm text-gray-600">Tickets</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <div
                  key={action.href}
                  onClick={() => navigate(action.href)}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all cursor-pointer group"
                >
                  <div className={`${action.bgColor} p-4 rounded-xl mb-4 inline-block`}>
                    <Icon className={`w-8 h-8 ${action.iconColor}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">{action.description}</p>
                  <div className="flex items-center text-primary-600 font-medium text-sm">
                    <span>Get started</span>
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Broadcasts */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Broadcasts</h2>
              <button
                onClick={() => navigate('/home/broadcasts')}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                View All →
              </button>
            </div>
            <div className="space-y-4">
              {recentActivity?.recentBroadcasts?.length > 0 ? (
                recentActivity.recentBroadcasts.slice(0, 5).map((broadcast) => (
                  <div
                    key={broadcast._id}
                    onClick={() => navigate(`/home/broadcasts/${broadcast._id}`)}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{broadcast.name}</h3>
                      <p className="text-sm text-gray-600 line-clamp-1">{broadcast.message}</p>
                    </div>
                    <div className="ml-4 text-right">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                        broadcast.status === 'completed' ? 'bg-green-100 text-green-700' :
                        broadcast.status === 'sending' ? 'bg-yellow-100 text-yellow-700' :
                        broadcast.status === 'failed' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {broadcast.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Send className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No broadcasts yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Messages */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Messages</h2>
              <button
                onClick={() => navigate('/home/messages')}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                View All →
              </button>
            </div>
            <div className="space-y-4">
              {recentActivity?.recentMessages?.length > 0 ? (
                recentActivity.recentMessages.slice(0, 5).map((message) => (
                  <div
                    key={message._id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {message.contact?.name || message.phoneNumber}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-1">{message.message}</p>
                    </div>
                    <div className="ml-4 text-right">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                        message.status === 'delivered' || message.status === 'read' ? 'bg-green-100 text-green-700' :
                        message.status === 'failed' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {message.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No messages yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">More Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {navigationCards.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.href}
                  onClick={() => navigate(card.href)}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-gray-100 rounded-lg group-hover:bg-primary-100 transition-colors">
                      <Icon className="w-6 h-6 text-gray-600 group-hover:text-primary-600 transition-colors" />
                    </div>
                    {card.count !== undefined && (
                      <span className="bg-primary-100 text-primary-700 text-xs font-semibold px-2 py-1 rounded-full">
                        {card.count}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-600">{card.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Getting Started Section */}
        <div className="mt-8 bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-3">Ready to get started?</h2>
              <p className="text-lg text-white/90 mb-6">
                Start sending broadcasts, manage contacts, and engage with your customers.
              </p>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate('/home/broadcasts/create')}
                  className="bg-white text-primary-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors shadow-lg"
                >
                  Create Your First Broadcast
                </button>
                <button
                  onClick={() => navigate('/home/contacts')}
                  className="bg-white/10 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/20 transition-colors border border-white/20"
                >
                  Add Contacts
                </button>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center">
                <CheckCircle className="w-16 h-16 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
