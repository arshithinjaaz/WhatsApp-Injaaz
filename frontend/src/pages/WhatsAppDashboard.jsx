import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { api } from '../services/api'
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
  Menu
} from 'lucide-react'
import { format, isToday, isYesterday } from 'date-fns'

// WhatsApp green colors
const WHATSAPP_GREEN = '#075e54'
const WHATSAPP_LIGHT_GREEN = '#128c7e'
const WHATSAPP_DARK_GREEN = '#054d44'

export default function WhatsAppDashboard() {
  const [searchParams] = useSearchParams()
  const [selectedChat, setSelectedChat] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSidebar, setShowSidebar] = useState(true)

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
      return <CheckCheck className="w-4 h-4 text-blue-500" />
    } else if (status === 'delivered') {
      return <CheckCheck className="w-4 h-4 text-gray-500" />
    } else if (status === 'sent') {
      return <Check className="w-4 h-4 text-gray-500" />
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
        <div className={`${showSidebar ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-1/3 border-r border-gray-300 bg-white`}>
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
        <div className={`${showSidebar && selectedChat ? 'hidden' : 'flex'} lg:flex flex-col flex-1 ${!selectedChat ? 'items-center justify-center bg-gray-100' : ''}`}>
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
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setSelectedChat(null)}
                    className="lg:hidden p-2 hover:bg-[#054d44] rounded-full"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-semibold">
                    {selectedConversation?.contact?.name?.charAt(0) || selectedConversation?.phoneNumber?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="font-semibold">
                      {selectedConversation?.contact?.name || selectedConversation?.phoneNumber || 'Unknown'}
                    </h3>
                    <p className="text-xs text-white/80">Click here for contact info</p>
                  </div>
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
                    const isOutbound = message.type === 'broadcast' || (message.type === 'manual' && message.broadcastId)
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
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Message Input Component
function MessageInputComponent({ contactId, phoneNumber }) {
  const [message, setMessage] = useState('')
  const queryClient = useQueryClient()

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
    onSuccess: () => {
      setMessage('')
      queryClient.invalidateQueries(['whatsapp-messages'])
      queryClient.invalidateQueries(['whatsapp-contacts'])
      toast.success('Message sent successfully')
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send message'
      console.error('❌ Send message error:', error.response?.data || error)
      toast.error(errorMessage)
    },
  })

  const handleSend = (e) => {
    e.preventDefault()
    if (!message.trim() || !phoneNumber) return
    
    sendMessageMutation.mutate(message.trim())
  }

  return (
    <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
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
          placeholder="Type a message"
          className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-full text-sm focus:outline-none focus:border-[#075e54]"
          disabled={sendMessageMutation.isPending || !phoneNumber}
        />
        <button 
          type="submit"
          disabled={!message.trim() || sendMessageMutation.isPending || !phoneNumber}
          className="p-2 bg-[#075e54] text-white rounded-full hover:bg-[#054d44] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  )
}
