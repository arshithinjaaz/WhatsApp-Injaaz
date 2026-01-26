import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { Plus, Tag, Edit, Trash2, Download, Users, Upload, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { TableSkeleton, StatCardSkeleton } from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'
import SearchBar from '../components/SearchBar'
import Pagination from '../components/Pagination'
import { exportToCSV, formatDataForExport } from '../utils/export'
import ContactImport from '../components/ContactImport'

const ITEMS_PER_PAGE = 10

export default function Contacts() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingContact, setEditingContact] = useState(null)
  const [showImportModal, setShowImportModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const queryClient = useQueryClient()

  const { data: contactsData, isLoading } = useQuery({
    queryKey: ['contacts', search, selectedTag, currentPage],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (selectedTag) params.append('tag', selectedTag)
      params.append('page', currentPage)
      params.append('limit', ITEMS_PER_PAGE)
      const response = await api.get(`/contacts?${params}`)
      return response.data
    },
  })

  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: async () => {
      const response = await api.get('/tags')
      return response.data.data
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/contacts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['contacts'])
      toast.success('Contact deleted successfully')
      setDeleteConfirm(null)
    },
    onError: () => {
      toast.error('Failed to delete contact')
      setDeleteConfirm(null)
    },
  })

  const handleEdit = (contact) => {
    setEditingContact(contact)
    setShowEditModal(true)
  }

  const handleDelete = (contact) => {
    setDeleteConfirm({
      id: contact._id,
      name: contact.name
    })
  }

  const handleExport = () => {
    if (!contactsData?.data || contactsData.data.length === 0) {
      toast.error('No contacts to export')
      return
    }

    const exportData = formatDataForExport(contactsData.data, [
      'name',
      'phoneNumber',
      'email',
      { key: 'tags', value: (item) => item.tags?.map(t => t.name).join(', ') || '' },
      { key: 'status', value: (item) => item.isActive ? 'Active' : 'Inactive' }
    ])

    exportToCSV(exportData, `contacts_${new Date().toISOString().split('T')[0]}.csv`)
    toast.success('Contacts exported successfully')
  }

  const contacts = contactsData?.data || []
  const pagination = contactsData?.pagination
  const totalContacts = pagination?.total || contacts.length
  const totalPages = pagination?.pages || Math.ceil(totalContacts / ITEMS_PER_PAGE)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contacts</h1>
          <p className="text-gray-600 mt-1">Manage your contact list</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExport}
            className="btn btn-secondary flex items-center space-x-2"
            disabled={!contacts.length}
          >
            <Download className="w-5 h-5" />
            <span>Export</span>
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="btn btn-secondary flex items-center space-x-2"
          >
            <Upload className="w-5 h-5" />
            <span>Import</span>
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Contact</span>
          </button>
        </div>
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <ContactImport
          onClose={() => setShowImportModal(false)}
          onSuccess={() => {
            setShowImportModal(false)
            queryClient.invalidateQueries(['contacts'])
          }}
        />
      )}

      {/* Stats */}
      {!isLoading && contactsData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Contacts</p>
                <p className="text-2xl font-bold text-gray-900">{totalContacts}</p>
              </div>
              <div className="p-3 bg-primary-100 rounded-lg">
                <Users className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Active Contacts</p>
                <p className="text-2xl font-bold text-green-600">
                  {contacts.filter(c => c.isActive).length}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Tagged Contacts</p>
                <p className="text-2xl font-bold text-blue-600">
                  {contacts.filter(c => c.tags && c.tags.length > 0).length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Tag className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search contacts by name, phone, or email..."
              onSearch={setSearch}
            />
          </div>
          <div className="md:w-64">
            <select
              value={selectedTag}
              onChange={(e) => {
                setSelectedTag(e.target.value)
                setCurrentPage(1)
              }}
              className="input"
            >
              <option value="">All Tags</option>
              {tagsData?.map((tag) => (
                <option key={tag._id} value={tag._id}>
                  {tag.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Contacts Table */}
      <div className="card">
        {isLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : contacts.length === 0 ? (
          <EmptyState
            icon={Users}
            title={search || selectedTag ? "No contacts found" : "No contacts yet"}
            description={
              search || selectedTag
                ? "Try adjusting your search or filter criteria"
                : "Get started by adding your first contact"
            }
            action={() => setShowCreateModal(true)}
            actionLabel="Add Contact"
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tags</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => (
                    <tr key={contact._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td 
                        className="py-3 px-4 font-medium text-gray-900 cursor-pointer"
                        onClick={() => navigate(`/home/whatsapp?contact=${contact._id}`)}
                        title="Click to message this contact"
                      >
                        <div className="flex items-center space-x-2">
                          <span>{contact.name}</span>
                          <MessageSquare className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100" />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{contact.phoneNumber}</td>
                      <td className="py-3 px-4 text-gray-600">{contact.email || '-'}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {contact.tags?.length > 0 ? (
                            contact.tags.map((tag) => (
                              <span
                                key={tag._id}
                                className="px-2 py-1 text-xs rounded-full font-medium"
                                style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                              >
                                {tag.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400">No tags</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 text-xs rounded-full font-medium ${
                            contact.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {contact.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation()
                              handleEdit(contact)
                            }}
                            className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
                            title="Edit contact"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDelete(contact)
                            }}
                            className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                            title="Delete contact"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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
                totalItems={totalContacts}
                itemsPerPage={ITEMS_PER_PAGE}
              />
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => deleteMutation.mutate(deleteConfirm.id)}
        title="Delete Contact"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

      {/* Create Contact Modal */}
      {showCreateModal && (
        <CreateContactModal
          onClose={() => setShowCreateModal(false)}
          tags={tagsData || []}
        />
      )}

      {/* Edit Contact Modal */}
      {showEditModal && editingContact && (
        <EditContactModal
          contact={editingContact}
          onClose={() => {
            setShowEditModal(false)
            setEditingContact(null)
          }}
          tags={tagsData || []}
        />
      )}
    </div>
  )
}

function CreateContactModal({ onClose, tags }) {
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    email: '',
    tags: [],
  })
  const [errors, setErrors] = useState({})
  const queryClient = useQueryClient()

  const validateField = (name, value) => {
    const newErrors = { ...errors }
    
    switch (name) {
      case 'name':
        if (!value.trim()) {
          newErrors.name = 'Name is required'
        } else if (value.trim().length < 2) {
          newErrors.name = 'Name must be at least 2 characters'
        } else {
          delete newErrors.name
        }
        break
      case 'phoneNumber':
        if (!value.trim()) {
          newErrors.phoneNumber = 'Phone number is required'
        } else if (!/^[0-9+\s-()]+$/.test(value)) {
          newErrors.phoneNumber = 'Invalid phone number format'
        } else {
          delete newErrors.phoneNumber
        }
        break
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors.email = 'Invalid email format'
        } else {
          delete newErrors.email
        }
        break
    }
    
    setErrors(newErrors)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    validateField(name, value)
  }

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/contacts', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['contacts'])
      toast.success('Contact created successfully')
      onClose()
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create contact'),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate all fields
    validateField('name', formData.name)
    validateField('phoneNumber', formData.phoneNumber)
    if (formData.email) {
      validateField('email', formData.email)
    }

    // Check if there are any errors
    if (Object.keys(errors).length > 0) {
      return
    }

    createMutation.mutate(formData)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Create Contact</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              onBlur={(e) => validateField('name', e.target.value)}
              className={`input ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter contact name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phoneNumber"
              required
              value={formData.phoneNumber}
              onChange={handleChange}
              onBlur={(e) => validateField('phoneNumber', e.target.value)}
              className={`input ${errors.phoneNumber ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter phone number"
            />
            {errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={(e) => validateField('email', e.target.value)}
              className={`input ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter email address (optional)"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <select
              multiple
              value={formData.tags}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tags: Array.from(e.target.selectedOptions, (option) => option.value),
                })
              }
              className="input min-h-[100px]"
            >
              {tags.map((tag) => (
                <option key={tag._id} value={tag._id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">Hold Ctrl/Cmd to select multiple tags</p>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button 
              type="submit" 
              className="flex-1 btn btn-primary" 
              disabled={createMutation.isPending || Object.keys(errors).length > 0}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Contact'}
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

function EditContactModal({ contact, onClose, tags }) {
  const [formData, setFormData] = useState({
    name: contact.name || '',
    phoneNumber: contact.phoneNumber || '',
    email: contact.email || '',
    tags: contact.tags?.map(t => t._id || t) || [],
    isActive: contact.isActive !== undefined ? contact.isActive : true,
  })
  const [errors, setErrors] = useState({})
  const queryClient = useQueryClient()

  const validateField = (name, value) => {
    const newErrors = { ...errors }
    
    switch (name) {
      case 'name':
        if (!value.trim()) {
          newErrors.name = 'Name is required'
        } else if (value.trim().length < 2) {
          newErrors.name = 'Name must be at least 2 characters'
        } else {
          delete newErrors.name
        }
        break
      case 'phoneNumber':
        if (!value.trim()) {
          newErrors.phoneNumber = 'Phone number is required'
        } else if (!/^[0-9+\s-()]+$/.test(value)) {
          newErrors.phoneNumber = 'Invalid phone number format'
        } else {
          delete newErrors.phoneNumber
        }
        break
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors.email = 'Invalid email format'
        } else {
          delete newErrors.email
        }
        break
    }
    
    setErrors(newErrors)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({ 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    })
    if (type !== 'checkbox') {
      validateField(name, value)
    }
  }

  const updateMutation = useMutation({
    mutationFn: (data) => api.put(`/contacts/${contact._id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['contacts'])
      toast.success('Contact updated successfully')
      onClose()
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to update contact'),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate all fields
    validateField('name', formData.name)
    validateField('phoneNumber', formData.phoneNumber)
    if (formData.email) {
      validateField('email', formData.email)
    }

    // Check if there are any errors
    if (Object.keys(errors).length > 0) {
      return
    }

    updateMutation.mutate(formData)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Edit Contact</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              onBlur={(e) => validateField('name', e.target.value)}
              className={`input ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter contact name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phoneNumber"
              required
              value={formData.phoneNumber}
              onChange={handleChange}
              onBlur={(e) => validateField('phoneNumber', e.target.value)}
              className={`input ${errors.phoneNumber ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter phone number"
            />
            {errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={(e) => validateField('email', e.target.value)}
              className={`input ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter email address (optional)"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <select
              multiple
              value={formData.tags}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tags: Array.from(e.target.selectedOptions, (option) => option.value),
                })
              }
              className="input min-h-[100px]"
            >
              {tags.map((tag) => (
                <option key={tag._id} value={tag._id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">Hold Ctrl/Cmd to select multiple tags</p>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="isActive"
              id="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isActive" className="ml-2 text-sm font-medium text-gray-700">
              Active Contact
            </label>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button 
              type="submit" 
              className="flex-1 btn btn-primary" 
              disabled={updateMutation.isPending || Object.keys(errors).length > 0}
            >
              {updateMutation.isPending ? 'Updating...' : 'Update Contact'}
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
