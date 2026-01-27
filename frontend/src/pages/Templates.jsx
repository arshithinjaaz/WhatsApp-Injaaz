import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { 
  Plus, 
  FileText, 
  Edit, 
  Trash2, 
  Send, 
  RefreshCw, 
  CheckCircle, 
  Clock, 
  XCircle,
  AlertCircle,
  X,
  ChevronDown,
  Eye,
  Copy
} from 'lucide-react'
import { templateApi } from '../services/api'
import toast from 'react-hot-toast'
import { CardSkeleton } from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'

const CATEGORIES = [
  { value: 'MARKETING', label: 'Marketing', description: 'Promotional messages, offers, updates' },
  { value: 'UTILITY', label: 'Utility', description: 'Order updates, account notifications' },
  { value: 'AUTHENTICATION', label: 'Authentication', description: 'OTP, verification codes' }
]

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'en_US', name: 'English (US)' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'pt_BR', name: 'Portuguese (Brazil)' }
]

const STATUS_CONFIG = {
  DRAFT: { color: 'bg-gray-100 text-gray-700', icon: FileText, label: 'Draft' },
  PENDING: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, label: 'Pending Approval' },
  APPROVED: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Approved' },
  REJECTED: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Rejected' },
  PAUSED: { color: 'bg-orange-100 text-orange-700', icon: AlertCircle, label: 'Paused' },
  DISABLED: { color: 'bg-gray-100 text-gray-500', icon: XCircle, label: 'Disabled' }
}

export default function Templates() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [deleteTemplate, setDeleteTemplate] = useState(null)
  const [previewTemplate, setPreviewTemplate] = useState(null)
  const [filter, setFilter] = useState({ status: '', category: '' })

  // Fetch templates
  const { data, isLoading, error } = useQuery({
    queryKey: ['templates', filter],
    queryFn: () => templateApi.getAll(filter).then(res => res.data)
  })

  // Create mutation
  const createMutation = useMutation({
    mutationFn: templateApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['templates'])
      setShowCreateModal(false)
      toast.success('Template created successfully!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create template')
    }
  })

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => templateApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['templates'])
      setEditingTemplate(null)
      toast.success('Template updated successfully!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update template')
    }
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: templateApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['templates'])
      setDeleteTemplate(null)
      toast.success('Template deleted successfully!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete template')
    }
  })

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: templateApi.submit,
    onSuccess: () => {
      queryClient.invalidateQueries(['templates'])
      toast.success('Template submitted for approval!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to submit template')
    }
  })

  // Sync mutation
  const syncMutation = useMutation({
    mutationFn: templateApi.sync,
    onSuccess: (response) => {
      queryClient.invalidateQueries(['templates'])
      toast.success(`Synced ${response.data?.data?.length || 0} templates from Meta`)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to sync templates')
    }
  })

  // Check status mutation
  const checkStatusMutation = useMutation({
    mutationFn: (id) => templateApi.checkStatus(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries(['templates'])
      if (response.data?.statusChanged) {
        toast.success('Template status updated!')
      } else {
        toast.success('Status checked (no changes)')
      }
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to check template status')
    }
  })

  const templates = data?.data || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Message Templates</h1>
          <p className="text-gray-600 mt-1">
            Create and manage WhatsApp message templates for outbound messaging
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            className="btn btn-secondary flex items-center space-x-2"
          >
            <RefreshCw className={`w-4 h-4 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
            <span>Sync from Meta</span>
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create Template</span>
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900">WhatsApp Template Requirements</h4>
            <p className="text-sm text-blue-700 mt-1">
              Templates must be approved by Meta before use. Use variables like {'{{1}}'}, {'{{2}}'} for personalization.
              Marketing templates require opt-in consent from recipients.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <select
          value={filter.status}
          onChange={(e) => setFilter({ ...filter, status: e.target.value })}
          className="input w-48"
        >
          <option value="">All Statuses</option>
          {Object.entries(STATUS_CONFIG).map(([value, config]) => (
            <option key={value} value={value}>{config.label}</option>
          ))}
        </select>
        <select
          value={filter.category}
          onChange={(e) => setFilter({ ...filter, category: e.target.value })}
          className="input w-48"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(cat => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
      </div>

      {/* Templates Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : error ? (
        <div className="text-center py-12 text-red-600">
          Failed to load templates. Please try again.
        </div>
      ) : templates.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No templates yet"
          description="Create your first message template to start sending WhatsApp broadcasts"
          action={{
            label: 'Create Template',
            onClick: () => setShowCreateModal(true)
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <TemplateCard
              key={template._id}
              template={template}
              onEdit={() => setEditingTemplate(template)}
              onDelete={() => setDeleteTemplate(template)}
              onSubmit={() => submitMutation.mutate(template._id)}
              onCheckStatus={() => checkStatusMutation.mutate(template._id)}
              onPreview={() => setPreviewTemplate(template)}
              isSubmitting={submitMutation.isPending}
              isCheckingStatus={checkStatusMutation.isPending}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {(showCreateModal || editingTemplate) && (
        <TemplateModal
          template={editingTemplate}
          onClose={() => {
            setShowCreateModal(false)
            setEditingTemplate(null)
          }}
          onSubmit={(data) => {
            if (editingTemplate) {
              updateMutation.mutate({ id: editingTemplate._id, data })
            } else {
              createMutation.mutate(data)
            }
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTemplate}
        onClose={() => setDeleteTemplate(null)}
        onConfirm={() => deleteMutation.mutate(deleteTemplate._id)}
        title="Delete Template"
        message={`Are you sure you want to delete "${deleteTemplate?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />

      {/* Preview Modal */}
      {previewTemplate && (
        <PreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
        />
      )}
    </div>
  )
}

// Template Card Component
function TemplateCard({ template, isAdmin, onEdit, onDelete, onSubmit, onCheckStatus, onPreview, isSubmitting, isCheckingStatus }) {
  const statusConfig = STATUS_CONFIG[template.status] || STATUS_CONFIG.DRAFT
  const StatusIcon = statusConfig.icon

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">{template.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
              {template.category}
            </span>
            <span className="text-xs text-gray-500">
              {LANGUAGES.find(l => l.code === template.language)?.name || template.language}
            </span>
            {isAdmin && template.createdBy && (
              <span className="text-xs text-gray-400">
                by {typeof template.createdBy === 'object' ? template.createdBy.username || template.createdBy.email : 'Unknown'}
              </span>
            )}
          </div>
        </div>
        <span className={`flex items-center gap-1 px-2 py-1 text-xs rounded-full ${statusConfig.color}`}>
          <StatusIcon className="w-3 h-3" />
          {statusConfig.label}
        </span>
      </div>

      {/* Body Preview */}
      <div className="bg-gray-50 rounded-lg p-3 mb-4">
        <p className="text-sm text-gray-700 line-clamp-3">
          {template.components?.body?.text || 'No content'}
        </p>
      </div>

      {/* Variables Info */}
      {template.components?.body?.variables?.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-500">
            Variables: {template.components.body.variables.map(v => `{{${v.index}}}`).join(', ')}
          </p>
        </div>
      )}

      {/* Rejection Reason */}
      {template.status === 'REJECTED' && template.rejectionReason && (
        <div className="mb-4 p-2 bg-red-50 rounded text-xs text-red-700">
          <strong>Rejection reason:</strong> {template.rejectionReason}
        </div>
      )}

      {/* Meta Template ID & Last Synced */}
      {template.metaTemplateId && (
        <div className="mb-4 p-2 bg-blue-50 rounded text-xs text-blue-700">
          <div className="flex items-center justify-between">
            <span><strong>Meta ID:</strong> {template.metaTemplateId}</span>
            {template.lastSyncedAt && (
              <span className="text-blue-600">
                Last synced: {new Date(template.lastSyncedAt).toLocaleString()}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Stats */}
      {template.status === 'APPROVED' && (
        <div className="grid grid-cols-4 gap-2 mb-4 text-center">
          <div>
            <p className="text-lg font-semibold text-gray-900">{template.stats?.sent || 0}</p>
            <p className="text-xs text-gray-500">Sent</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-green-600">{template.stats?.delivered || 0}</p>
            <p className="text-xs text-gray-500">Delivered</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-blue-600">{template.stats?.read || 0}</p>
            <p className="text-xs text-gray-500">Read</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-red-600">{template.stats?.failed || 0}</p>
            <p className="text-xs text-gray-500">Failed</p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-3 border-t">
        <div className="flex items-center gap-2">
          <button
            onClick={onPreview}
            className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-100 rounded"
            title="Preview"
          >
            <Eye className="w-4 h-4" />
          </button>
          {['DRAFT', 'REJECTED'].includes(template.status) && (
            <button
              onClick={onEdit}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-100 rounded"
              title="Edit"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onDelete}
            className="p-2 text-gray-600 hover:text-red-600 hover:bg-gray-100 rounded"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          {['PENDING', 'APPROVED', 'REJECTED', 'PAUSED'].includes(template.status) && template.metaTemplateId && (
            <button
              onClick={onCheckStatus}
              disabled={isCheckingStatus}
              className="btn btn-secondary btn-sm flex items-center gap-1"
              title="Check latest status from Meta"
            >
              <RefreshCw className={`w-3 h-3 ${isCheckingStatus ? 'animate-spin' : ''}`} />
              Check Status
            </button>
          )}
          {['DRAFT', 'REJECTED'].includes(template.status) && (
            <button
              onClick={onSubmit}
              disabled={isSubmitting}
              className="btn btn-primary btn-sm flex items-center gap-1"
            >
              <Send className="w-3 h-3" />
              Submit for Approval
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// Template Create/Edit Modal
function TemplateModal({ template, onClose, onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    name: template?.name || '',
    category: template?.category || 'UTILITY',
    language: template?.language || 'en',
    components: {
      header: template?.components?.header || { type: 'NONE', text: '' },
      body: {
        text: template?.components?.body?.text || '',
        variables: template?.components?.body?.variables || []
      },
      footer: template?.components?.footer || { text: '' },
      buttons: template?.components?.buttons || []
    }
  })

  const [errors, setErrors] = useState({})

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validation
    const newErrors = {}
    if (!formData.name) newErrors.name = 'Template name is required'
    if (!/^[a-z0-9_]+$/.test(formData.name)) {
      newErrors.name = 'Only lowercase letters, numbers, and underscores allowed'
    }
    if (!formData.components.body.text) {
      newErrors.body = 'Message body is required'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit(formData)
  }

  // Extract variables from body text
  const extractVariables = (text) => {
    const matches = text.match(/\{\{(\d+)\}\}/g) || []
    return matches.map((match, index) => ({
      index: parseInt(match.replace(/[{}]/g, '')),
      example: formData.components.body.variables?.[index]?.example || ''
    }))
  }

  const handleBodyChange = (text) => {
    const variables = extractVariables(text)
    setFormData({
      ...formData,
      components: {
        ...formData.components,
        body: { text, variables }
      }
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            {template ? 'Edit Template' : 'Create Template'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="space-y-6">
            {/* Template Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Template Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value.toLowerCase() })}
                className={`input w-full ${errors.name ? 'border-red-500' : ''}`}
                placeholder="order_confirmation"
                disabled={!!template}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              <p className="text-xs text-gray-500 mt-1">
                Only lowercase letters, numbers, and underscores. Cannot be changed after creation.
              </p>
            </div>

            {/* Category & Language */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input w-full"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Language *
                </label>
                <select
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  className="input w-full"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Header (Optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Header (Optional)
              </label>
              <select
                value={formData.components.header.type}
                onChange={(e) => setFormData({
                  ...formData,
                  components: {
                    ...formData.components,
                    header: { type: e.target.value, text: '' }
                  }
                })}
                className="input w-full mb-2"
              >
                <option value="NONE">No Header</option>
                <option value="TEXT">Text Header</option>
              </select>
              {formData.components.header.type === 'TEXT' && (
                <input
                  type="text"
                  value={formData.components.header.text}
                  onChange={(e) => setFormData({
                    ...formData,
                    components: {
                      ...formData.components,
                      header: { ...formData.components.header, text: e.target.value }
                    }
                  })}
                  className="input w-full"
                  placeholder="Header text (max 60 characters)"
                  maxLength={60}
                />
              )}
            </div>

            {/* Body */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message Body *
              </label>
              <textarea
                value={formData.components.body.text}
                onChange={(e) => handleBodyChange(e.target.value)}
                className={`input w-full h-32 ${errors.body ? 'border-red-500' : ''}`}
                placeholder="Hello {{1}}! Your order {{2}} has been confirmed."
              />
              {errors.body && <p className="text-red-500 text-sm mt-1">{errors.body}</p>}
              <p className="text-xs text-gray-500 mt-1">
                Use {'{{1}}'}, {'{{2}}'}, etc. for variables. Max 1024 characters.
              </p>
            </div>

            {/* Variable Examples */}
            {formData.components.body.variables.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Variable Examples (Required for approval)
                </label>
                <div className="space-y-2">
                  {formData.components.body.variables.map((variable, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="text-sm text-gray-600 w-16">{`{{${variable.index}}}`}</span>
                      <input
                        type="text"
                        value={variable.example}
                        onChange={(e) => {
                          const newVariables = [...formData.components.body.variables]
                          newVariables[index] = { ...variable, example: e.target.value }
                          setFormData({
                            ...formData,
                            components: {
                              ...formData.components,
                              body: { ...formData.components.body, variables: newVariables }
                            }
                          })
                        }}
                        className="input flex-1"
                        placeholder={`Example value for variable ${variable.index}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer (Optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Footer (Optional)
              </label>
              <input
                type="text"
                value={formData.components.footer.text}
                onChange={(e) => setFormData({
                  ...formData,
                  components: {
                    ...formData.components,
                    footer: { text: e.target.value }
                  }
                })}
                className="input w-full"
                placeholder="Reply STOP to unsubscribe"
                maxLength={60}
              />
              <p className="text-xs text-gray-500 mt-1">
                Max 60 characters. Good for opt-out instructions.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="btn btn-primary">
              {isLoading ? 'Saving...' : (template ? 'Update Template' : 'Create Template')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Preview Modal
function PreviewModal({ template, onClose }) {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(template.components?.body?.text || '')
    toast.success('Copied to clipboard!')
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Template Preview</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          {/* WhatsApp-style preview */}
          <div className="bg-[#e5ddd5] rounded-lg p-4">
            <div className="bg-white rounded-lg shadow p-3 max-w-[280px] ml-auto">
              {template.components?.header?.text && (
                <p className="font-semibold text-gray-900 mb-2">
                  {template.components.header.text}
                </p>
              )}
              <p className="text-gray-800 text-sm whitespace-pre-wrap">
                {template.components?.body?.text}
              </p>
              {template.components?.footer?.text && (
                <p className="text-gray-500 text-xs mt-2">
                  {template.components.footer.text}
                </p>
              )}
              <p className="text-[10px] text-gray-400 text-right mt-1">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          {/* Template Info */}
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Name:</span>
              <span className="font-medium">{template.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Category:</span>
              <span>{template.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Language:</span>
              <span>{LANGUAGES.find(l => l.code === template.language)?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className={`px-2 py-0.5 rounded text-xs ${STATUS_CONFIG[template.status]?.color}`}>
                {STATUS_CONFIG[template.status]?.label}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 p-4 border-t">
          <button onClick={copyToClipboard} className="btn btn-secondary flex items-center gap-2">
            <Copy className="w-4 h-4" />
            Copy Text
          </button>
          <button onClick={onClose} className="btn btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
