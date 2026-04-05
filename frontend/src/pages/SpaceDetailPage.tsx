import { useParams, useNavigate } from 'react-router-dom'
import { useState, useCallback, useRef, useMemo, useEffect } from 'react'
import { AgGridReact } from 'ag-grid-react'
import type { ColDef, GridReadyEvent, CellValueChangedEvent, GridApi, ICellRendererParams } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'
import {
  Plus, Download, Upload, Settings2, Search, Trash2,
  Check, Loader2, AlertCircle, ChevronRight, Filter, X,
  Info,
} from 'lucide-react'
import { spaces, rowsBySpace, currentUser } from '../data/mockData'
import { ConfigRow, ColumnDefinition } from '../types'
import { formatDistanceToNow } from 'date-fns'

// ── Cell renderers ────────────────────────────────────────────────────────────

function StatusBadge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    'Active':       'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Inactive':     'bg-gray-100 text-gray-600 border-gray-200',
    'Under Review': 'bg-amber-100 text-amber-700 border-amber-200',
    'Tier 1':       'bg-brand-100 text-brand-700 border-brand-200',
    'Tier 2':       'bg-violet-100 text-violet-700 border-violet-200',
    'Tier 3':       'bg-gray-100 text-gray-600 border-gray-200',
  }
  const cls = colors[value] ?? 'bg-gray-100 text-gray-600 border-gray-200'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {value}
    </span>
  )
}

function DeleteCellRenderer(props: ICellRendererParams & { onDelete: (id: string) => void }) {
  return (
    <button
      onClick={() => props.onDelete(props.data.id)}
      className="opacity-0 group-hover/row:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
      title="Delete row"
    >
      <Trash2 size={13} />
    </button>
  )
}

// ── Save status indicator ─────────────────────────────────────────────────────

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === 'idle') return null
  return (
    <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg ${
      status === 'saving' ? 'text-blue-600 bg-blue-50' :
      status === 'saved'  ? 'text-emerald-600 bg-emerald-50' :
      'text-red-600 bg-red-50'
    }`}>
      {status === 'saving' && <Loader2 size={12} className="animate-spin" />}
      {status === 'saved'  && <Check size={12} />}
      {status === 'error'  && <AlertCircle size={12} />}
      {status === 'saving' ? 'Saving…' : status === 'saved' ? 'All changes saved' : 'Save failed'}
    </div>
  )
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function SpaceDetailPage() {
  const { spaceSlug } = useParams<{ spaceSlug: string }>()
  const navigate = useNavigate()

  const space = spaces.find(s => s.slug === spaceSlug)

  const [rows, setRows] = useState<ConfigRow[]>(() => {
    const initial = rowsBySpace[space?.id ?? ''] ?? []
    return initial.map(r => ({ ...r }))
  })
  const [searchText, setSearchText]     = useState('')
  const [saveStatus, setSaveStatus]     = useState<SaveStatus>('idle')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [showImportTip, setShowImportTip] = useState(false)
  const gridApiRef = useRef<GridApi | null>(null)
  const saveTimer  = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Reset rows when space changes
  useEffect(() => {
    if (space) {
      setRows((rowsBySpace[space.id] ?? []).map(r => ({ ...r })))
    }
  }, [space?.id])

  if (!space || !space.activeSchema) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <div className="text-center">
          <AlertCircle size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="font-medium text-gray-600">Config space not found</p>
          <button onClick={() => navigate('/dashboard')} className="mt-3 text-brand-600 text-sm hover:underline">
            ← Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const schema = space.activeSchema

  // ── Column definitions ────────────────────────────────────────────────────

  const colDefs = useMemo((): ColDef[] => {
    const defs: ColDef[] = [
      {
        headerName: '#',
        valueGetter: params => (params.node?.rowIndex ?? 0) + 1,
        width: 52,
        minWidth: 52,
        maxWidth: 52,
        pinned: 'left',
        editable: false,
        resizable: false,
        sortable: false,
        cellStyle: { color: '#94a3b8', fontSize: '12px', justifyContent: 'center' },
        headerClass: 'text-center',
      },
    ]

    schema.columns.forEach((col: ColumnDefinition) => {
      const base: ColDef = {
        field: col.key,
        headerName: col.label + (col.required ? ' *' : ''),
        width: col.width ?? 150,
        editable: true,
        resizable: true,
        sortable: true,
        filter: true,
        valueGetter: params => params.data?.data?.[col.key] ?? '',
        valueSetter: params => {
          params.data.data[col.key] = params.newValue
          return true
        },
      }

      if (col.type === 'select' && col.options) {
        base.cellEditor = 'agSelectCellEditor'
        base.cellEditorParams = { values: col.options }
        // Status-style badge for certain columns
        if (col.key === 'status' || col.key === 'tier') {
          base.cellRenderer = (params: ICellRendererParams) =>
            params.value ? <StatusBadge value={params.value} /> : null
        }
      } else if (col.type === 'number') {
        base.cellEditor = 'agNumberCellEditor'
        base.type = 'numericColumn'
        base.valueFormatter = params => {
          if (params.value == null || params.value === '') return ''
          const n = Number(params.value)
          if (isNaN(n)) return params.value
          return n.toLocaleString('en-IN')
        }
        base.cellStyle = { fontVariantNumeric: 'tabular-nums' }
      } else if (col.type === 'date') {
        base.cellEditor = 'agTextCellEditor'
      } else if (col.type === 'boolean') {
        base.cellEditor = 'agCheckboxCellEditor'
        base.cellRenderer = 'agCheckboxCellRenderer'
        base.width = col.width ?? 100
      }

      defs.push(base)
    })

    // Delete button column
    defs.push({
      headerName: '',
      field: '_delete',
      width: 52,
      minWidth: 52,
      maxWidth: 52,
      pinned: 'right',
      editable: false,
      sortable: false,
      resizable: false,
      cellRenderer: (params: ICellRendererParams) => (
        <DeleteCellRenderer {...params} onDelete={id => setDeleteConfirm(id)} />
      ),
      cellStyle: { overflow: 'visible' },
      headerClass: '',
    })

    return defs
  }, [schema])

  const defaultColDef: ColDef = {
    suppressMovable: false,
    suppressHeaderMenuButton: false,
  }

  // ── Handlers ──────────────────────────────────────────────────────────────

  const triggerSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    setSaveStatus('saving')
    saveTimer.current = setTimeout(() => {
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2500)
    }, 800)
  }, [])

  const onCellValueChanged = useCallback((_: CellValueChangedEvent) => {
    triggerSave()
  }, [triggerSave])

  const onGridReady = useCallback((e: GridReadyEvent) => {
    gridApiRef.current = e.api
  }, [])

  const addRow = useCallback(() => {
    const newRow: ConfigRow = {
      id: `new-${Date.now()}`,
      spaceId: space.id,
      schemaVersionId: schema.id,
      data: Object.fromEntries(schema.columns.map(c => [c.key, ''])),
      createdBy: currentUser.name,
      updatedBy: currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _isNew: true,
    }
    setRows(prev => [...prev, newRow])
    // Focus first editable cell of new row after render
    setTimeout(() => {
      const api = gridApiRef.current
      if (!api) return
      const lastIdx = rows.length  // new row is at this index
      api.startEditingCell({ rowIndex: lastIdx, colKey: schema.columns[0]?.key ?? '' })
      api.ensureIndexVisible(lastIdx)
    }, 50)
  }, [rows.length, space.id, schema])

  const deleteRow = useCallback((id: string) => {
    setRows(prev => prev.filter(r => r.id !== id))
    setDeleteConfirm(null)
    triggerSave()
  }, [triggerSave])

  // Filter logic
  const filteredRows = useMemo(() => {
    if (!searchText.trim()) return rows
    const q = searchText.toLowerCase()
    return rows.filter(row =>
      Object.values(row.data).some(v =>
        String(v ?? '').toLowerCase().includes(q)
      )
    )
  }, [rows, searchText])

  // ── Render ────────────────────────────────────────────────────────────────

  const categoryLabels: Record<string, string> = {
    pricing: 'Pricing', procurement: 'Procurement', hr: 'HR',
    operations: 'Operations', finance: 'Finance', other: 'Other',
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shrink-0">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                {categoryLabels[space.category]}
              </span>
              <ChevronRight size={12} className="text-gray-300" />
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-mono">
                Schema v{schema.version}
              </span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">{space.name}</h1>
            <p className="text-gray-500 text-sm mt-0.5">{space.description}</p>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <SaveIndicator status={saveStatus} />
            {currentUser.role === 'tenant_admin' && (
              <button
                onClick={() => navigate(`/spaces/${space.slug}/schema`)}
                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
              >
                <Settings2 size={15} />
                Edit Schema
              </button>
            )}
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3 mt-4">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search in this table…"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
            />
            {searchText && (
              <button onClick={() => setSearchText('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={13} />
              </button>
            )}
          </div>

          <button className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
            <Filter size={14} />
            Filters
          </button>

          <div className="flex-1" />

          {/* Import */}
          <div className="relative">
            <button
              onClick={() => setShowImportTip(!showImportTip)}
              className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
            >
              <Upload size={14} />
              Import Excel
            </button>
            {showImportTip && (
              <div className="absolute right-0 top-10 w-64 bg-white border border-gray-200 rounded-xl shadow-lg p-4 z-20">
                <div className="flex items-start gap-2">
                  <Info size={16} className="text-brand-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Import from Excel</p>
                    <p className="text-xs text-gray-500">Excel import will be available once the backend is connected. You can enter data directly in the grid below.</p>
                  </div>
                </div>
                <button onClick={() => setShowImportTip(false)} className="mt-3 w-full text-xs text-gray-400 hover:text-gray-600">Got it</button>
              </div>
            )}
          </div>

          {/* Export */}
          <button
            onClick={() => {
              const header = schema.columns.map(c => c.label).join(',')
              const dataRows = filteredRows.map(r =>
                schema.columns.map(c => JSON.stringify(r.data[c.key] ?? '')).join(',')
              )
              const csv = [header, ...dataRows].join('\n')
              const blob = new Blob([csv], { type: 'text/csv' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `${space.slug}-export.csv`
              a.click()
              URL.revokeObjectURL(url)
            }}
            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
          >
            <Download size={14} />
            Export
          </button>

          {/* Add Row */}
          <button
            onClick={addRow}
            className="flex items-center gap-1.5 text-sm font-medium bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus size={15} />
            Add Row
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-white border-b border-gray-100 px-6 py-2 flex items-center gap-6 shrink-0">
        <span className="text-xs text-gray-500">
          <strong className="text-gray-700">{filteredRows.length}</strong>
          {searchText ? ` of ${rows.length}` : ''} rows
        </span>
        <span className="text-xs text-gray-500">
          <strong className="text-gray-700">{schema.columns.length}</strong> columns
        </span>
        <span className="text-xs text-gray-500">
          Last modified {formatDistanceToNow(new Date(space.lastModified), { addSuffix: true })}
        </span>
        <div className="flex-1" />
        <span className="text-xs text-gray-400 italic">
          Double-click any cell to edit · Tab to move to next cell · Enter to confirm
        </span>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-hidden px-0">
        {filteredRows.length === 0 && !searchText ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              <Plus size={28} className="text-gray-400" />
            </div>
            <h3 className="text-gray-700 font-semibold text-base mb-1">No data yet</h3>
            <p className="text-gray-400 text-sm mb-4 max-w-xs">
              Click <strong>Add Row</strong> to start entering configurations, or import from an Excel file.
            </p>
            <button
              onClick={addRow}
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
            >
              <Plus size={15} />
              Add First Row
            </button>
          </div>
        ) : filteredRows.length === 0 && searchText ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Search size={36} className="text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No rows match "<strong>{searchText}</strong>"</p>
            <button onClick={() => setSearchText('')} className="mt-2 text-brand-600 text-sm hover:underline">Clear search</button>
          </div>
        ) : (
          <div className="ag-theme-alpine h-full w-full">
            <AgGridReact
              rowData={filteredRows}
              columnDefs={colDefs}
              defaultColDef={defaultColDef}
              onGridReady={onGridReady}
              onCellValueChanged={onCellValueChanged}
              rowSelection="multiple"
              suppressRowClickSelection
              animateRows
              stopEditingWhenCellsLoseFocus
              getRowId={params => params.data.id}
              getRowClass={params =>
                params.data._isNew ? 'row-new' : params.data._isDirty ? 'row-dirty' : ''
              }
              rowClassRules={{
                'row-new':   params => !!params.data._isNew,
                'row-dirty': params => !!params.data._isDirty && !params.data._isNew,
              }}
              enableCellTextSelection
              tooltipShowDelay={300}
            />
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 w-80 mx-4" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Trash2 size={22} className="text-red-500" />
            </div>
            <h3 className="text-center font-semibold text-gray-900 mb-1">Delete this row?</h3>
            <p className="text-center text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteRow(deleteConfirm)}
                className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
