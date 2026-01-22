import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { MessageSquare, CheckCircle, Clock, XCircle, Download } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { TableSkeleton } from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import SearchBar from '../components/SearchBar'
import Pagination from '../components/Pagination'
import { exportToCSV, formatDataForExport } from '../utils/export'

const ITEMS_PER_PAGE = 15

export default function Messages() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['messages', search, statusFilter, currentPage],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (statusFilter) params.append('status', statusFilter)
      params.append('page', currentPage)
      params.append('limit', ITEMS_PER_PAGE)
      const response = await api.get(`/messages?${params}`)
      return response.data
    },
  })

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered':
      case 'read':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'sent':
        return <Clock className="w-5 h-5 text-blue-600" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />
    }
  }

  const handleExport = () => {
    if (!data?.data || data.data.length === 0) {
      toast.error('No messages to export')
      return
    }

    const exportData = formatDataForExport(data.data, [
      { key: 'contact', value: (item) => item.contact?.name || 'Unknown' },
      'phoneNumber',
      'message',
      { key: 'type', value: (item) => item.type },
      { key: 'status', value: (item) => item.status },
      { key: 'date', value: (item) => format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm:ss') }
    ])

    exportToCSV(exportData, `messages_${new Date().toISOString().split('T')[0]}.csv`)
    toast.success('Messages exported successfully')
  }

  const messages = data?.data || []
  const pagination = data?.pagination
  const totalMessages = pagination?.total || messages.length
  const totalPages = pagination?.pages || Math.ceil(totalMessages / ITEMS_PER_PAGE)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
          <p className="text-gray-600 mt-1">View all sent messages and their status</p>
        </div>
        <button
          onClick={handleExport}
          className="btn btn-secondary flex items-center space-x-2"
          disabled={!messages.length}
        >
          <Download className="w-5 h-5" />
          <span>Export</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search messages by contact, phone, or message content..."
              onSearch={(value) => {
                setSearch(value)
                setCurrentPage(1)
              }}
            />
          </div>
          <div className="md:w-48">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="input"
            >
              <option value="">All Status</option>
              <option value="sent">Sent</option>
              <option value="delivered">Delivered</option>
              <option value="read">Read</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Messages Table */}
      <div className="card">
        {isLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : messages.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={search || statusFilter ? "No messages found" : "No messages yet"}
            description={
              search || statusFilter
                ? "Try adjusting your search or filter criteria"
                : "Messages will appear here once you start sending broadcasts"
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Contact</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Message</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((message) => (
                    <tr key={message._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {message.contact?.name || 'Unknown'}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{message.phoneNumber}</td>
                      <td className="py-3 px-4 max-w-md">
                        <p className="truncate text-gray-700" title={message.message}>
                          {message.message}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 capitalize font-medium">
                          {message.type}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(message.status)}
                          <span className="capitalize text-sm font-medium text-gray-700">
                            {message.status}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {format(new Date(message.createdAt), 'MMM d, h:mm a')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalItems={totalMessages}
                itemsPerPage={ITEMS_PER_PAGE}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
