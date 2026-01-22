import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { Ticket, Circle, Download, Search } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { TableSkeleton } from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import SearchBar from '../components/SearchBar'
import Pagination from '../components/Pagination'
import { exportToCSV, formatDataForExport } from '../utils/export'

const ITEMS_PER_PAGE = 15

export default function Tickets() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['tickets', search, statusFilter, priorityFilter, currentPage],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (statusFilter) params.append('status', statusFilter)
      if (priorityFilter) params.append('priority', priorityFilter)
      params.append('page', currentPage)
      params.append('limit', ITEMS_PER_PAGE)
      const response = await api.get(`/tickets?${params}`)
      return response.data
    },
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-700'
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-700'
      case 'resolved':
        return 'bg-green-100 text-green-700'
      case 'closed':
        return 'bg-gray-100 text-gray-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-700'
      case 'high':
        return 'bg-orange-100 text-orange-700'
      case 'medium':
        return 'bg-yellow-100 text-yellow-700'
      case 'low':
        return 'bg-green-100 text-green-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const handleExport = () => {
    if (!data?.data || data.data.length === 0) {
      toast.error('No tickets to export')
      return
    }

    const exportData = formatDataForExport(data.data, [
      'ticketNumber',
      { key: 'contact', value: (item) => item.contact?.name || item.phoneNumber || 'Unknown' },
      'subject',
      'description',
      { key: 'status', value: (item) => item.status },
      { key: 'priority', value: (item) => item.priority },
      { key: 'date', value: (item) => format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm:ss') }
    ])

    exportToCSV(exportData, `tickets_${new Date().toISOString().split('T')[0]}.csv`)
    toast.success('Tickets exported successfully')
  }

  const tickets = data?.data || []
  const pagination = data?.pagination
  const totalTickets = pagination?.total || tickets.length
  const totalPages = pagination?.pages || Math.ceil(totalTickets / ITEMS_PER_PAGE)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tickets</h1>
          <p className="text-gray-600 mt-1">Manage customer support tickets</p>
        </div>
        <button
          onClick={handleExport}
          className="btn btn-secondary flex items-center space-x-2"
          disabled={!tickets.length}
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
              placeholder="Search tickets by number, subject, or contact..."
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
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div className="md:w-48">
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="input"
            >
              <option value="">All Priority</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="card">
        {isLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : tickets.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title={search || statusFilter || priorityFilter ? "No tickets found" : "No tickets yet"}
            description={
              search || statusFilter || priorityFilter
                ? "Try adjusting your search or filter criteria"
                : "Tickets will appear here when customers create support requests"
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Ticket #</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Contact</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Subject</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Priority</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 font-medium text-primary-600">
                        {ticket.ticketNumber}
                      </td>
                      <td className="py-3 px-4 text-gray-900">
                        {ticket.contact?.name || ticket.phoneNumber || 'Unknown'}
                      </td>
                      <td className="py-3 px-4 text-gray-700">{ticket.subject}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusColor(ticket.status)}`}>
                          {ticket.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {format(new Date(ticket.createdAt), 'MMM d, yyyy')}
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
                totalItems={totalTickets}
                itemsPerPage={ITEMS_PER_PAGE}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
