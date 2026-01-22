import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import { ArrowLeft, Send, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BroadcastCreate() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    message: '',
    contactIds: [],
    tagIds: [],
  })
  const [errors, setErrors] = useState({})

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
      navigate('/home/broadcasts')
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create broadcast'),
  })

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Campaign name is required'
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Campaign name must be at least 3 characters'
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required'
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters'
    } else if (formData.message.length > 1000) {
      newErrors.message = 'Message must be less than 1000 characters'
    }
    
    if (formData.contactIds.length === 0 && formData.tagIds.length === 0) {
      newErrors.recipients = 'Please select at least one contact or tag'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      createMutation.mutate(formData)
    }
  }

  const handleFieldChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/broadcasts')}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Broadcasts</span>
      </button>

      <div className="card max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Create Broadcast</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Campaign Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              onBlur={() => validateForm()}
              className={`input ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Marketing Campaign 2024"
            />
            {errors.name && (
              <div className="mt-1 flex items-center space-x-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4" />
                <span>{errors.name}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              value={formData.message}
              onChange={(e) => handleFieldChange('message', e.target.value)}
              onBlur={() => validateForm()}
              rows={6}
              className={`input ${errors.message ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter your message here..."
            />
            <div className="flex items-center justify-between mt-1">
              <div>
                {errors.message && (
                  <div className="flex items-center space-x-1 text-sm text-red-600">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.message}</span>
                  </div>
                )}
              </div>
              <p className={`text-sm ${formData.message.length > 900 ? 'text-red-600' : 'text-gray-500'}`}>
                {formData.message.length} / 1000 characters
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Contacts
            </label>
            <select
              multiple
              value={formData.contactIds}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, (option) => option.value)
                handleFieldChange('contactIds', selected)
              }}
              className="input min-h-[120px]"
              size={5}
            >
              {contactsData?.map((contact) => (
                <option key={contact._id} value={contact._id}>
                  {contact.name} - {contact.phoneNumber}
                </option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">
              {formData.contactIds.length} contact(s) selected. Hold Ctrl/Cmd to select multiple.
            </p>
          </div>

          <div className="text-center text-gray-500 text-sm font-medium">OR</div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Tags
            </label>
            <select
              multiple
              value={formData.tagIds}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, (option) => option.value)
                handleFieldChange('tagIds', selected)
              }}
              className="input min-h-[120px]"
              size={5}
            >
              {tagsData?.map((tag) => (
                <option key={tag._id} value={tag._id}>
                  {tag.name} ({tag.contactCount || 0} contacts)
                </option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">
              {formData.tagIds.length} tag(s) selected. Hold Ctrl/Cmd to select multiple.
            </p>
          </div>

          {errors.recipients && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2 text-sm text-red-600">
                <AlertCircle className="w-5 h-5" />
                <span>{errors.recipients}</span>
              </div>
            </div>
          )}

          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              type="submit"
              disabled={createMutation.isPending || Object.keys(errors).length > 0}
              className="flex-1 btn btn-primary flex items-center justify-center space-x-2"
            >
              <Send className="w-5 h-5" />
              <span>{createMutation.isPending ? 'Sending...' : 'Send Broadcast'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/home/broadcasts')}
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
