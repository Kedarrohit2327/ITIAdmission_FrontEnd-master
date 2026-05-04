import { useState, useEffect, useRef } from 'react'
import { Search, Download, ChevronUp, ChevronDown } from 'lucide-react'
import Swal from 'sweetalert2'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const FilteredTableComponent = ({
  data = [],
  columns = [],
  loading = false,
  filterColumns = [],
  searchable = true,
  sortable = true,
  exportable = true,
  onRowChange = null,
  customButtons = [],
  className = '',
  title = '',
  showSearch = true,
  searchPosition = 'right', // 'left' or 'right'
  showExport = true,
  showExcelTemplate = false,
  exportFileName = 'data_export',
  onExportFilter = null,
  renderCell = null,
  tableId = 'filtered-table',
  maxHeight = '400px',
  stickyHeader = true,
  downloadCSV = null,
  downloadPDF = null,
  downloadTemplate = null,
  showExcel = true,
  showPDF = true,
  emptyStateMessage = 'No Data Found',
  emptyStateSubMessage = '',
  customFooter = null,
  showCheckbox = false,
  onSelectionChange = null,
  isRowSelectable = null,
  // New prop for grouped headers
  groupedHeaders = []
}) => {
  const [selectedRows, setSelectedRows] = useState([])
  const [filteredData, setFilteredData] = useState(data)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const [columnFilters, setColumnFilters] = useState({})
  const [hoveredFilter, setHoveredFilter] = useState(null)
  const tableRef = useRef()
  const filterTimeoutRef = useRef({})
  const [filterSearchText, setFilterSearchText] = useState({})

  useEffect(() => {
    applyFilters()
  }, [data, searchTerm, sortConfig, columnFilters])

  const handleFilterMouseEnter = columnKey => {
    if (filterTimeoutRef.current[columnKey]) {
      clearTimeout(filterTimeoutRef.current[columnKey])
    }
    filterTimeoutRef.current[columnKey] = setTimeout(() => {
      setHoveredFilter(columnKey)
    }, 10)
  }

  const handleSelectAll = checked => {
    const selectableIndices = filteredData
      .map((item, i) => ({ item, i }))
      .filter(({ item }) => !isRowSelectable || isRowSelectable(item))
      .map(({ i }) => i)
    const newSelected = checked ? selectableIndices : []
    setSelectedRows(newSelected)
    onSelectionChange?.(checked ? newSelected.map(i => filteredData[i]) : [])
  }

  const handleSelectRow = (rowIndex, checked) => {
    const newSelected = checked
      ? [...selectedRows, rowIndex]
      : selectedRows.filter(i => i !== rowIndex)
    setSelectedRows(newSelected)
    onSelectionChange?.(newSelected.map(i => filteredData[i]))
  }

  const handleFilterMouseLeave = columnKey => {
    if (filterTimeoutRef.current[columnKey]) {
      clearTimeout(filterTimeoutRef.current[columnKey])
    }
    filterTimeoutRef.current[columnKey] = setTimeout(() => {
      setHoveredFilter(null)
    }, 200)
  }

  const handleDropdownMouseEnter = columnKey => {
    if (filterTimeoutRef.current[columnKey]) {
      clearTimeout(filterTimeoutRef.current[columnKey])
    }
    setHoveredFilter(columnKey)
  }

  const applyFilters = () => {
    let filtered = [...data]

    if (searchTerm && searchable) {
      filtered = filtered.filter(item =>
        Object.values(item).some(value =>
          value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    Object.keys(columnFilters).forEach(columnKey => {
      const filterValue = columnFilters[columnKey]
      if (filterValue && filterValue.length > 0) {
        filtered = filtered.filter(item =>
          filterValue.includes(item[columnKey])
        )
      }
    })

    if (sortConfig.key && sortable) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key]
        const bValue = b[sortConfig.key]
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
      })
    }

    setFilteredData(filtered)
  }

  const handleSort = columnKey => {
    if (!sortable) return
    setSortConfig(prevConfig => ({
      key: columnKey,
      direction:
        prevConfig.key === columnKey && prevConfig.direction === 'asc'
          ? 'desc'
          : 'asc'
    }))
  }

  const handleColumnFilter = (columnKey, value, checked) => {
    setColumnFilters(prev => {
      const currentFilters = prev[columnKey] || []
      const newFilters = checked
        ? [...currentFilters, value]
        : currentFilters.filter(item => item !== value)
      return { ...prev, [columnKey]: newFilters }
    })
  }

  const getUniqueColumnValues = columnKey => {
    return [...new Set(data.map(item => item[columnKey]).filter(Boolean))]
  }

  const renderCellContent = (item, column, rowIndex) => {
    if (renderCell && typeof renderCell === 'function') {
      const customContent = renderCell(item, column, rowIndex)
      if (customContent !== undefined) return customContent
    }

    const value = item[column.key]

    if (column.type === 'input') {
      return (
        <input
          type={column.inputType || 'text'}
          min={column.min || 0}
          step={column.step || 1}
          value={value || ''}
          onChange={e => {
            if (onRowChange && typeof onRowChange === 'function') {
              onRowChange(item.id || rowIndex, column.key, e.target.value)
            }
          }}
          className={`w-full px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-1 focus:ring-green-500 ${
            column.className || ''
          }`}
          placeholder={column.placeholder || '0'}
        />
      )
    }

    if (column.type === 'link') {
      return (
        <a
          href={column.linkUrl ? column.linkUrl(item) : item[column.key]}
          target='_blank'
          rel='noopener noreferrer'
          className='text-blue-600 hover:text-blue-800 hover:underline'
        >
          {value}
        </a>
      )
    }

    if (column.type === 'currency') {
      return typeof value === 'number' ? value.toLocaleString() : value
    }

    return value
  }

  const defaultDownloadExcel = () => {
    try {
      if (filteredData.length === 0) {
        Swal.fire({
          icon: 'warning',
          title: 'No Data',
          text: 'No data available to export.'
        })
        return
      }

      const REMARK_MAP = {
        1: 'Available in Institute',
        2: 'Available with MoU Partner',
        3: 'Available with Allied Course'
      }

      const exportColumns = columns.filter(c => !c.excludeFromExport)
      const headers = exportColumns.map(c => c.header)
      const keys = exportColumns.map(c => c.key)

      const rows = filteredData.map(row =>
        keys.map(key => {
          // Special computed columns
          if (key === 'Availability') {
            const availableQty = Number(row.AvailableEquipments) || 0
            const requiredQty = Number(row.RequiredEquipmentForTotalUnits) || 0
            return availableQty - requiredQty
          }
          if (key === 'Remark') {
            const r = row.Remark
            if (r === '' || r === -1 || r === undefined || r === null) return ''
            return REMARK_MAP[r] || r
          }

          const val = row[key]
          if (val === true) return 'YES'
          if (val === false) return 'NO'
          return val !== undefined && val !== null ? val : ''
        })
      )

      const worksheetData = [headers, ...rows]
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
      const excelBuffer = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array'
      })
      const blob = new Blob([excelBuffer], { type: 'application/octet-stream' })
      saveAs(blob, `${exportFileName || 'data_export'}.xlsx`)
    } catch (error) {
      console.error('Excel Export Error:', error)
      Swal.fire({
        icon: 'error',
        title: 'Export Failed',
        text: 'An error occurred while exporting to Excel.'
      })
    }
  }

  const defaultDownloadPDF = () => {
    try {
      if (filteredData.length === 0) {
        Swal.fire({
          icon: 'warning',
          title: 'No Data',
          text: 'No data available to export.'
        })
        return
      }

      const doc = new jsPDF('l', 'mm', 'a4')

      if (title) {
        doc.setFontSize(16)
        doc.text(title, 14, 15)
      }

      const exportColumns = columns.filter(c => !c.excludeFromExport)
      const headers = [exportColumns.map(c => c.header)]
      const keys = exportColumns.map(c => c.key)
      const rows = filteredData.map(row =>
        keys.map(key => {
          const value = row[key]
          if (value === null || value === undefined) return ''
          if (typeof value === 'object') return JSON.stringify(value)
          return String(value)
        })
      )

      autoTable(doc, {
        head: headers,
        body: rows,
        startY: title ? 22 : 15,
        theme: 'grid',
        styles: {
          fontSize: 7,
          cellPadding: 1,
          overflow: 'linebreak',
          cellWidth: 'wrap'
        },
        headStyles: {
          fillColor: [66, 139, 202],
          textColor: 255,
          fontStyle: 'bold'
        },
        margin: { top: 15 },
        didDrawPage: function (data) {
          const pageCount = doc.internal.getNumberOfPages()
          doc.setFontSize(8)
          doc.text(
            `Page ${data.pageNumber} of ${pageCount}`,
            doc.internal.pageSize.getWidth() / 2,
            doc.internal.pageSize.getHeight() - 10,
            { align: 'center' }
          )
        }
      })

      doc.save(`${exportFileName || 'data_export'}.pdf`)
    } catch (error) {
      console.error('PDF Export Error:', error)
      Swal.fire({
        icon: 'error',
        title: 'Export Failed',
        text: `An error occurred while exporting to PDF: ${error.message}`
      })
    }
  }

  const defaultDownloadTemplate = () => {
    try {
      const REMARK_MAP = {
        1: 'Available in Institute',
        2: 'Available with MoU Partner',
        3: 'Available with Allied Course'
      }

      const exportColumns = columns.filter(c => !c.excludeFromExport)
      const headers = exportColumns.map(c => c.header)
      const keys = exportColumns.map(c => c.key)

      const rows = data.map(row =>
        keys.map(key => {
          // Compute availability if requested in template
          if (key === 'Availability') {
            const availableQty = Number(row.AvailableEquipments) || 0
            const requiredQty = Number(row.RequiredEquipmentForTotalUnits) || 0
            return availableQty - requiredQty
          }
          if (key === 'Remark') {
            const r = row.Remark
            if (r === '' || r === -1 || r === undefined || r === null) return ''
            return REMARK_MAP[r] || r
          }

          const value = row[key]

          if (value === true) return 'YES'
          if (value === false) return 'NO'

          return value !== undefined && value !== null ? value : ''
        })
      )
      const worksheetData = [headers, ...rows]
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
      const excelBuffer = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array'
      })
      const blob = new Blob([excelBuffer], { type: 'application/octet-stream' })
      saveAs(blob, `${exportFileName || 'data_export'}_template.xlsx`)
    } catch (error) {
      console.error('Excel Template Export Error:', error)
      Swal.fire({
        icon: 'error',
        title: 'Export Failed',
        text: 'An error occurred while exporting template.'
      })
    }
  }

  const handleExcelClick = () => {
    if (downloadCSV && typeof downloadCSV === 'function') {
      downloadCSV()
    } else {
      defaultDownloadExcel()
    }
  }

  const handlePDFClick = () => {
    if (downloadPDF && typeof downloadPDF === 'function') {
      downloadPDF()
    } else {
      defaultDownloadPDF()
    }
  }

  const handleTemplateClick = () => {
    if (downloadTemplate && typeof downloadTemplate === 'function') {
      downloadTemplate()
    } else {
      defaultDownloadTemplate()
    }
  }

  return (
    <div className={`filtered-table-component ${className}`}>
      {/* Header Controls */}
      <div className='mb-4 flex gap-4 items-center justify-between flex-wrap'>
        {/* Custom Buttons */}
        {customButtons && customButtons.length > 0 && (
          <div className="flex items-center space-x-2">
            {customButtons.map((button, index) => (
              <button
                key={index}
                onClick={button.onClick}
                className={button.className || 'px-3 py-1 bg-gray-200 rounded-md hover:bg-gray-300 transition'}
              >
                {button.label}
              </button>
            ))}
          </div>
        )}

        {/* optionally render search on left */}
        {searchPosition === 'left' && showSearch && searchable && (
          <div className='flex items-center gap-2'>
            <Search className='w-4 h-4 text-gray-500' />
            <input
              type='text'
              placeholder='Search...'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className='px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64'
            />
          </div>
        )}

        {showExport && exportable && (
          <div className='flex items-center space-x-2'>
            <div className='flex border rounded-md overflow-hidden'>
              {showExcel && (
                <button
                  onClick={handleExcelClick}
                  className='bg-green-600 text-white px-3 py-1 text-sm font-semibold hover:bg-green-700 transition-colors'
                >
                  Excel
                </button>
              )}
              {showPDF && (
                <button
                  onClick={handlePDFClick}
                  className='bg-sky-700 text-white px-3 py-1 text-sm font-semibold hover:bg-sky-800 transition-colors'
                >
                  PDF
                </button>
              )}
            </div>
          </div>
        )}

        {showExcelTemplate && (
          <button
            onClick={handleTemplateClick}
            className='flex items-center bg-yellow-200 font-semibold px-3 py-1 border border-yellow-300 rounded-md hover:bg-yellow-300 transition'
          >
            <Download className='w-4 h-4 mr-1 text-yellow-600' />
            Download Excel Template
          </button>
        )}

        {searchPosition === 'right' && showSearch && searchable && (
          <div className='flex items-center gap-2'>
            <Search className='w-4 h-4 text-gray-500' />
            <input
              type='text'
              placeholder='Search...'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className='px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64'
            />
          </div>
        )}
      </div>

      {/* change*/}
      {loading && (
        <div className="text-center py-4">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      )}

      {/*change */}
      {!loading && (
        <div className='border border-gray-300 rounded-lg overflow-hidden'>
          <div className='overflow-auto' style={{ maxHeight: maxHeight }}>
            <table
              ref={tableRef}
              id={tableId}
              className='min-w-full border-collapse text-sm'
              style={{ tableLayout: 'fixed' }}
            >
              <thead className={stickyHeader ? 'sticky top-0 bg-white z-5' : 'bg-white'}>
                {/* Grouped Headers - All in one row */}
                {groupedHeaders && groupedHeaders.length > 0 && (
                  <tr>
                    {groupedHeaders.map((group, index) => {
                      // Handle both formats
                      if (group.columns) {
                        // New format with columns array - flatten it
                        return group.columns.map((col, colIndex) => (
                          <th
                            key={`group-${index}-${colIndex}`}
                            colSpan={col.colSpan || 1}
                            className={`border border-gray-300 px-2 py-2 bg-gray-200 text-center font-bold ${col.className || ''}`}
                          >
                            {col.header}
                          </th>
                        ));
                      } else {
                        // Old simple format with title and colSpan
                        return (
                          <th
                            key={`group-${index}`}
                            colSpan={group.colSpan || 1}
                            className={`border border-gray-300 px-2 py-2 bg-gray-200 text-center font-bold ${group.className || ''}`}
                          >
                            {group.title || group.header}
                          </th>
                        );
                      }
                    })}
                  </tr>
                )}
                
                {/* Main Headers */}
                <tr>
                  {columns.map(column => (
                    <th
                      key={column.key}
                      className={`border border-gray-300 px-2 py-2 bg-gray-100 ${
                        column.headerClassName || 'text-center'
                      } relative`}
                      style={{ width: column.width || 'auto' }}
                    >
                      <div className='flex items-center justify-between gap-1'>
                        <span
                          className={
                            sortable && column.sortable !== false
                              ? 'cursor-pointer hover:text-blue-600 flex-1'
                              : 'flex-1'
                          }
                          onClick={() =>
                            column.sortable !== false && handleSort(column.key)
                          }
                        >
                          {column.header}
                        </span>

                        <div className='flex items-center gap-1'>
                          {sortable && column.sortable !== false && (
                            <div className='flex flex-col'>
                              <ChevronUp
                                className={`w-3 h-3 cursor-pointer ${
                                  sortConfig.key === column.key &&
                                  sortConfig.direction === 'asc'
                                    ? 'text-blue-600'
                                    : 'text-gray-400'
                                }`}
                                onClick={() => handleSort(column.key)}
                              />
                              <ChevronDown
                                className={`w-3 h-3 cursor-pointer -mt-1 ${
                                  sortConfig.key === column.key &&
                                  sortConfig.direction === 'desc'
                                    ? 'text-blue-600'
                                    : 'text-gray-400'
                                }`}
                                onClick={() => handleSort(column.key)}
                              />
                            </div>
                          )}

                          {filterColumns.includes(column.key) && (
                            <div
                              onMouseEnter={() =>
                                handleFilterMouseEnter(column.key)
                              }
                              onMouseLeave={() =>
                                handleFilterMouseLeave(column.key)
                              }
                              className='relative'
                            >
                              <button className='text-blue-600 hover:text-blue-800'>
                                <Search className='w-3 h-3' />
                              </button>

                              {hoveredFilter === column.key && (
                                <div
                                  onMouseEnter={() =>
                                    handleDropdownMouseEnter(column.key)
                                  }
                                  onMouseLeave={() =>
                                    handleFilterMouseLeave(column.key)
                                  }
                                  className='absolute z-10 mt-1 w-48 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto left-0'
                                >
                                  <div className='p-1 border-b border-gray-200'>
                                    <input
                                      type='text'
                                      placeholder='Search...'
                                      className='w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500'
                                      value={filterSearchText[column.key] || ''}
                                      onChange={e =>
                                        setFilterSearchText(prev => ({
                                          ...prev,
                                          [column.key]: e.target.value
                                        }))
                                      }
                                      onClick={e => e.stopPropagation()}
                                    />
                                  </div>

                                  {getUniqueColumnValues(column.key)
                                    .filter(value => {
                                      const term = (
                                        filterSearchText[column.key] || ''
                                      ).toLowerCase()
                                      if (!term) return true
                                      return value
                                        ?.toString()
                                        .toLowerCase()
                                        .includes(term)
                                    })
                                    .map(value => (
                                      <label
                                        key={value}
                                        className='flex items-center px-2 py-1 hover:bg-gray-100 cursor-pointer'
                                      >
                                        <input
                                          type='checkbox'
                                          checked={(
                                            columnFilters[column.key] || []
                                          ).includes(value)}
                                          onChange={e =>
                                            handleColumnFilter(
                                              column.key,
                                              value,
                                              e.target.checked
                                            )
                                          }
                                          className='mr-2'
                                        />
                                        <span className='text-xs text-left'>
                                          {value}
                                        </span>
                                      </label>
                                    ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </th>
                  ))}

                  {showCheckbox && (
                    <th
                      className='border border-gray-300 px-2 py-2 bg-gray-100 text-center'
                      style={{ width: '40px' }}
                    >
                      <input
                        type='checkbox'
                        checked={(() => {
                          const selectableIndices = filteredData
                            .map((item, i) => ({ item, i }))
                            .filter(
                              ({ item }) =>
                                !isRowSelectable || isRowSelectable(item)
                            )
                            .map(({ i }) => i)

                          return (
                            selectableIndices.length > 0 &&
                            selectableIndices.every(i => selectedRows.includes(i))
                          )
                        })()}
                        onChange={e => handleSelectAll(e.target.checked)}
                        className='cursor-pointer'
                      />
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length + (showCheckbox ? 1 : 0)}
                      className='border border-gray-300 px-4 py-8 text-center'
                    >
                      <div className='flex flex-col items-center justify-center text-gray-500'>
                        <p className='text-base font-medium mb-1'>
                          {emptyStateMessage}
                        </p>
                        {emptyStateSubMessage && (
                          <p className='text-sm text-gray-400'>
                            {emptyStateSubMessage}
                          </p>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item, rowIndex) => (
                    <tr key={item.id || rowIndex} className='hover:bg-gray-50'>
                      {columns.map(column => (
                        <td
                          key={column.key}
                          className={`border border-gray-300 px-2 py-2 ${
                            column.className || ''
                          }`}
                          style={{ width: column.width || 'auto' }}
                        >
                          {renderCellContent(item, column, rowIndex)}
                        </td>
                      ))}
                      {showCheckbox && (
                        <td
                          className='border border-gray-300 px-2 py-2 text-center'
                          style={{ width: '40px' }}
                        >
                          {!isRowSelectable || isRowSelectable(item) ? (
                            <input
                              type='checkbox'
                              checked={selectedRows.includes(rowIndex)}
                              onChange={e =>
                                handleSelectRow(rowIndex, e.target.checked)
                              }
                              className='cursor-pointer'
                            />
                          ) : (
                            <input
                              type='checkbox'
                              disabled
                              className='cursor-not-allowed opacity-30'
                            />
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
                {/*table footer */}
                {customFooter && <>{customFooter}</>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Data Info */}
      <div className='mt-4 text-sm text-gray-600'>
        Showing {filteredData.length} of {data.length} entries
        {searchTerm && ` (filtered by: "${searchTerm}")`}
      </div>
    </div>
  )
}

export default FilteredTableComponent

