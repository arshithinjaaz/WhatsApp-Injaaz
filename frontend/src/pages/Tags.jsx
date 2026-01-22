import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import { Plus, Edit, Trash2, Tag as TagIcon, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { CardSkeleton } from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'
import SearchBar from '../components/SearchBar'
import { exportToCSV, formatDataForExport } from '../utils/export'

export default function Tags() {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [search, setSearch] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['tags', search],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      const response = await api.get(`/tags?${params}`)
      return response.data.data
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/tags/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['tags'])
      toast.success('Tag deleted successfully')
      setDeleteConfirm(null)
    },
    onError: () => {
      toast.error('Failed to delete tag')
      setDeleteConfirm(null)
    },
  })

  const handleDelete = (tag) => {
    setDeleteConfirm({
      id: tag._id,
      name: tag.name
    })
  }

  const handleExport = () => {
    if (!data || data.length === 0) {
      toast.error('No tags to export')
      return
    }

    const exportData = formatDataForExport(data, [
      'name',
      'description',
      { key: 'contactCount', value: (item) => item.contactCount || 0 },
      { key: 'color', value: (item) => item.color }
    ])

    exportToCSV(exportData, `tags_${new Date().toISOString().split('T')[0]}.csv`)
    toast.success('Tags exported successfully')
  }

  const filteredTags = data?.filter(tag => 
    !search || tag.name.toLowerCase().includes(search.toLowerCase())
  ) || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tags</h1>
          <p className="text-gray-600 mt-1">Organize contacts with tags</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExport}
            className="btn btn-secondary flex items-center space-x-2"
            disabled={!filteredTags.length}
          >
            <Download className="w-5 h-5" />
            <span>Export</span>
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create Tag</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="card">
        <SearchBar
          placeholder="Search tags by name..."
          onSearch={setSearch}
        />
      </div>

      {/* Tags Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : filteredTags.length === 0 ? (
          <div className="col-span-full">
            <EmptyState
              icon={TagIcon}
              title={search ? "No tags found" : "No tags yet"}
              description={
                search
                  ? "Try adjusting your search criteria"
                  : "Create tags to organize and segment your contacts"
              }
              action={() => setShowCreateModal(true)}
              actionLabel="Create Tag"
            />
          </div>
        ) : (
          filteredTags.map((tag) => (
            <div key={tag._id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${tag.color}20` }}
                  >
                    <TagIcon className="w-6 h-6" style={{ color: tag.color }} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{tag.name}</h3>
                    {tag.description && (
                      <p className="text-sm text-gray-600 mt-1">{tag.description}</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <span className="text-sm text-gray-600">
                  {tag.contactCount || 0} contact{tag.contactCount !== 1 ? 's' : ''}
                </span>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-600 hover:text-primary-600 transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(tag)}
                    className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => deleteMutation.mutate(deleteConfirm.id)}
        title="Delete Tag"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"? This will remove the tag from all contacts.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

      {/* Create Tag Modal */}
      {showCreateModal && (
        <CreateTagModal
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </div>
  )
}

function CreateTagModal({ onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3B82F6'
  })
  const [errors, setErrors] = useState({})
  const queryClient = useQueryClient()

  const validateField = (name, value) => {
    const newErrors = { ...errors }
    
    if (name === 'name') {
      if (!value.trim()) {
        newErrors.name = 'Tag name is required'
      } else if (value.trim().length < 2) {
        newErrors.name = 'Tag name must be at least 2 characters'
      } else {
        delete newErrors.name
      }
    }
    
    setErrors(newErrors)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    validateField(name, value)
  }

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/tags', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tags'])
      toast.success('Tag created successfully')
      onClose()
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create tag'),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    validateField('name', formData.name)
    
    if (Object.keys(errors).length > 0) {
      return
    }

    createMutation.mutate(formData)
  }

  const colors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
  ]

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Create Tag</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tag Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              onBlur={(e) => validateField('name', e.target.value)}
              className={`input ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter tag name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input min-h-[80px]"
              placeholder="Enter tag description (optional)"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color
            </label>
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-10 h-10 rounded-lg border-2 transition-all ${
                    formData.color === color ? 'border-gray-900 scale-110' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="mt-2 w-full h-10 rounded-lg cursor-pointer"
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button 
              type="submit" 
              className="flex-1 btn btn-primary" 
              disabled={createMutation.isPending || Object.keys(errors).length > 0}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Tag'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
