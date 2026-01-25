import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api, templateApi, broadcastApi } from '../services/api'
import { ArrowLeft, Send, AlertCircle, FileText, MessageSquare, CheckCircle, Info, Clock, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BroadcastCreate() {
  const navigate = useNavigate()
  const [messageType, setMessageType] = useState('template') // 'template' or 'direct'
  const [sendType, setSendType] = useState('now') // 'now' or 'schedule'
  const [formData, setFormData] = useState({
    name: '',
    message: '',
    templateId: '',
    templateVariables: {},
    contactIds: [],
    tagIds: [],
    scheduledAt: '',
  })
  const [errors, setErrors] = useState({})

  // Fetch contacts
  const { data: contactsData } = useQuery({
    queryKey: ['contacts'],
    queryFn: async () => {
      const response = await api.get('/contacts')
      return response.data.data
    },
  })

  // Fetch tags
  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: async () => {
      const response = await api.get('/tags')
      return response.data.data
    },
  })

  // Fetch approved templates
  const { data: templatesData } = useQuery({
    queryKey: ['templates', 'approved'],
    queryFn: async () => {
      const response = await templateApi.getAll({ status: 'APPROVED' })
      return response.data.data
    },
  })

  const selectedTemplate = templatesData?.find(t => t._id === formData.templateId)

  const queryClient = useQueryClient()
  
  // Send now mutation
  const sendMutation = useMutation({
    mutationFn: (data) => broadcastApi.send(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['broadcasts'])
      toast.success('Broadcast started successfully!')
      navigate('/home/broadcasts')
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create broadcast'),
  })

  // Schedule mutation
  const scheduleMutation = useMutation({
    mutationFn: (data) => broadcastApi.schedule(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries(['broadcasts'])
      toast.success(response.data.message)
      navigate('/home/broadcasts')
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to schedule broadcast'),
  })

  const isLoading = sendMutation.isPending || scheduleMutation.isPending

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Campaign name is required'
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Campaign name must be at least 3 characters'
    }
    
    if (messageType === 'template') {
      if (!formData.templateId) {
        newErrors.template = 'Please select a template'
      }
    } else {
      if (!formData.message.trim()) {
        newErrors.message = 'Message is required'
      } else if (formData.message.trim().length < 10) {
        newErrors.message = 'Message must be at least 10 characters'
      } else if (formData.message.length > 1000) {
        newErrors.message = 'Message must be less than 1000 characters'
      }
    }
    
    if (formData.contactIds.length === 0 && formData.tagIds.length === 0) {
      newErrors.recipients = 'Please select at least one contact or tag'
    }

    if (sendType === 'schedule') {
      if (!formData.scheduledAt) {
        newErrors.scheduledAt = 'Please select a date and time'
      } else if (new Date(formData.scheduledAt) <= new Date()) {
        newErrors.scheduledAt = 'Scheduled time must be in the future'
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      const payload = {
        name: formData.name,
        contactIds: formData.contactIds,
        tagIds: formData.tagIds,
      }

      if (messageType === 'template') {
        payload.templateId = formData.templateId
        payload.templateVariables = formData.templateVariables
      } else {
        payload.message = formData.message
      }

      if (sendType === 'schedule') {
        payload.scheduledAt = formData.scheduledAt
        scheduleMutation.mutate(payload)
      } else {
        sendMutation.mutate(payload)
      }
    }
  }

  // Get minimum datetime for scheduling (now + 5 minutes)
  const getMinDateTime = () => {
    const now = new Date()
    now.setMinutes(now.getMinutes() + 5)
    return now.toISOString().slice(0, 16)
  }

  const handleFieldChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleVariableChange = (index, value) => {
    setFormData({
      ...formData,
      templateVariables: {
        ...formData.templateVariables,
        [index]: value
      }
    })
  }

  // Get estimated recipients count
  const estimatedRecipients = (() => {
    let count = formData.contactIds.length
    if (formData.tagIds.length > 0 && tagsData) {
      const tagContacts = tagsData
        .filter(t => formData.tagIds.includes(t._id))
        .reduce((sum, t) => sum + (t.contactCount || 0), 0)
      count = Math.max(count, tagContacts)
    }
    return count
  })()

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/home/broadcasts')}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Broadcasts</span>
      </button>

      <div className="card max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Create Broadcast</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Campaign Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Campaign Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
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

          {/* Message Type Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Message Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setMessageType('template')}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  messageType === 'template'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${messageType === 'template' ? 'bg-primary-100' : 'bg-gray-100'}`}>
                    <FileText className={`w-5 h-5 ${messageType === 'template' ? 'text-primary-600' : 'text-gray-500'}`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Use Template</p>
                    <p className="text-sm text-gray-500">Pre-approved WhatsApp template</p>
                  </div>
                  {messageType === 'template' && <CheckCircle className="w-5 h-5 text-primary-600 ml-auto" />}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMessageType('direct')}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  messageType === 'direct'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${messageType === 'direct' ? 'bg-primary-100' : 'bg-gray-100'}`}>
                    <MessageSquare className={`w-5 h-5 ${messageType === 'direct' ? 'text-primary-600' : 'text-gray-500'}`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Direct Message</p>
                    <p className="text-sm text-gray-500">Custom text (test mode only)</p>
                  </div>
                  {messageType === 'direct' && <CheckCircle className="w-5 h-5 text-primary-600 ml-auto" />}
                </div>
              </button>
            </div>
          </div>

          {/* Template Selection */}
          {messageType === 'template' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Template <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.templateId}
                  onChange={(e) => handleFieldChange('templateId', e.target.value)}
                  className={`input ${errors.template ? 'border-red-500' : ''}`}
                >
                  <option value="">Choose a template...</option>
                  {templatesData?.map((template) => (
                    <option key={template._id} value={template._id}>
                      {template.name} ({template.category})
                    </option>
                  ))}
                </select>
                {errors.template && (
                  <div className="mt-1 flex items-center space-x-1 text-sm text-red-600">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.template}</span>
                  </div>
                )}
                {templatesData?.length === 0 && (
                  <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Info className="w-5 h-5 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-sm text-yellow-800">No approved templates found.</p>
                        <button
                          type="button"
                          onClick={() => navigate('/home/templates')}
                          className="text-sm text-yellow-700 underline hover:text-yellow-900"
                        >
                          Create a template first
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Template Preview */}
              {selectedTemplate && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Template Preview</h4>
                  <div className="bg-[#e5ddd5] rounded-lg p-4">
                    <div className="bg-white rounded-lg shadow p-3 max-w-xs">
                      {selectedTemplate.components?.header?.text && (
                        <p className="font-semibold text-gray-900 mb-1">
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

                  {/* Variable Inputs */}
                  {selectedTemplate.components?.body?.variables?.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <h5 className="text-sm font-medium text-gray-700">
                        Personalization Variables
                      </h5>
                      <p className="text-xs text-gray-500">
                        These values will replace the variables in your template. Leave blank to use contact's name for {'{{1}}'}.
                      </p>
                      {selectedTemplate.components.body.variables.map((variable) => (
                        <div key={variable.index} className="flex items-center gap-3">
                          <span className="text-sm text-gray-600 w-12 shrink-0">
                            {`{{${variable.index}}}`}
                          </span>
                          <input
                            type="text"
                            value={formData.templateVariables[variable.index] || ''}
                            onChange={(e) => handleVariableChange(variable.index, e.target.value)}
                            className="input flex-1"
                            placeholder={variable.example || `Value for variable ${variable.index}`}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Direct Message */}
          {messageType === 'direct' && (
            <div>
              <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                  <p className="text-sm text-blue-800">
                    Direct messages work in test mode. In production, WhatsApp requires approved templates for outbound messaging.
                  </p>
                </div>
              </div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => handleFieldChange('message', e.target.value)}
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
          )}

          {/* Recipients Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Select Recipients</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contacts */}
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
                  className="input min-h-[160px]"
                  size={6}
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

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Or Select Tags
                </label>
                <select
                  multiple
                  value={formData.tagIds}
                  onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, (option) => option.value)
                    handleFieldChange('tagIds', selected)
                  }}
                  className="input min-h-[160px]"
                  size={6}
                >
                  {tagsData?.map((tag) => (
                    <option key={tag._id} value={tag._id}>
                      {tag.name} ({tag.contactCount || 0} contacts)
                    </option>
                  ))}
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  {formData.tagIds.length} tag(s) selected
                </p>
              </div>
            </div>

            {errors.recipients && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2 text-sm text-red-600">
                  <AlertCircle className="w-5 h-5" />
                  <span>{errors.recipients}</span>
                </div>
              </div>
            )}
          </div>

          {/* Send Type (Now or Schedule) */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">When to Send</h3>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setSendType('now')}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  sendType === 'now'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${sendType === 'now' ? 'bg-primary-100' : 'bg-gray-100'}`}>
                    <Zap className={`w-5 h-5 ${sendType === 'now' ? 'text-primary-600' : 'text-gray-500'}`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Send Now</p>
                    <p className="text-sm text-gray-500">Start immediately</p>
                  </div>
                  {sendType === 'now' && <CheckCircle className="w-5 h-5 text-primary-600 ml-auto" />}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSendType('schedule')}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  sendType === 'schedule'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${sendType === 'schedule' ? 'bg-primary-100' : 'bg-gray-100'}`}>
                    <Clock className={`w-5 h-5 ${sendType === 'schedule' ? 'text-primary-600' : 'text-gray-500'}`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Schedule</p>
                    <p className="text-sm text-gray-500">Send at a specific time</p>
                  </div>
                  {sendType === 'schedule' && <CheckCircle className="w-5 h-5 text-primary-600 ml-auto" />}
                </div>
              </button>
            </div>

            {/* Schedule DateTime Picker */}
            {sendType === 'schedule' && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Schedule Date & Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) => handleFieldChange('scheduledAt', e.target.value)}
                  min={getMinDateTime()}
                  className={`input w-full md:w-auto ${errors.scheduledAt ? 'border-red-500' : ''}`}
                />
                {errors.scheduledAt && (
                  <p className="mt-1 text-sm text-red-600">{errors.scheduledAt}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Broadcast will be sent at this time (your local timezone)
                </p>
              </div>
            )}
          </div>

          {/* Summary */}
          {estimatedRecipients > 0 && (
            <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg">
              <h4 className="font-medium text-primary-900">Broadcast Summary</h4>
              <ul className="mt-2 text-sm text-primary-800 space-y-1">
                <li>• Campaign: {formData.name || 'Unnamed'}</li>
                <li>• Type: {messageType === 'template' ? `Template (${selectedTemplate?.name || 'Not selected'})` : 'Direct Message'}</li>
                <li>• Estimated Recipients: ~{estimatedRecipients} contact(s)</li>
                <li>• When: {sendType === 'now' ? 'Immediately' : formData.scheduledAt ? new Date(formData.scheduledAt).toLocaleString() : 'Not set'}</li>
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 btn btn-primary flex items-center justify-center space-x-2"
            >
              {sendType === 'now' ? <Send className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
              <span>
                {isLoading 
                  ? (sendType === 'now' ? 'Sending...' : 'Scheduling...') 
                  : (sendType === 'now' ? 'Send Broadcast' : 'Schedule Broadcast')
                }
              </span>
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
