import { useState, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  Upload, 
  X, 
  FileText, 
  Download, 
  CheckCircle, 
  AlertCircle,
  Users,
  AlertTriangle
} from 'lucide-react'
import { importApi, api } from '../services/api'
import toast from 'react-hot-toast'

export default function ContactImport({ onClose, onSuccess }) {
  const queryClient = useQueryClient()
  const fileInputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [selectedTags, setSelectedTags] = useState([])
  const [options, setOptions] = useState({
    skipDuplicates: true,
    updateExisting: false
  })

  // Fetch tags
  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: async () => {
      const response = await api.get('/tags')
      return response.data.data
    }
  })

  // Preview mutation
  const previewMutation = useMutation({
    mutationFn: (file) => importApi.preview(file),
    onSuccess: (response) => {
      setPreview(response.data.data)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to preview file')
    }
  })

  // Import mutation
  const importMutation = useMutation({
    mutationFn: ({ file, options }) => importApi.import(file, options),
    onSuccess: (response) => {
      toast.success(response.data.message)
      queryClient.invalidateQueries(['contacts'])
      onSuccess?.(response.data.data)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Import failed')
    }
  })

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setPreview(null)
      previewMutation.mutate(selectedFile)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile)
      setPreview(null)
      previewMutation.mutate(droppedFile)
    } else {
      toast.error('Please upload a CSV file')
    }
  }

  const handleImport = () => {
    if (!file) return
    importMutation.mutate({
      file,
      options: {
        ...options,
        tagIds: selectedTags
      }
    })
  }

  const downloadTemplate = async () => {
    try {
      const response = await importApi.getTemplate()
      const url = window.URL.createObjectURL(response.data)
      const a = document.createElement('a')
      a.href = url
      a.download = 'contacts_template.csv'
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      toast.error('Failed to download template')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">Import Contacts</h2>
            <p className="text-sm text-gray-500 mt-1">Upload a CSV file to import contacts</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Download Template */}
          <div className="mb-6">
            <button
              onClick={downloadTemplate}
              className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV template</span>
            </button>
          </div>

          {/* File Upload */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${file ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'}
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileText className="w-8 h-8 text-primary-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setFile(null)
                    setPreview(null)
                  }}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">
                  Drag and drop your CSV file here, or click to browse
                </p>
                <p className="text-sm text-gray-500">Maximum file size: 5MB</p>
              </>
            )}
          </div>

          {/* Preview Loading */}
          {previewMutation.isPending && (
            <div className="mt-6 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto"></div>
              <p className="text-gray-600 mt-2">Analyzing file...</p>
            </div>
          )}

          {/* Preview Results */}
          {preview && (
            <div className="mt-6 space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <Users className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                  <p className="text-2xl font-semibold">{preview.totalRows}</p>
                  <p className="text-sm text-gray-500">Total Rows</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-semibold text-green-700">{preview.validation.valid}</p>
                  <p className="text-sm text-gray-500">Ready to Import</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg text-center">
                  <AlertTriangle className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                  <p className="text-2xl font-semibold text-yellow-700">
                    {preview.validation.duplicates + preview.validation.invalid}
                  </p>
                  <p className="text-sm text-gray-500">Duplicates/Invalid</p>
                </div>
              </div>

              {/* Columns Found */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Columns Found:</p>
                <div className="flex flex-wrap gap-2">
                  {preview.columns.map((col) => (
                    <span key={col} className="px-2 py-1 bg-gray-100 rounded text-sm">
                      {col}
                    </span>
                  ))}
                </div>
              </div>

              {/* Sample Data */}
              {preview.sample.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Sample Data:</p>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          {preview.columns.map((col) => (
                            <th key={col} className="px-3 py-2 text-left font-medium text-gray-600">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {preview.sample.map((row, i) => (
                          <tr key={i} className="border-t">
                            {preview.columns.map((col) => (
                              <td key={col} className="px-3 py-2 text-gray-900">
                                {row[col] || '-'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Errors */}
              {preview.validation.errors.length > 0 && (
                <div className="p-4 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2 text-red-700 mb-2">
                    <AlertCircle className="w-5 h-5" />
                    <p className="font-medium">Issues Found</p>
                  </div>
                  <ul className="text-sm text-red-600 space-y-1">
                    {preview.validation.errors.map((err, i) => (
                      <li key={i}>Row {err.row}: {err.error}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Import Options */}
              <div className="p-4 bg-gray-50 rounded-lg space-y-4">
                <h4 className="font-medium text-gray-900">Import Options</h4>
                
                {/* Tags */}
                {tagsData?.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Add Tags to Imported Contacts
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {tagsData.map((tag) => (
                        <button
                          key={tag._id}
                          onClick={() => {
                            setSelectedTags(prev =>
                              prev.includes(tag._id)
                                ? prev.filter(t => t !== tag._id)
                                : [...prev, tag._id]
                            )
                          }}
                          className={`px-3 py-1 rounded-full text-sm transition-colors ${
                            selectedTags.includes(tag._id)
                              ? 'bg-primary-100 text-primary-700 border-2 border-primary-500'
                              : 'bg-gray-100 text-gray-700 border-2 border-transparent'
                          }`}
                        >
                          {tag.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Duplicate Handling */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={options.skipDuplicates}
                      onChange={(e) => setOptions({ ...options, skipDuplicates: e.target.checked })}
                      className="rounded border-gray-300 text-primary-600"
                    />
                    <span className="text-sm">Skip duplicate phone numbers</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={options.updateExisting}
                      onChange={(e) => setOptions({ ...options, updateExisting: e.target.checked })}
                      className="rounded border-gray-300 text-primary-600"
                    />
                    <span className="text-sm">Update existing contacts with new data</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={!preview || preview.validation.valid === 0 || importMutation.isPending}
            className="btn btn-primary"
          >
            {importMutation.isPending ? 'Importing...' : `Import ${preview?.validation.valid || 0} Contacts`}
          </button>
        </div>
      </div>
    </div>
  )
}
