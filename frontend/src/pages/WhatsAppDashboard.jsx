import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { api, contactApi, templateApi, broadcastApi } from '../services/api'
import toast from 'react-hot-toast'
import {
  Search,
  MoreVertical,
  Paperclip,
  Smile,
  Send,
  Check,
  CheckCheck,
  Phone,
  Video,
  ArrowLeft,
  Menu,
  AlertTriangle,
  FileText,
  X,
  Mail
} from 'lucide-react'
import { format, isToday, isYesterday } from 'date-fns'

// WhatsApp green colors
const WHATSAPP_GREEN = '#075e54'
const WHATSAPP_LIGHT_GREEN = '#128c7e'
const WHATSAPP_DARK_GREEN = '#054d44'

export default function WhatsAppDashboard() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [selectedChat, setSelectedChat] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSidebar, setShowSidebar] = useState(true)
  const [showContactDetails, setShowContactDetails] = useState(false)

  // Get contact ID from URL query parameter
  const contactIdFromUrl = searchParams.get('contact')

  // Fetch all contacts
  const { data: contactsData } = useQuery({
    queryKey: ['whatsapp-contacts'],
    queryFn: async () => {
      const response = await api.get('/contacts')
      return response.data.data || []
    },
  })

  // Fetch all messages grouped by contact
  const { data: messagesData, isLoading } = useQuery({
    queryKey: ['whatsapp-messages'],
    queryFn: async () => {
      const response = await api.get('/messages')
      return response.data.data || []
    },
    refetchInterval: 10000, // Refetch every 10 seconds for status updates (webhook handles real-time)
    staleTime: 5000, // Consider data fresh for 5 seconds
  })

  // Auto-select contact from URL parameter
  useEffect(() => {
    if (contactIdFromUrl && !selectedChat) {
      setSelectedChat(contactIdFromUrl)
    }
  }, [contactIdFromUrl, selectedChat])

  // Create conversations from contacts and messages
  const conversations = (() => {
    const conversationsMap = new Map()
    
    // First, add all contacts (even without messages)
    if (contactsData) {
      contactsData.forEach(contact => {
        conversationsMap.set(contact._id, {
          contact: contact,
          phoneNumber: contact.phoneNumber,
          messages: [],
          lastMessage: null,
          unreadCount: 0,
          hasMessages: false
        })
      })
    }
    
    // Then, add messages and update conversations
    if (messagesData) {
      messagesData.forEach(msg => {
        const contactId = msg.contact?._id || msg.phoneNumber
        let conversation = conversationsMap.get(contactId)
        
        if (!conversation) {
          // Create conversation for contact not in contacts list
          conversation = {
            contact: msg.contact || { name: msg.phoneNumber, phoneNumber: msg.phoneNumber },
            phoneNumber: msg.phoneNumber,
            messages: [],
            lastMessage: null,
            unreadCount: 0,
            hasMessages: true
          }
          conversationsMap.set(contactId, conversation)
        }
        
        conversation.messages.push(msg)
        conversation.hasMessages = true
        
        if (!conversation.lastMessage || new Date(msg.createdAt) > new Date(conversation.lastMessage.createdAt)) {
          conversation.lastMessage = msg
        }
        
        if ((msg.type === 'chatbot' || msg.type === 'manual') && msg.status !== 'read') {
          conversation.unreadCount++
        }
      })
    }
    
    // Convert to array and sort
    const conversationsArray = Array.from(conversationsMap.values())
      .map(conv => ({
        ...conv,
        messages: conv.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      }))
      .sort((a, b) => {
        // Sort by: has messages first, then by last message time
        if (a.hasMessages && !b.hasMessages) return -1
        if (!a.hasMessages && b.hasMessages) return 1
        if (a.lastMessage && b.lastMessage) {
          return new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
        }
        if (a.lastMessage) return -1
        if (b.lastMessage) return 1
        // Sort by contact name if no messages
        const nameA = a.contact?.name || a.phoneNumber || ''
        const nameB = b.contact?.name || b.phoneNumber || ''
        return nameA.localeCompare(nameB)
      })
    
    return conversationsArray
  })()

  // Filter conversations by search
  const filteredConversations = conversations.filter(conv => {
    const name = conv.contact?.name || conv.phoneNumber
    const phone = conv.phoneNumber
    const query = searchQuery.toLowerCase()
    return name.toLowerCase().includes(query) || phone.includes(query)
  })

  // Get selected conversation
  const selectedConversation = selectedChat
    ? conversations.find(c => {
        const contactId = c.contact?._id?.toString() || c.contact?._id
        const phone = c.phoneNumber
        return contactId === selectedChat || phone === selectedChat
      })
    : null

  // Get messages for selected chat
  const selectedChatMessages = selectedConversation?.messages || []

  const formatTime = (date) => {
    if (isToday(date)) {
      return format(date, 'h:mm a')
    } else if (isYesterday(date)) {
      return 'Yesterday'
    } else {
      return format(date, 'MMM d')
    }
  }

  const getReadReceipt = (status) => {
    if (status === 'read') {
      return (
        <CheckCheck 
          className="w-4 h-4 text-blue-500" 
          title="Read"
        />
      )
    } else if (status === 'delivered') {
      return (
        <CheckCheck 
          className="w-4 h-4 text-gray-500" 
          title="Delivered"
        />
      )
    } else if (status === 'sent') {
      return (
        <Check 
          className="w-4 h-4 text-gray-500" 
          title="Sent (waiting for delivery)"
        />
      )
    } else if (status === 'pending') {
      return (
        <Check 
          className="w-4 h-4 text-gray-400" 
          title="Pending"
        />
      )
    } else if (status === 'failed') {
      return (
        <X 
          className="w-4 h-4 text-red-500" 
          title="Failed"
        />
      )
    }
    return null
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#075e54]"></div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100" style={{ fontFamily: 'Segoe UI, Helvetica Neue, Helvetica, Lucida Grande, Arial, Ubuntu, Cantarell, Fira Sans, sans-serif' }}>
      {/* Header */}
      <div className="bg-[#075e54] text-white px-4 py-3 flex items-center justify-between shadow-md z-10">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="lg:hidden p-2 hover:bg-[#054d44] rounded-full"
          >
            <Menu className="w-5 h-5" />
          </button>
          <img
            src="https://raw.githubusercontent.com/arshithinjaaz/Injaaz-App/Test-Case/static/icons/icon-144x144.png"
            alt="Injaaz"
            className="w-14 h-14 rounded-full bg-white p-1 shadow-sm"
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
          <span className="text-lg font-semibold">Injaaz</span>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 hover:bg-[#054d44] rounded-full">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-[#054d44] rounded-full">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Conversations List */}
        {/* Sidebar - hide on mobile when chat is selected */}
        <div className={`${selectedChat ? 'hidden' : 'flex'} lg:flex flex-col w-full lg:w-1/3 border-r border-gray-300 bg-white`}>
          {/* Search Bar */}
          <div className="p-3 bg-gray-50 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search or start new chat"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#075e54]"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
                <div className="text-center">
                  <p className="text-lg mb-2">No contacts found</p>
                  <p className="text-sm">
                    {searchQuery 
                      ? `No contacts match "${searchQuery}"` 
                      : 'No contacts available. Add contacts from the Contacts page.'}
                  </p>
                </div>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                const contactId = conversation.contact?._id?.toString() || conversation.contact?._id
                const conversationKey = contactId || conversation.phoneNumber
                const isSelected = selectedChat === contactId || selectedChat === conversation.phoneNumber
                const lastMsg = conversation.lastMessage
                const displayName = conversation.contact?.name || conversation.phoneNumber
                
                return (
                  <div
                    key={conversationKey}
                    onClick={() => setSelectedChat(contactId || conversation.phoneNumber)}
                    className={`flex items-center px-4 py-3 cursor-pointer hover:bg-gray-100 border-b border-gray-100 ${
                      isSelected ? 'bg-gray-100' : 'bg-white'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-[#075e54] flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 ml-3 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">{displayName}</h3>
                        {lastMsg && (
                          <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                            {formatTime(new Date(lastMsg.createdAt))}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-600 truncate">
                          {lastMsg ? lastMsg.message : conversation.hasMessages ? 'No messages' : 'Tap to start chatting'}
                        </p>
                        {conversation.unreadCount > 0 && (
                          <span className="ml-2 bg-[#075e54] text-white text-xs font-semibold rounded-full px-2 py-0.5 flex-shrink-0 min-w-[20px] text-center">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        {/* Chat area - show on mobile when chat is selected, always show on desktop */}
        <div className={`${selectedChat ? 'flex' : 'hidden'} lg:flex flex-col flex-1 ${!selectedChat ? 'items-center justify-center bg-gray-100' : ''}`}>
          {!selectedChat ? (
            <div className="text-center text-gray-500">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-200 flex items-center justify-center">
                <Send className="w-12 h-12 text-gray-400" />
              </div>
              <p className="text-xl font-light">Select a conversation to start messaging</p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="bg-[#075e54] text-white px-4 py-3 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <button
                    onClick={() => setSelectedChat(null)}
                    className="lg:hidden p-2 hover:bg-[#054d44] rounded-full flex-shrink-0"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {selectedConversation?.contact?.name?.charAt(0) || selectedConversation?.phoneNumber?.charAt(0) || 'U'}
                  </div>
                  <button
                    onClick={() => setShowContactDetails(true)}
                    className="flex-1 min-w-0 text-left hover:bg-[#054d44] rounded-lg px-2 py-1 transition-colors"
                  >
                    <h3 className="font-semibold truncate">
                      {selectedConversation?.contact?.name || selectedConversation?.phoneNumber || 'Unknown'}
                    </h3>
                    <p className="text-xs text-white/80 truncate">Click here for contact info</p>
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 hover:bg-[#054d44] rounded-full">
                    <Video className="w-5 h-5" />
                  </button>
                  <button className="p-2 hover:bg-[#054d44] rounded-full">
                    <Phone className="w-5 h-5" />
                  </button>
                  <button className="p-2 hover:bg-[#054d44] rounded-full">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto bg-[#efeae2] p-4" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='grid' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M 100 0 L 0 0 0 100' fill='none' stroke='%23e5ddd5' stroke-width='1'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100' height='100' fill='url(%23grid)'/%3E%3C/svg%3E")`,
                backgroundSize: '50px 50px'
              }}>
                <div className="space-y-2">
                  {selectedChatMessages.map((message, index) => {
                    // Outbound messages: broadcast, manual (sent by you), or chatbot (sent by system)
                    // Inbound messages: type === 'inbound' or direction === 'inbound'
                    const isInbound = message.type === 'inbound' || message.direction === 'inbound'
                    const isOutbound = !isInbound
                    const prevMessage = index > 0 ? selectedChatMessages[index - 1] : null
                    const showDate = !prevMessage || 
                      new Date(message.createdAt).toDateString() !== new Date(prevMessage.createdAt).toDateString()
                    
                    return (
                      <div key={message._id}>
                        {showDate && (
                          <div className="text-center my-4">
                            <span className="bg-white/80 px-3 py-1 rounded-full text-xs text-gray-600">
                              {format(new Date(message.createdAt), 'MMMM d, yyyy')}
                            </span>
                          </div>
                        )}
                        <div className={`flex ${isOutbound ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[65%] rounded-lg px-3 py-2 shadow-sm ${
                              isOutbound
                                ? 'bg-[#dcf8c6] rounded-tr-none'
                                : 'bg-white rounded-tl-none'
                            }`}
                          >
                            <p className="text-sm text-gray-900 whitespace-pre-wrap break-words">
                              {message.message}
                            </p>
                            <div className="flex items-center justify-end space-x-1 mt-1">
                              <span className="text-xs text-gray-500">
                                {format(new Date(message.createdAt), 'h:mm a')}
                              </span>
                              {isOutbound && getReadReceipt(message.status)}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                  {selectedChatMessages.length === 0 && (
                    <div className="text-center text-gray-500 py-8">
                      <p>No messages in this conversation</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Message Input */}
              <MessageInputComponent 
                contactId={selectedConversation?.contact?._id}
                phoneNumber={selectedConversation?.phoneNumber || selectedConversation?.contact?.phoneNumber}
                contactName={selectedConversation?.contact?.name}
              />
            </>
          )}
        </div>
      </div>

      {/* Contact Details Modal */}
      {showContactDetails && selectedConversation?.contact && (
        <ContactDetailsModal
          contact={selectedConversation.contact}
          onClose={() => setShowContactDetails(false)}
        />
      )}
    </div>
  )
}

// Contact Details Modal Component
function ContactDetailsModal({ contact, onClose }) {
  const navigate = useNavigate()
  const { data: contactDetails } = useQuery({
    queryKey: ['contact', contact._id],
    queryFn: () => contactApi.getById(contact._id).then(res => res.data),
    enabled: !!contact._id,
  })

  const fullContact = contactDetails?.data || contact

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Contact Info</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Profile Section */}
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-3xl font-bold mb-4">
              {fullContact.name?.charAt(0) || 'U'}
            </div>
            <h3 className="text-xl font-semibold text-gray-900">{fullContact.name}</h3>
            {fullContact.phoneNumber && (
              <p className="text-gray-600 mt-1">{fullContact.phoneNumber}</p>
            )}
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            {fullContact.email && (
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-900">{fullContact.email}</p>
                </div>
              </div>
            )}

            {fullContact.phoneNumber && (
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Phone Number</p>
                  <p className="text-sm font-medium text-gray-900">{fullContact.phoneNumber}</p>
                </div>
              </div>
            )}

            {/* Tags */}
            {fullContact.tags && fullContact.tags.length > 0 && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {fullContact.tags.map((tag) => (
                    <span
                      key={tag._id}
                      className="px-3 py-1 text-xs rounded-full font-medium"
                      style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Status */}
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 mb-2">Status</p>
              <div className="flex items-center space-x-2">
                <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                  fullContact.isActive
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {fullContact.isActive ? 'Active' : 'Inactive'}
                </span>
                {fullContact.optedOut && (
                  <span className="px-3 py-1 text-xs rounded-full font-medium bg-red-100 text-red-700">
                    Opted Out
                  </span>
                )}
              </div>
            </div>

            {/* Message Stats */}
            {(fullContact.totalMessagesSent > 0 || fullContact.totalMessagesReceived > 0) && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-2">Message Statistics</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{fullContact.totalMessagesSent || 0}</p>
                    <p className="text-xs text-gray-500">Sent</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{fullContact.totalMessagesReceived || 0}</p>
                    <p className="text-xs text-gray-500">Received</p>
                  </div>
                </div>
              </div>
            )}

            {/* Last Message */}
            {fullContact.lastMessageAt && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">Last Message</p>
                <p className="text-sm text-gray-900">
                  {new Date(fullContact.lastMessageAt).toLocaleString()}
                </p>
                {fullContact.lastMessageType && (
                  <p className="text-xs text-gray-500 mt-1">
                    Type: {fullContact.lastMessageType === 'inbound' ? 'Received' : 'Sent'}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t">
            <button
              onClick={() => {
                navigate(`/home/contacts`)
                onClose()
              }}
              className="btn btn-secondary flex-1"
            >
              View in Contacts
            </button>
            <button
              onClick={onClose}
              className="btn btn-primary flex-1"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Message Input Component
function MessageInputComponent({ contactId, phoneNumber, contactName }) {
  const [message, setMessage] = useState('')
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const queryClient = useQueryClient()

  const { data: sendStatusData } = useQuery({
    queryKey: ['send-status', contactId],
    queryFn: () => contactApi.getSendStatus(contactId).then(res => res.data),
    enabled: !!contactId,
  })
  const sendStatus = sendStatusData?.data
  const canSendNormalMessage = sendStatus?.canSendNormalMessage !== false

  const sendMessageMutation = useMutation({
    mutationFn: async (text) => {
      if (!phoneNumber) {
        throw new Error('Phone number is required')
      }
      
      // Send message via API
      const response = await api.post('/messages/send', {
        phoneNumber: phoneNumber,
        message: text,
        contactId: contactId,
        type: 'manual'
      })
      return response.data
    },
    // Optimistic update - show message immediately
    onMutate: async (text) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries(['whatsapp-messages'])
      
      // Snapshot the previous value
      const previousMessages = queryClient.getQueryData(['whatsapp-messages'])
      
      // Optimistically add the new message
      const optimisticMessage = {
        _id: `temp-${Date.now()}`,
        contact: { _id: contactId, name: contactName },
        phoneNumber: phoneNumber,
        message: text,
        type: 'manual',
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      
      queryClient.setQueryData(['whatsapp-messages'], (old) => {
        return old ? [optimisticMessage, ...old] : [optimisticMessage]
      })
      
      // Clear input immediately
      setMessage('')
      
      // Return context for rollback
      return { previousMessages }
    },
    onSuccess: (data) => {
      // Refetch to get the real message with correct ID and status
      queryClient.invalidateQueries(['whatsapp-messages'])
      queryClient.invalidateQueries(['whatsapp-contacts'])
      queryClient.invalidateQueries(['send-status', contactId])
      toast.success('Message sent successfully')
    },
    onError: (error, text, context) => {
      // Rollback to previous messages on error
      if (context?.previousMessages) {
        queryClient.setQueryData(['whatsapp-messages'], context.previousMessages)
      }
      
      const code = error.response?.data?.code
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send message'
      console.error('❌ Send message error:', error.response?.data || error)
      if (code === 'WINDOW_CLOSED') {
        toast.error(
          errorMessage + ' Use Broadcasts to send an approved template message.',
          { duration: 6000 }
        )
        queryClient.invalidateQueries(['send-status', contactId])
      } else {
        toast.error(errorMessage)
      }
    },
  })

  const handleSend = (e) => {
    e.preventDefault()
    if (!message.trim() || !phoneNumber) return
    if (!canSendNormalMessage) return
    sendMessageMutation.mutate(message.trim())
  }

  return (
    <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
      {contactId && sendStatus && !canSendNormalMessage && (
        <div className="mb-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-amber-800">24-hour window closed</p>
              <p className="text-sm text-amber-700 mt-0.5">
                {sendStatus.hint}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowTemplateModal(true)}
            className="w-full mt-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Send Template Message
          </button>
        </div>
      )}
      
      {/* Template Send Modal */}
      {showTemplateModal && (
        <SendTemplateModal
          contactId={contactId}
          contactName={contactName}
          phoneNumber={phoneNumber}
          onClose={() => setShowTemplateModal(false)}
        />
      )}
      <form onSubmit={handleSend} className="flex items-center space-x-2">
        <button 
          type="button"
          className="p-2 hover:bg-gray-200 rounded-full text-gray-600"
        >
          <Smile className="w-6 h-6" />
        </button>
        <button 
          type="button"
          className="p-2 hover:bg-gray-200 rounded-full text-gray-600"
        >
          <Paperclip className="w-6 h-6" />
        </button>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={canSendNormalMessage ? 'Type a message' : 'Use Broadcasts to send a template'}
          className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-full text-sm focus:outline-none focus:border-[#075e54] disabled:bg-gray-100"
          disabled={sendMessageMutation.isPending || !phoneNumber || !canSendNormalMessage}
        />
        <button 
          type="submit"
          disabled={!message.trim() || sendMessageMutation.isPending || !phoneNumber || !canSendNormalMessage}
          className="p-2 bg-[#075e54] text-white rounded-full hover:bg-[#054d44] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  )
}

// Send Template Modal Component
function SendTemplateModal({ contactId, contactName, phoneNumber, onClose }) {
  const [selectedTemplateId, setSelectedTemplateId] = useState('')
  const [templateVariables, setTemplateVariables] = useState({})
  const queryClient = useQueryClient()

  // Fetch approved templates
  const { data: templatesData } = useQuery({
    queryKey: ['templates', 'approved'],
    queryFn: async () => {
      const response = await templateApi.getAll({ status: 'APPROVED' })
      return response.data
    },
  })

  const templates = templatesData?.data || []
  const selectedTemplate = templates.find(t => t._id === selectedTemplateId)

  const sendTemplateMutation = useMutation({
    mutationFn: (data) => broadcastApi.send(data),
    // Optimistic update - show template message immediately
    onMutate: async (data) => {
      await queryClient.cancelQueries(['whatsapp-messages'])
      const previousMessages = queryClient.getQueryData(['whatsapp-messages'])
      
      // Get template body text for display
      const templateText = selectedTemplate?.components?.body?.text || 'Template message'
      
      const optimisticMessage = {
        _id: `temp-${Date.now()}`,
        contact: { _id: contactId, name: contactName },
        phoneNumber: phoneNumber,
        message: templateText,
        type: 'broadcast',
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      
      queryClient.setQueryData(['whatsapp-messages'], (old) => {
        return old ? [optimisticMessage, ...old] : [optimisticMessage]
      })
      
      return { previousMessages }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['whatsapp-messages'])
      queryClient.invalidateQueries(['broadcasts'])
      queryClient.invalidateQueries(['send-status', contactId])
      toast.success('Template message sent successfully!')
      onClose()
    },
    onError: (error, data, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(['whatsapp-messages'], context.previousMessages)
      }
      toast.error(error.response?.data?.message || 'Failed to send template message')
    },
  })

  const handleVariableChange = (index, value) => {
    setTemplateVariables({
      ...templateVariables,
      [index]: value
    })
  }

  const handleSend = (e) => {
    e.preventDefault()
    if (!selectedTemplateId) {
      toast.error('Please select a template')
      return
    }

    // Use contact name as default for first variable if template has variables
    const vars = { ...templateVariables }
    if (selectedTemplate?.components?.body?.variables?.length > 0 && !vars['1'] && contactName) {
      vars['1'] = contactName
    }

    sendTemplateMutation.mutate({
      name: `Template to ${contactName || phoneNumber}`,
      templateId: selectedTemplateId,
      templateVariables: vars,
      contactIds: [contactId]
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Send Template Message</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSend} className="space-y-4">
          {/* Template Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Template <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedTemplateId}
              onChange={(e) => {
                setSelectedTemplateId(e.target.value)
                setTemplateVariables({})
              }}
              className="input"
              required
            >
              <option value="">Choose a template...</option>
              {templates.map((template) => (
                <option key={template._id} value={template._id}>
                  {template.name} ({template.category})
                </option>
              ))}
            </select>
            {templates.length === 0 && (
              <p className="mt-2 text-sm text-gray-500">
                No approved templates found. <Link to="/home/templates" className="text-primary-600 underline">Create one</Link>
              </p>
            )}
          </div>

          {/* Template Preview */}
          {selectedTemplate && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Preview</h4>
              <div className="bg-[#e5ddd5] rounded-lg p-3">
                <div className="bg-white rounded-lg shadow p-3 max-w-xs">
                  {selectedTemplate.components?.header?.text && (
                    <p className="font-semibold text-gray-900 mb-1 text-sm">
                      {selectedTemplate.components.header.text}
                    </p>
                  )}
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">
                    {selectedTemplate.components?.body?.text}
                  </p>
                  {selectedTemplate.components?.footer?.text && (
                    <p className="text-xs text-gray-500 mt-2">
                      {selectedTemplate.components.footer.text}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Variable Inputs */}
          {selectedTemplate?.components?.body?.variables?.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Personalization</h4>
              {selectedTemplate.components.body.variables.map((variable) => (
                <div key={variable.index}>
                  <label className="block text-xs text-gray-600 mb-1">
                    {`{{${variable.index}}}`} {variable.example && `(e.g., ${variable.example})`}
                  </label>
                  <input
                    type="text"
                    value={templateVariables[variable.index] || (variable.index === 1 && contactName ? contactName : '')}
                    onChange={(e) => handleVariableChange(variable.index, e.target.value)}
                    className="input text-sm"
                    placeholder={variable.example || `Value for {{${variable.index}}}`}
                    required
                  />
                </div>
              ))}
            </div>
          )}

          {/* Recipient Info */}
          <div className="p-2 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>To:</strong> {contactName || phoneNumber}
            </p>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary flex-1"
              disabled={sendTemplateMutation.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={!selectedTemplateId || sendTemplateMutation.isPending}
            >
              {sendTemplateMutation.isPending ? 'Sending...' : 'Send Template'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
