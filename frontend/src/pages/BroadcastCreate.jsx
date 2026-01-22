import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import { ArrowLeft, Send } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BroadcastCreate() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    message: '',
    contactIds: [],
    tagIds: [],
  })

  const { data: contactsData } = useQuery({
    queryKey: ['contacts'],
    queryFn: async () => {
      const response = await api.get('/contacts')
      return response.data.data
    },
  })

  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: async () => {
      const response = await api.get('/tags')
      return response.data.data
    },
  })

  const queryClient = useQueryClient()
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/broadcast/send', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['broadcasts'])
      toast.success('Broadcast started successfully!')
      navigate('/broadcasts')
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create broadcast'),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.message) {
      toast.error('Message is required')
      return
    }
    if (formData.contactIds.length === 0 && formData.tagIds.length === 0) {
      toast.error('Please select contacts or tags')
      return
    }
    createMutation.mutate(formData)
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/broadcasts')}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Broadcasts</span>
      </button>

      <div className="card max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Create Broadcast</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              placeholder="Marketing Campaign 2024"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
            <textarea
              required
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              rows={6}
              className="input"
              placeholder="Enter your message here..."
            />
            <p className="text-sm text-gray-500 mt-1">{formData.message.length} characters</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Contacts</label>
            <select
              multiple
              value={formData.contactIds}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  contactIds: Array.from(e.target.selectedOptions, (option) => option.value),
                })
              }
              className="input"
              size={5}
            >
              {contactsData?.map((contact) => (
                <option key={contact._id} value={contact._id}>
                  {contact.name} - {contact.phoneNumber}
                </option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">
              {formData.contactIds.length} contact(s) selected
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">OR Select Tags</label>
            <select
              multiple
              value={formData.tagIds}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tagIds: Array.from(e.target.selectedOptions, (option) => option.value),
                })
              }
              className="input"
              size={5}
            >
              {tagsData?.map((tag) => (
                <option key={tag._id} value={tag._id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">{formData.tagIds.length} tag(s) selected</p>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 btn btn-primary flex items-center justify-center space-x-2"
            >
              <Send className="w-5 h-5" />
              <span>{createMutation.isPending ? 'Sending...' : 'Send Broadcast'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/broadcasts')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
