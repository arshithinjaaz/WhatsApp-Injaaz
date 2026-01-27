import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { CheckCircle, XCircle, AlertCircle, Loader } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MetaConnectionStatus() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['whatsapp-connection'],
    queryFn: async () => {
      try {
        const response = await api.get('/health/whatsapp/test')
        return response.data
      } catch (error) {
        // Handle 400 responses - they contain error details, not actual errors
        if (error.response?.status === 400 && error.response?.data) {
          return error.response.data
        }
        // For other errors, return a generic failure
        return {
          success: false,
          data: {
            connected: false,
            error: error.message || 'Connection test failed',
            message: 'Failed to test connection'
          }
        }
      }
    },
    refetchInterval: 60000, // Check every minute
    retry: false
  })

  const handleTestConnection = async () => {
    try {
      await refetch()
      toast.success('Connection status updated')
    } catch (error) {
      toast.error('Failed to test connection')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <Loader className="w-4 h-4 animate-spin" />
        <span>Checking connection...</span>
      </div>
    )
  }

  const isConnected = data?.success && data?.data?.connected
  const mode = data?.data?.mode || 'unknown'
  const error = data?.data?.error

  return (
    <div className="flex items-center space-x-3">
      <button
        onClick={handleTestConnection}
        className="flex items-center space-x-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors hover:bg-gray-50"
        title="Click to test Meta WhatsApp API connection"
      >
        {isConnected ? (
          <>
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-green-700">Meta Connected</span>
          </>
        ) : mode === 'test' ? (
          <>
            <AlertCircle className="w-4 h-4 text-yellow-600" />
            <span className="text-yellow-700">Test Mode</span>
          </>
        ) : (
          <>
            <XCircle className="w-4 h-4 text-red-600" />
            <span className="text-red-700">Not Connected</span>
          </>
        )}
      </button>
      
      {error && (
        <div className="text-xs text-red-600 max-w-xs" title={data?.data?.hint || error}>
          <div className="font-medium">{data?.data?.message || 'Connection Error'}</div>
          {data?.data?.hint && (
            <div className="text-gray-600 mt-1">{data.data.hint}</div>
          )}
          {data?.data?.errorCode && (
            <div className="text-gray-500 mt-1 text-[10px]">Error Code: {data.data.errorCode}</div>
          )}
        </div>
      )}
    </div>
  )
}
