import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  ArrowLeft, Plus, Trash2, GripVertical, Type, Hash, Calendar,
  ListChecks, ToggleLeft, Check, AlertCircle, Eye, Rocket,
  ChevronDown, ChevronUp, X,
} from 'lucide-react'
import { spaces } from '../data/mockData'
import { ColumnDefinition, ColumnType } from '../types'

const typeOptions: { value: ColumnType; label: string; icon: React.ReactNode; description: string }[] = [
  { value: 'text',    label: 'Text',     icon: <Type size={14} />,       description: 'Any text or string value' },
  { value: 'number',  label: 'Number',   icon: <Hash size={14} />,       description: 'Integer or decimal number' },
  { value: 'date',    label: 'Date',     icon: <Calendar size={14} />,   description: 'Date in YYYY-MM-DD format' },
  { value: 'select',  label: 'Dropdown', icon: <ListChecks size={14} />, description: 'Pick one from a fixed list' },
  { value: 'boolean', label: 'Yes / No', icon: <ToggleLeft size={14} />, description: 'True or False checkbox' },
]

const typeIcon: Record<ColumnType, React.ReactNode> = {
  text:    <Type size={14} className="text-blue-500" />,
  number:  <Hash size={14} className="text-emerald-500" />,
  date:    <Calendar size={14} className="text-violet-500" />,
  select:  <ListChecks size={14} className="text-amber-500" />,
  boolean: <ToggleLeft size={14} className="text-pink-500" />,
}

function toKey(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}

interface ColumnEditorProps {
  col: ColumnDefinition
  index: number
  onChange: (index: number, col: ColumnDefinition) => void
  onDelete: (index: number) => void
  onMoveUp: (index: number) => void
  onMoveDown: (index: number) => void
  isFirst: boolean
  isLast: boolean
}

function ColumnEditor({ col, index, onChange, onDelete, onMoveUp, onMoveDown, isFirst, isLast }: ColumnEditorProps) {
  const [expanded, setExpanded] = useState(false)
  const [newOption, setNewOption] = useState('')

  const update = (patch: Partial<ColumnDefinition>) => onChange(index, { ...col, ...patch })

  const addOption = () => {
    const opt = newOption.trim()
    if (!opt) return
    update({ options: [...(col.options ?? []), opt] })
    setNewOption('')
  }

  const removeOption = (i: number) => {
    update({ options: col.options?.filter((_, idx) => idx !== i) })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Column header row */}
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Drag handle (visual only) */}
        <button className="cursor-grab text-gray-300 hover:text-gray-400 shrink-0" title="Drag to reorder">
          <GripVertical size={18} />
        </button>

        {/* Move buttons */}
        <div className="flex flex-col gap-0.5 shrink-0">
          <button
            onClick={() => onMoveUp(index)}
            disabled={isFirst}
            className="text-gray-300 hover:text-gray-500 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronUp size={14} />
          </button>
          <button
            onClick={() => onMoveDown(index)}
            disabled={isLast}
            className="text-gray-300 hover:text-gray-500 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronDown size={14} />
          </button>
        </div>

        {/* Type icon */}
        <div className="shrink-0 w-7 h-7 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center">
          {typeIcon[col.type]}
        </div>

        {/* Label */}
        <input
          type="text"
          value={col.label}
          onChange={e => update({ label: e.target.value, key: toKey(e.target.value) })}
          placeholder="Column name…"
          className="flex-1 text-sm font-medium text-gray-800 bg-transparent border-none outline-none placeholder:text-gray-300 min-w-0"
        />

        {/* Key */}
        <span className="text-xs font-mono text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded hidden sm:block shrink-0">
          {col.key || '—'}
        </span>

        {/* Type selector */}
        <select
          value={col.type}
          onChange={e => update({ type: e.target.value as ColumnType, options: e.target.value === 'select' ? [] : undefined })}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 shrink-0"
        >
          {typeOptions.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>

        {/* Required toggle */}
        <button
          onClick={() => update({ required: !col.required })}
          className={`flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg border transition-colors shrink-0 ${
            col.required
              ? 'bg-red-50 border-red-200 text-red-600'
              : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-600'
          }`}
          title={col.required ? 'Required — click to make optional' : 'Optional — click to make required'}
        >
          {col.required ? '* Required' : 'Optional'}
        </button>

        {/* Expand (for select options) */}
        {col.type === 'select' && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-brand-600 hover:text-brand-700 shrink-0 font-medium"
          >
            {expanded ? 'Hide options' : `Options (${col.options?.length ?? 0})`}
          </button>
        )}

        {/* Delete */}
        <button
          onClick={() => onDelete(index)}
          className="text-gray-300 hover:text-red-500 transition-colors shrink-0"
          title="Remove column"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Dropdown options */}
      {col.type === 'select' && expanded && (
        <div className="border-t border-gray-100 px-4 py-3 bg-gray-50">
          <p className="text-xs font-medium text-gray-500 mb-2">Dropdown options — users will pick one of these:</p>
          <div className="flex flex-wrap gap-2 mb-2">
            {(col.options ?? []).map((opt, i) => (
              <span key={i} className="flex items-center gap-1 bg-white border border-gray-200 text-gray-700 text-xs px-2.5 py-1 rounded-full">
                {opt}
                <button onClick={() => removeOption(i)} className="text-gray-400 hover:text-red-500 transition-colors ml-0.5">
                  <X size={10} />
                </button>
              </span>
            ))}
            {(col.options ?? []).length === 0 && (
              <span className="text-xs text-gray-400 italic">No options yet — add some below</span>
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newOption}
              onChange={e => setNewOption(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addOption()}
              placeholder="Type an option and press Enter"
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
            />
            <button
              onClick={addOption}
              disabled={!newOption.trim()}
              className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition-colors"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Preview table ──────────────────────────────────────────────────────────

function SchemaPreview({ columns }: { columns: ColumnDefinition[] }) {
  const sampleValues: Record<ColumnType, string> = {
    text: 'Sample text',
    number: '1,25,000',
    date: '2026-04-01',
    select: columns.find(c => c.type === 'select')?.options?.[0] ?? 'Option A',
    boolean: 'Yes',
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="text-sm w-full">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wide w-10">#</th>
            {columns.map(col => (
              <th key={col.key} className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                <div className="flex items-center gap-1.5">
                  {typeIcon[col.type]}
                  {col.label}
                  {col.required && <span className="text-red-400 text-xs">*</span>}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[1, 2].map(i => (
            <tr key={i} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50">
              <td className="px-4 py-3 text-gray-400 text-xs">{i}</td>
              {columns.map(col => (
                <td key={col.key} className="px-4 py-3 text-gray-600">
                  {sampleValues[col.type]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function SchemaEditorPage() {
  const { spaceSlug } = useParams<{ spaceSlug: string }>()
  const navigate = useNavigate()

  const space = spaces.find(s => s.slug === spaceSlug)
  const [columns, setColumns] = useState<ColumnDefinition[]>(() =>
    space?.activeSchema?.columns?.map(c => ({ ...c })) ?? []
  )
  const [showPreview, setShowPreview] = useState(false)
  const [published, setPublished] = useState(false)
  const [publishing, setPublishing] = useState(false)

  if (!space) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">Space not found.</p>
      </div>
    )
  }

  const addColumn = () => {
    const label = 'New Column'
    setColumns(prev => [...prev, {
      key: `new_column_${prev.length + 1}`,
      label,
      type: 'text',
      required: false,
    }])
  }

  const updateColumn = (index: number, col: ColumnDefinition) => {
    setColumns(prev => prev.map((c, i) => i === index ? col : c))
    setPublished(false)
  }

  const deleteColumn = (index: number) => {
    setColumns(prev => prev.filter((_, i) => i !== index))
    setPublished(false)
  }

  const moveUp = (index: number) => {
    if (index === 0) return
    setColumns(prev => {
      const next = [...prev]
      ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
      return next
    })
    setPublished(false)
  }

  const moveDown = (index: number) => {
    if (index === columns.length - 1) return
    setColumns(prev => {
      const next = [...prev]
      ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
      return next
    })
    setPublished(false)
  }

  const publish = () => {
    setPublishing(true)
    setTimeout(() => {
      setPublishing(false)
      setPublished(true)
      setTimeout(() => navigate(`/spaces/${spaceSlug}`), 1200)
    }, 1200)
  }

  const issues: string[] = []
  columns.forEach((col, i) => {
    if (!col.label.trim()) issues.push(`Column ${i + 1} has no label`)
    if (!col.key.trim()) issues.push(`Column ${i + 1} has no key`)
    if (col.type === 'select' && (!col.options || col.options.length < 2))
      issues.push(`"${col.label}" dropdown needs at least 2 options`)
  })
  const hasDuplicateKeys = columns.map(c => c.key).some((k, i, arr) => arr.indexOf(k) !== i)
  if (hasDuplicateKeys) issues.push('Two or more columns have the same key name')

  const canPublish = issues.length === 0 && columns.length > 0

  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(`/spaces/${spaceSlug}`)}
            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-800 text-sm transition-colors"
          >
            <ArrowLeft size={16} />
            Back
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">Edit Schema</h1>
            <p className="text-gray-500 text-sm">
              {space.name} · Currently on schema v{space.activeSchema?.version ?? 1}
            </p>
          </div>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg border transition-colors ${
              showPreview
                ? 'bg-brand-50 border-brand-200 text-brand-700'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Eye size={15} />
            {showPreview ? 'Hide Preview' : 'Preview'}
          </button>
        </div>

        {/* Info banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle size={18} className="text-amber-500 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <strong>Publishing a new schema version</strong> will lock the current schema. Existing rows remain readable.
            New rows will use the updated columns.
          </div>
        </div>

        {/* Column list */}
        <div className="space-y-2 mb-4">
          {columns.map((col, i) => (
            <ColumnEditor
              key={col.key + i}
              col={col}
              index={i}
              onChange={updateColumn}
              onDelete={deleteColumn}
              onMoveUp={moveUp}
              onMoveDown={moveDown}
              isFirst={i === 0}
              isLast={i === columns.length - 1}
            />
          ))}
        </div>

        {/* Add column button */}
        <button
          onClick={addColumn}
          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 hover:border-brand-300 hover:bg-brand-50 text-gray-400 hover:text-brand-600 rounded-xl py-4 text-sm font-medium transition-all mb-6"
        >
          <Plus size={16} />
          Add a Column
        </button>

        {/* Preview */}
        {showPreview && columns.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-600 mb-3 flex items-center gap-2">
              <Eye size={14} />
              Grid Preview
            </h3>
            <SchemaPreview columns={columns} />
          </div>
        )}

        {/* Validation errors */}
        {issues.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
            <p className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-1.5">
              <AlertCircle size={14} />
              Fix these issues before publishing:
            </p>
            <ul className="space-y-1">
              {issues.map((issue, i) => (
                <li key={i} className="text-sm text-red-600 flex items-start gap-1.5">
                  <span className="mt-1 w-1 h-1 rounded-full bg-red-400 shrink-0" />
                  {issue}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Publish */}
        <button
          onClick={publish}
          disabled={!canPublish || publishing || published}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
            published
              ? 'bg-emerald-500 text-white cursor-default'
              : canPublish
              ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-sm'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {published ? (
            <><Check size={16} /> Published! Redirecting…</>
          ) : publishing ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Publishing…</>
          ) : (
            <><Rocket size={16} /> Publish Schema v{(space.activeSchema?.version ?? 1) + 1}</>
          )}
        </button>

        <p className="text-center text-xs text-gray-400 mt-3">
          Publishing will activate the new schema. External API consumers will see the updated columns.
        </p>
      </div>
    </div>
  )
}
