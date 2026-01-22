import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { MessageSquare, Send, Search } from 'lucide-react'
import { format } from 'date-fns'

export default function TeamInbox() {
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [message, setMessage] = useState('')

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['tickets', 'open'],
    queryFn: async () => {
      const response = await api.get('/tickets?status=open')
      return response.data.data
    },
  })

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedTicket) return
    // Implement send message logic
    setMessage('')
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] space-x-6">
      {/* Tickets List */}
      <div className="w-1/3 card overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Open Tickets</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            tickets?.map((ticket) => (
              <div
                key={ticket._id}
                onClick={() => setSelectedTicket(ticket)}
                className={`p-4 rounded-lg cursor-pointer transition-colors ${
                  selectedTicket?._id === ticket._id
                    ? 'bg-primary-50 border-2 border-primary-200'
                    : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="font-medium text-primary-600">{ticket.ticketNumber}</span>
                  <span className="text-xs text-gray-500">
                    {format(new Date(ticket.createdAt), 'MMM d')}
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-900 mb-1">{ticket.subject}</p>
                <p className="text-xs text-gray-600 line-clamp-2">{ticket.description}</p>
                <div className="mt-2 flex items-center space-x-2">
                  <span className="text-xs text-gray-500">{ticket.contact?.name}</span>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700">
                    {ticket.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat View */}
      <div className="flex-1 card flex flex-col">
        {selectedTicket ? (
          <>
            <div className="border-b border-gray-200 pb-4 mb-4">
              <h2 className="text-lg font-semibold text-gray-900">{selectedTicket.subject}</h2>
              <p className="text-sm text-gray-600 mt-1">
                {selectedTicket.contact?.name} • {selectedTicket.ticketNumber}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {selectedTicket.messages?.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.type === 'outgoing' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-md p-3 rounded-lg ${
                      msg.type === 'outgoing'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{msg.message}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {format(new Date(msg.timestamp), 'h:mm a')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex space-x-2 border-t border-gray-200 pt-4">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 input"
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button
                onClick={handleSendMessage}
                className="btn btn-primary flex items-center space-x-2"
              >
                <Send className="w-5 h-5" />
                <span>Send</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>Select a ticket to view conversation</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
