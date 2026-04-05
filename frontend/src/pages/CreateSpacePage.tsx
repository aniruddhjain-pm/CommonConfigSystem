import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Check, Plus, Trash2,
  TrendingUp, ShoppingCart, Wrench, DollarSign, Package, MoreHorizontal,
  Type, Hash, Calendar, ListChecks, ToggleLeft, Rocket, X,
} from 'lucide-react'
import { ColumnDefinition, ColumnType, UseCaseCategory } from '../types'

const categories: { value: UseCaseCategory; label: string; icon: React.ReactNode; description: string; color: string }[] = [
  { value: 'pricing',     label: 'Pricing',     icon: <TrendingUp size={20} />,    description: 'Price lists, cut-offs, incentive slabs', color: 'border-violet-200 bg-violet-50 text-violet-700' },
  { value: 'procurement', label: 'Procurement', icon: <ShoppingCart size={20} />,  description: 'Vendor tiers, tariffs, sourcing rules',   color: 'border-blue-200 bg-blue-50 text-blue-700'       },
  { value: 'operations',  label: 'Operations',  icon: <Wrench size={20} />,        description: 'Labour rates, SLAs, service standards',  color: 'border-amber-200 bg-amber-50 text-amber-700'    },
  { value: 'finance',     label: 'Finance',     icon: <DollarSign size={20} />,    description: 'Tax rates, credit terms, FX rates',      color: 'border-emerald-200 bg-emerald-50 text-emerald-700'},
  { value: 'hr',          label: 'HR',          icon: <Package size={20} />,       description: 'Grade bands, leave policies, allowances', color: 'border-pink-200 bg-pink-50 text-pink-700'       },
  { value: 'other',       label: 'Other',       icon: <MoreHorizontal size={20} />,description: 'Any other business configuration',        color: 'border-gray-200 bg-gray-50 text-gray-600'       },
]

const typeOptions: { value: ColumnType; label: string; icon: React.ReactNode }[] = [
  { value: 'text',    label: 'Text',     icon: <Type size={14} />       },
  { value: 'number',  label: 'Number',   icon: <Hash size={14} />       },
  { value: 'date',    label: 'Date',     icon: <Calendar size={14} />   },
  { value: 'select',  label: 'Dropdown', icon: <ListChecks size={14} /> },
  { value: 'boolean', label: 'Yes/No',   icon: <ToggleLeft size={14} /> },
]

function toKey(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}

function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function CreateSpacePage() {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [name, setName]               = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory]       = useState<UseCaseCategory | null>(null)
  const [columns, setColumns]         = useState<ColumnDefinition[]>([
    { key: 'column_1', label: '', type: 'text', required: true },
  ])
  const [creating, setCreating]       = useState(false)
  const [created, setCreated]         = useState(false)

  const slug = toSlug(name)

  // ── Column helpers ────────────────────────────────────────────────────────

  const addColumn = () =>
    setColumns(prev => [...prev, { key: `column_${prev.length + 1}`, label: '', type: 'text', required: false }])

  const updateColumn = (i: number, patch: Partial<ColumnDefinition>) =>
    setColumns(prev => prev.map((c, idx) => idx === i ? { ...c, ...patch } : c))

  const removeColumn = (i: number) =>
    setColumns(prev => prev.filter((_, idx) => idx !== i))

  // ── Validation ────────────────────────────────────────────────────────────

  const step1Valid = name.trim().length >= 3 && category !== null
  const step2Valid = columns.length > 0 && columns.every(c => c.label.trim().length > 0)

  // ── Submit ────────────────────────────────────────────────────────────────

  const create = () => {
    setCreating(true)
    setTimeout(() => {
      setCreating(false)
      setCreated(true)
      setTimeout(() => navigate('/dashboard'), 1500)
    }, 1200)
  }

  // ── Steps UI ──────────────────────────────────────────────────────────────

  const stepLabels = ['Details', 'Define Columns', 'Review & Create']

  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Back */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 text-gray-500 hover:text-gray-800 text-sm transition-colors mb-6"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Create a Config Space</h1>
        <p className="text-gray-500 text-sm mb-8">
          A Config Space is a named table with custom columns — your team's replacement for an Excel sheet.
        </p>

        {/* Step indicator */}
        <div className="flex items-center gap-0 mb-8">
          {stepLabels.map((label, i) => {
            const num = i + 1
            const done = step > num
            const active = step === num
            return (
              <div key={label} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                    done   ? 'bg-emerald-500 text-white' :
                    active ? 'bg-brand-600 text-white' :
                             'bg-gray-200 text-gray-500'
                  }`}>
                    {done ? <Check size={12} /> : num}
                  </div>
                  <span className={`text-sm font-medium hidden sm:block ${
                    active ? 'text-gray-900' : done ? 'text-emerald-600' : 'text-gray-400'
                  }`}>
                    {label}
                  </span>
                </div>
                {i < stepLabels.length - 1 && (
                  <div className={`flex-1 h-px mx-3 ${step > num ? 'bg-emerald-300' : 'bg-gray-200'}`} />
                )}
              </div>
            )
          })}
        </div>

        {/* ── Step 1: Details ── */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Space Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Car Price Cut-offs"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
              />
              {name.trim().length >= 3 && (
                <p className="text-xs text-gray-400 mt-1.5 font-mono">Slug: /{slug}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="What is this configuration for? Who uses it?"
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map(cat => (
                  <button
                    key={cat.value}
                    onClick={() => setCategory(cat.value)}
                    className={`flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                      category === cat.value
                        ? cat.color + ' border-opacity-100'
                        : 'border-gray-200 bg-white hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">{cat.icon}</div>
                    <div>
                      <div className="text-sm font-semibold">{cat.label}</div>
                      <div className="text-xs opacity-70 mt-0.5">{cat.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: Columns ── */}
        {step === 2 && (
          <div>
            <p className="text-sm text-gray-500 mb-4">
              Define the columns (fields) for your table. Think of these as the column headers in your Excel sheet.
            </p>

            <div className="space-y-2 mb-3">
              {columns.map((col, i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={col.label}
                      onChange={e => updateColumn(i, { label: e.target.value, key: toKey(e.target.value) })}
                      placeholder={`Column ${i + 1} name…`}
                      className="w-full text-sm font-medium text-gray-800 bg-transparent border-none outline-none placeholder:text-gray-300"
                    />
                    {col.label && (
                      <div className="text-xs font-mono text-gray-400 mt-0.5">{col.key}</div>
                    )}
                  </div>

                  <select
                    value={col.type}
                    onChange={e => updateColumn(i, { type: e.target.value as ColumnType })}
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 shrink-0"
                  >
                    {typeOptions.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>

                  <button
                    onClick={() => updateColumn(i, { required: !col.required })}
                    className={`text-xs px-2 py-1.5 rounded-lg border transition-colors shrink-0 ${
                      col.required
                        ? 'bg-red-50 border-red-200 text-red-600'
                        : 'bg-gray-50 border-gray-200 text-gray-400'
                    }`}
                  >
                    {col.required ? '* Req' : 'Opt'}
                  </button>

                  {columns.length > 1 && (
                    <button onClick={() => removeColumn(i)} className="text-gray-300 hover:text-red-500 transition-colors">
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={addColumn}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 hover:border-brand-300 hover:bg-brand-50 text-gray-400 hover:text-brand-600 rounded-xl py-3 text-sm font-medium transition-all"
            >
              <Plus size={15} />
              Add Another Column
            </button>

            <p className="text-xs text-gray-400 mt-3 text-center">
              You can always add, remove, or edit columns later from the Schema Editor.
            </p>
          </div>
        )}

        {/* ── Step 3: Review ── */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Space Details</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Name</span>
                  <span className="font-medium text-gray-900">{name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Slug</span>
                  <span className="font-mono text-gray-600">/{slug}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Category</span>
                  <span className="font-medium text-gray-900 capitalize">{category}</span>
                </div>
                {description && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Description</span>
                    <span className="text-gray-600 text-right max-w-xs">{description}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Columns ({columns.length})
              </h3>
              <div className="space-y-2">
                {columns.map((col, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <span className="text-gray-400 w-4 text-xs">{i + 1}</span>
                    <span className="font-medium text-gray-800 flex-1">{col.label}</span>
                    <span className="text-gray-400 text-xs capitalize">{col.type}</span>
                    {col.required && <span className="text-red-400 text-xs">Required</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-brand-50 border border-brand-200 rounded-xl p-4 text-sm text-brand-800">
              After creation, you and your team can immediately start entering data in the grid.
              You can also share the API endpoint with other systems to read these configurations.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : navigate('/dashboard')}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 px-4 py-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft size={15} />
            {step > 1 ? 'Back' : 'Cancel'}
          </button>

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={step === 1 ? !step1Valid : !step2Valid}
              className="flex items-center gap-1.5 text-sm font-medium bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-lg transition-colors"
            >
              Continue
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              onClick={create}
              disabled={creating || created}
              className={`flex items-center gap-1.5 text-sm font-semibold px-6 py-2.5 rounded-lg transition-all ${
                created
                  ? 'bg-emerald-500 text-white cursor-default'
                  : 'bg-brand-600 hover:bg-brand-700 text-white'
              }`}
            >
              {created ? (
                <><Check size={15} /> Created! Redirecting…</>
              ) : creating ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating…</>
              ) : (
                <><Rocket size={15} /> Create Config Space</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
