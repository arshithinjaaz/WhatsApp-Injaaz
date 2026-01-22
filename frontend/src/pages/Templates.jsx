import { useState } from 'react'
import { Plus, FileText, Edit, Trash2 } from 'lucide-react'

export default function Templates() {
  const [templates] = useState([
    {
      id: 1,
      name: 'Welcome Message',
      category: 'Utility',
      content: 'Hello! Welcome to our service...',
      status: 'Approved',
    },
    {
      id: 2,
      name: 'Order Confirmation',
      category: 'Service',
      content: 'Your order has been confirmed...',
      status: 'Pending',
    },
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Message Templates</h1>
          <p className="text-gray-600 mt-1">Manage WhatsApp message templates</p>
        </div>
        <button className="btn btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Create Template</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <div key={template.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{template.category}</p>
              </div>
              <div className="flex space-x-2">
                <button className="p-1 text-gray-600 hover:text-primary-600">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="p-1 text-gray-600 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-4 line-clamp-3">{template.content}</p>
            <div className="flex items-center justify-between">
              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  template.status === 'Approved'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}
              >
                {template.status}
              </span>
              <FileText className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
