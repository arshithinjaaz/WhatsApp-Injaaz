import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import {
  Users,
  Send,
  MessageSquare,
  Ticket,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  BarChart3,
  Target,
  Zap,
  Eye,
  AlertCircle
} from 'lucide-react'
import { format } from 'date-fns'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const StatCard = ({ title, value, icon: Icon, change, color = 'primary', gradient }) => {
  const colorClasses = {
    primary: 'bg-gradient-to-br from-primary-600 to-primary-700 text-white',
    green: 'bg-gradient-to-br from-green-500 to-green-600 text-white',
    blue: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white',
    purple: 'bg-gradient-to-br from-purple-500 to-purple-600 text-white',
    orange: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white',
    sandal: 'bg-gradient-to-br from-sandal-500 to-sandal-600 text-white',
  }

  return (
    <div className="stat-card group hover:shadow-medium transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1.5">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
          {change && (
            <div className="flex items-center space-x-1">
              <span className={`text-xs font-medium ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {change > 0 ? '↑' : '↓'} {Math.abs(change)}%
              </span>
              <span className="text-xs text-gray-500">vs last month</span>
            </div>
          )}
        </div>
        <div className={`p-4 rounded-xl shadow-sm ${colorClasses[color] || colorClasses.primary}`}>
          <Icon className="w-7 h-7" />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [contacts, broadcasts, messages, tickets, analytics] = await Promise.all([
        api.get('/contacts?limit=1'),
        api.get('/broadcast/history?limit=1'),
        api.get('/messages?limit=1'),
        api.get('/tickets?limit=1'),
        api.get('/analytics/overview'),
      ])

      return {
        contacts: contacts.data.pagination?.total || 0,
        broadcasts: broadcasts.data.pagination?.total || 0,
        messages: messages.data.pagination?.total || 0,
        tickets: tickets.data.pagination?.total || 0,
        analytics: analytics.data,
      }
    },
  })

  const { data: broadcastData } = useQuery({
    queryKey: ['all-broadcasts'],
    queryFn: async () => {
      const response = await api.get('/broadcast/history')
      return response.data.data || []
    },
  })

  const { data: recentBroadcasts } = useQuery({
    queryKey: ['recent-broadcasts'],
    queryFn: async () => {
      const response = await api.get('/broadcast/history?limit=5')
      return response.data.data
    },
  })

  // Calculate broadcast statistics
  const broadcastStats = broadcastData ? {
    total: broadcastData.length,
    completed: broadcastData.filter(b => b.status === 'completed').length,
    sending: broadcastData.filter(b => b.status === 'sending').length,
    failed: broadcastData.filter(b => b.status === 'failed').length,
    draft: broadcastData.filter(b => b.status === 'draft').length,
    totalRecipients: broadcastData.reduce((sum, b) => sum + (b.totalRecipients || 0), 0),
    totalSent: broadcastData.reduce((sum, b) => sum + (b.sentCount || 0), 0),
    totalDelivered: broadcastData.reduce((sum, b) => sum + (b.deliveredCount || 0), 0),
    totalFailed: broadcastData.reduce((sum, b) => sum + (b.failedCount || 0), 0),
    deliveryRate: (() => {
      const totalSent = broadcastData.reduce((sum, b) => sum + (b.sentCount || 0), 0)
      const totalDelivered = broadcastData.reduce((sum, b) => sum + (b.deliveredCount || 0), 0)
      return totalSent > 0 ? ((totalDelivered / totalSent) * 100).toFixed(1) : '0.0'
    })()
  } : null

  // Chart data for broadcast status
  const statusChartData = broadcastStats ? [
    { name: 'Completed', value: broadcastStats.completed, color: '#10b981' },
    { name: 'Sending', value: broadcastStats.sending, color: '#f59e0b' },
    { name: 'Failed', value: broadcastStats.failed, color: '#ef4444' },
    { name: 'Draft', value: broadcastStats.draft, color: '#6b7280' }
  ] : []

  // Performance chart data
  const performanceData = broadcastData ? broadcastData.slice(0, 7).map(b => ({
    name: b.name.length > 15 ? b.name.substring(0, 15) + '...' : b.name,
    sent: b.sentCount || 0,
    delivered: b.deliveredCount || 0,
    failed: b.failedCount || 0
  })) : []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            WhatsApp Broadcast Dashboard
          </h1>
          <p className="text-gray-600 text-sm lg:text-base">
            Complete overview of your messaging campaigns and performance
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/home/whatsapp')}
            className="btn btn-secondary"
          >
            <MessageSquare className="w-5 h-5" />
            <span>WhatsApp Dashboard</span>
          </button>
          <button
            onClick={() => navigate('/home/broadcasts/create')}
            className="btn btn-primary shadow-md hover:shadow-lg"
          >
            <Send className="w-5 h-5" />
            <span>New Broadcast</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard
          title="Total Contacts"
          value={stats?.contacts || 0}
          icon={Users}
          change={12}
          color="primary"
        />
        <StatCard
          title="Broadcasts"
          value={stats?.broadcasts || 0}
          icon={Send}
          change={8}
          color="blue"
        />
        <StatCard
          title="Messages Sent"
          value={stats?.messages || 0}
          icon={MessageSquare}
          change={15}
          color="green"
        />
        <StatCard
          title="Active Tickets"
          value={stats?.tickets || 0}
          icon={Ticket}
          change={-5}
          color="orange"
        />
      </div>

      {/* Broadcast Statistics */}
      {broadcastStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1.5">Total Broadcasts</p>
                <p className="text-3xl font-bold text-gray-900 mb-2">{broadcastStats.total}</p>
                <p className="text-xs text-gray-500">All campaigns</p>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 text-white shadow-sm">
                <Send className="w-7 h-7" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1.5">Total Recipients</p>
                <p className="text-3xl font-bold text-gray-900 mb-2">{broadcastStats.totalRecipients}</p>
                <p className="text-xs text-gray-500">Across all campaigns</p>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-br from-sandal-500 to-sandal-600 text-white shadow-sm">
                <Target className="w-7 h-7" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1.5">Messages Delivered</p>
                <p className="text-3xl font-bold text-green-600 mb-2">{broadcastStats.totalDelivered}</p>
                <p className="text-xs text-gray-500">
                  {broadcastStats.deliveryRate}% delivery rate
                </p>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-br from-green-500 to-green-600 text-white shadow-sm">
                <CheckCircle className="w-7 h-7" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1.5">Failed Messages</p>
                <p className="text-3xl font-bold text-red-600 mb-2">{broadcastStats.totalFailed}</p>
                <p className="text-xs text-gray-500">Requires attention</p>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-br from-red-500 to-red-600 text-white shadow-sm">
                <XCircle className="w-7 h-7" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Broadcast Status Overview */}
      {broadcastStats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Broadcast Status</h2>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-3.5 bg-green-50/80 border border-green-100 rounded-xl hover:bg-green-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 bg-green-100 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Completed</span>
                </div>
                <span className="font-bold text-gray-900">{broadcastStats.completed}</span>
              </div>
              <div className="flex items-center justify-between p-3.5 bg-yellow-50/80 border border-yellow-100 rounded-xl hover:bg-yellow-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 bg-yellow-100 rounded-lg">
                    <Clock className="w-4 h-4 text-yellow-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Sending</span>
                </div>
                <span className="font-bold text-gray-900">{broadcastStats.sending}</span>
              </div>
              <div className="flex items-center justify-between p-3.5 bg-red-50/80 border border-red-100 rounded-xl hover:bg-red-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 bg-red-100 rounded-lg">
                    <XCircle className="w-4 h-4 text-red-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Failed</span>
                </div>
                <span className="font-bold text-gray-900">{broadcastStats.failed}</span>
              </div>
              <div className="flex items-center justify-between p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 bg-gray-100 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-gray-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Draft</span>
                </div>
                <span className="font-bold text-gray-900">{broadcastStats.draft}</span>
              </div>
            </div>
          </div>

          <div className="card lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Status Distribution</h2>
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                No broadcast data available
              </div>
            )}
          </div>
        </div>
      )}

      {/* Performance Chart */}
      {performanceData.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Campaign Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="delivered" fill="#10b981" name="Delivered" />
              <Bar dataKey="sent" fill="#3b82f6" name="Sent" />
              <Bar dataKey="failed" fill="#ef4444" name="Failed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Broadcasts with Details */}
      <div className="card">
        <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Recent Broadcasts</h2>
          <button
            onClick={() => navigate('/home/broadcasts')}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
          >
            View All →
          </button>
        </div>
        <div className="space-y-4">
          {recentBroadcasts && recentBroadcasts.length > 0 ? (
            recentBroadcasts.map((broadcast) => {
              const deliveryRate = broadcast.totalRecipients > 0
                ? ((broadcast.deliveredCount || 0) / broadcast.totalRecipients * 100).toFixed(1)
                : 0
              
              return (
                <div
                  key={broadcast._id}
                  className="card-hover p-5 border border-gray-200"
                  onClick={() => navigate(`/broadcasts/${broadcast._id}`)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{broadcast.name}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{broadcast.message}</p>
                    </div>
                    <span
                      className={`badge ${
                        broadcast.status === 'completed'
                          ? 'badge-success'
                          : broadcast.status === 'sending'
                          ? 'badge-warning'
                          : broadcast.status === 'failed'
                          ? 'badge-error'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}
                    >
                      {broadcast.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div>
                      <p className="text-xs text-gray-500">Recipients</p>
                      <p className="text-sm font-semibold text-gray-900">{broadcast.totalRecipients}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Sent</p>
                      <p className="text-sm font-semibold text-blue-600">{broadcast.sentCount || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Delivered</p>
                      <p className="text-sm font-semibold text-green-600">{broadcast.deliveredCount || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Delivery Rate</p>
                      <p className="text-sm font-semibold text-gray-900">{deliveryRate}%</p>
                    </div>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {format(new Date(broadcast.createdAt), 'MMM d, yyyy h:mm a')}
                    </span>
                    {broadcast.tags && broadcast.tags.length > 0 && (
                      <div className="flex space-x-1">
                        {broadcast.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag._id}
                            className="px-2 py-0.5 text-xs rounded-full"
                            style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Send className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>No broadcasts yet</p>
              <button
                onClick={() => navigate('/home/broadcasts/create')}
                className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
              >
                Create your first broadcast →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Message Statistics */}
      {stats?.analytics && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Overall Message Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-5 bg-gradient-to-br from-green-50 to-green-50/50 border border-green-100 rounded-xl">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 rounded-xl">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Delivered</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.analytics.delivered || 0}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between p-5 bg-gradient-to-br from-yellow-50 to-yellow-50/50 border border-yellow-100 rounded-xl">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-yellow-100 rounded-xl">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.analytics.pending || 0}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between p-5 bg-gradient-to-br from-red-50 to-red-50/50 border border-red-100 rounded-xl">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-red-100 rounded-xl">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Failed</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.analytics.failed || 0}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
