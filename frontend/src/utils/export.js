/**
 * Export data to CSV
 */
export function exportToCSV(data, filename = 'export.csv', headers = null) {
  if (!data || data.length === 0) {
    console.warn('No data to export')
    return
  }

  // Get headers from first object if not provided
  const csvHeaders = headers || Object.keys(data[0])
  
  // Create CSV content
  const csvContent = [
    // Headers
    csvHeaders.join(','),
    // Data rows
    ...data.map(row => 
      csvHeaders.map(header => {
        const value = row[header] || ''
        // Escape commas and quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return value
      }).join(',')
    )
  ].join('\n')

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Export data to Excel (CSV format with .xlsx extension)
 */
export function exportToExcel(data, filename = 'export.xlsx', headers = null) {
  // For now, we'll use CSV format
  // For true Excel format, you'd need a library like xlsx
  exportToCSV(data, filename.replace('.xlsx', '.csv'), headers)
}

/**
 * Format data for export
 */
export function formatDataForExport(data, fields) {
  return data.map(item => {
    const formatted = {}
    fields.forEach(field => {
      if (typeof field === 'string') {
        formatted[field] = item[field] || ''
      } else if (typeof field === 'object') {
        // { key: 'displayName', value: (item) => item.someField }
        formatted[field.key] = field.value(item)
      }
    })
    return formatted
  })
}
