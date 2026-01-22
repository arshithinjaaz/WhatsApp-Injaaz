import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { Plus, Send, Clock, CheckCircle, XCircle, Download, Search } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { CardSkeleton } from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import SearchBar from '../components/SearchBar'
import { exportToCSV, formatDataForExport } from '../utils/export'

export default function Broadcasts() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['broadcasts', search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (statusFilter) params.append('status', statusFilter)
      const response = await api.get(`/broadcast/history?${params}`)
      return response.data
    },
  })

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'sending':
        return <Clock className="w-5 h-5 text-yellow-600" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />
      default:
        return <Clock className="w-5 h-5 text-gray-600" />
    }
  }

  const handleExport = () => {
    if (!data?.data || data.data.length === 0) {
      toast.error('No broadcasts to export')
      return
    }

    const exportData = formatDataForExport(data.data, [
      'name',
      'message',
      { key: 'status', value: (item) => item.status },
      { key: 'recipients', value: (item) => item.totalRecipients || 0 },
      { key: 'sent', value: (item) => item.sentCount || 0 },
      { key: 'delivered', value: (item) => item.deliveredCount || 0 },
      { key: 'failed', value: (item) => item.failedCount || 0 },
      { key: 'date', value: (item) => format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm:ss') }
    ])

    exportToCSV(exportData, `broadcasts_${new Date().toISOString().split('T')[0]}.csv`)
    toast.success('Broadcasts exported successfully')
  }

  const broadcasts = data?.data || []
  const filteredBroadcasts = broadcasts.filter(broadcast => {
    if (statusFilter && broadcast.status !== statusFilter) return false
    if (search) {
      const searchLower = search.toLowerCase()
      return (
        broadcast.name?.toLowerCase().includes(searchLower) ||
        broadcast.message?.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Broadcasts</h1>
          <p className="text-gray-600 mt-1">Manage your message campaigns</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExport}
            className="btn btn-secondary flex items-center space-x-2"
            disabled={!broadcasts.length}
          >
            <Download className="w-5 h-5" />
            <span>Export</span>
          </button>
          <button
            onClick={() => navigate('/home/broadcasts/create')}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Broadcast</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search broadcasts by name or message..."
              onSearch={setSearch}
            />
          </div>
          <div className="md:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input"
            >
              <option value="">All Status</option>
              <option value="completed">Completed</option>
              <option value="sending">Sending</option>
              <option value="failed">Failed</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      {/* Broadcasts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : filteredBroadcasts.length === 0 ? (
          <div className="col-span-full">
            <EmptyState
              icon={Send}
              title={search || statusFilter ? "No broadcasts found" : "No broadcasts yet"}
              description={
                search || statusFilter
                  ? "Try adjusting your search or filter criteria"
                  : "Create your first broadcast campaign to get started"
              }
              action={() => navigate('/broadcasts/create')}
              actionLabel="Create Broadcast"
            />
          </div>
        ) : (
          filteredBroadcasts.map((broadcast) => (
            <div
              key={broadcast._id}
              className="card-hover"
              onClick={() => navigate(`/home/broadcasts/${broadcast._id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex-1">{broadcast.name}</h3>
                <div className="ml-2">
                  {getStatusIcon(broadcast.status)}
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{broadcast.message}</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Recipients:</span>
                  <span className="font-medium text-gray-900">{broadcast.totalRecipients || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sent:</span>
                  <span className="font-medium text-green-600">{broadcast.sentCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Delivered:</span>
                  <span className="font-medium text-blue-600">{broadcast.deliveredCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Failed:</span>
                  <span className="font-medium text-red-600">{broadcast.failedCount || 0}</span>
                </div>
                <div className="pt-2 border-t border-gray-200">
                  <span className="text-gray-500 text-xs">
                    {format(new Date(broadcast.createdAt), 'MMM d, yyyy h:mm a')}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
