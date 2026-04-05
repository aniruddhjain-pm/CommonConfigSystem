import { useState, useMemo } from 'react'
import {
  ScrollText, Search, Filter, Download, Globe, Edit3,
  Plus, Trash2, ChevronDown, X, RefreshCw, CheckCircle,
  AlertCircle, Clock, User, Layers,
} from 'lucide-react'
import { spaces } from '../data/mockData'

// ── Types ─────────────────────────────────────────────────────────────────────

type EventType = 'api_read' | 'row_create' | 'row_update' | 'row_delete' | 'schema_publish' | 'key_generated' | 'key_revoked'

interface AuditEvent {
  id: string
  timestamp: string
  type: EventType
  spaceId: string | null
  spaceName: string | null
  actor: string
  actorType: 'user' | 'api_key'
  apiKeyName?: string
  description: string
  meta: Record<string, string | number>
  status: 'success' | 'error'
}

// ── Mock data ─────────────────────────────────────────────────────────────────

const generateEvents = (): AuditEvent[] => [
  { id: 'e1',  timestamp: '2026-03-30T08:47:12Z', type: 'api_read',       spaceId: 'space-1', spaceName: 'Car Price Cut-offs',          actor: 'Procurement System (SAP)', actorType: 'api_key', apiKeyName: 'Procurement System (SAP)', description: 'Fetched 10 rows',           meta: { rows: 10, duration_ms: 43, schema_version: 2 }, status: 'success' },
  { id: 'e2',  timestamp: '2026-03-30T08:31:05Z', type: 'row_update',     spaceId: 'space-1', spaceName: 'Car Price Cut-offs',          actor: 'Arjun Sharma',             actorType: 'user',    description: 'Updated row: Toyota Fortuner — price_cutoff changed from ₹30,00,000 to ₹32,00,000', meta: { row_id: 'r8' }, status: 'success' },
  { id: 'e3',  timestamp: '2026-03-30T08:15:44Z', type: 'api_read',       spaceId: 'space-4', spaceName: 'Dealer Incentive Slabs',      actor: 'Dealer Portal',            actorType: 'api_key', apiKeyName: 'Dealer Portal', description: 'Fetched 36 rows',          meta: { rows: 36, duration_ms: 61, schema_version: 1 }, status: 'success' },
  { id: 'e4',  timestamp: '2026-03-29T17:55:00Z', type: 'row_create',     spaceId: 'space-2', spaceName: 'Vendor Tier Classification',  actor: 'Priya Nair',               actorType: 'user',    description: 'Added new row: Infosys BPO Ltd — Tier 1',                                           meta: { row_id: 'v5' }, status: 'success' },
  { id: 'e5',  timestamp: '2026-03-29T15:30:22Z', type: 'api_read',       spaceId: 'space-1', spaceName: 'Car Price Cut-offs',          actor: 'Dealer Portal',            actorType: 'api_key', apiKeyName: 'Dealer Portal', description: 'Unauthorised — key not scoped to this space', meta: { status_code: 403 }, status: 'error' },
  { id: 'e6',  timestamp: '2026-03-29T14:12:33Z', type: 'schema_publish', spaceId: 'space-3', spaceName: 'Part Tariff Rates',           actor: 'Rahul Mehta',              actorType: 'user',    description: 'Published schema v3 — added column: effective_to',                                 meta: { previous_version: 2, new_version: 3 }, status: 'success' },
  { id: 'e7',  timestamp: '2026-03-29T11:08:19Z', type: 'api_read',       spaceId: 'space-3', spaceName: 'Part Tariff Rates',           actor: 'Procurement System (SAP)', actorType: 'api_key', apiKeyName: 'Procurement System (SAP)', description: 'Fetched 112 rows with filter: origin_country=China', meta: { rows: 112, duration_ms: 89, schema_version: 3 }, status: 'success' },
  { id: 'e8',  timestamp: '2026-03-29T09:45:01Z', type: 'row_delete',     spaceId: 'space-2', spaceName: 'Vendor Tier Classification',  actor: 'Priya Nair',               actorType: 'user',    description: 'Deleted row: Outdated vendor entry',                                                meta: { row_id: 'v_old' }, status: 'success' },
  { id: 'e9',  timestamp: '2026-03-28T16:20:55Z', type: 'key_generated',  spaceId: null,       spaceName: null,                          actor: 'Arjun Sharma',             actorType: 'user',    description: 'Generated new API key: Dealer Portal',                                              meta: { scopes: 1 }, status: 'success' },
  { id: 'e10', timestamp: '2026-03-28T14:05:30Z', type: 'api_read',       spaceId: 'space-1', spaceName: 'Car Price Cut-offs',          actor: 'Procurement System (SAP)', actorType: 'api_key', apiKeyName: 'Procurement System (SAP)', description: 'Fetched 10 rows with filter: region=North',  meta: { rows: 4, duration_ms: 38, schema_version: 2 }, status: 'success' },
  { id: 'e11', timestamp: '2026-03-28T11:30:00Z', type: 'row_update',     spaceId: 'space-4', spaceName: 'Dealer Incentive Slabs',      actor: 'Sneha Kapoor',             actorType: 'user',    description: 'Updated row: Platinum SUV — incentive_pct changed from 4.5 to 5.0',               meta: { row_id: 'di4' }, status: 'success' },
  { id: 'e12', timestamp: '2026-03-27T17:00:12Z', type: 'api_read',       spaceId: 'space-2', spaceName: 'Vendor Tier Classification',  actor: 'Procurement System (SAP)', actorType: 'api_key', apiKeyName: 'Procurement System (SAP)', description: 'Fetched 23 rows',          meta: { rows: 23, duration_ms: 52, schema_version: 1 }, status: 'success' },
  { id: 'e13', timestamp: '2026-03-27T14:45:00Z', type: 'row_create',     spaceId: 'space-1', spaceName: 'Car Price Cut-offs',          actor: 'Arjun Sharma',             actorType: 'user',    description: 'Added new row: Honda Amaze — All India ₹8,50,000',                                  meta: { row_id: 'r10' }, status: 'success' },
  { id: 'e14', timestamp: '2026-03-26T10:00:00Z', type: 'key_revoked',    spaceId: null,       spaceName: null,                          actor: 'Arjun Sharma',             actorType: 'user',    description: 'Revoked API key: Legacy MIS (Read-only)',                                           meta: {}, status: 'success' },
  { id: 'e15', timestamp: '2026-03-25T09:15:00Z', type: 'schema_publish', spaceId: 'space-1', spaceName: 'Car Price Cut-offs',          actor: 'Arjun Sharma',             actorType: 'user',    description: 'Published schema v2 — added columns: year_from, year_to',                          meta: { previous_version: 1, new_version: 2 }, status: 'success' },
  { id: 'e16', timestamp: '2026-03-24T16:30:00Z', type: 'api_read',       spaceId: 'space-1', spaceName: 'Car Price Cut-offs',          actor: 'Procurement System (SAP)', actorType: 'api_key', apiKeyName: 'Procurement System (SAP)', description: 'Fetched 8 rows',           meta: { rows: 8, duration_ms: 41, schema_version: 1 }, status: 'success' },
  { id: 'e17', timestamp: '2026-03-24T11:00:00Z', type: 'row_update',     spaceId: 'space-3', spaceName: 'Part Tariff Rates',           actor: 'Rahul Mehta',              actorType: 'user',    description: 'Bulk updated 12 rows — tariff_rate adjustment for Q2',                             meta: { rows_updated: 12 }, status: 'success' },
  { id: 'e18', timestamp: '2026-03-23T14:20:00Z', type: 'api_read',       spaceId: 'space-4', spaceName: 'Dealer Incentive Slabs',      actor: 'Dealer Portal',            actorType: 'api_key', apiKeyName: 'Dealer Portal', description: 'Rate limit exceeded — request throttled',  meta: { status_code: 429 }, status: 'error' },
]

// ── Config ────────────────────────────────────────────────────────────────────

const eventConfig: Record<EventType, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  api_read:       { label: 'API Read',        icon: <Globe size={13} />,     color: 'text-blue-700',    bg: 'bg-blue-100'   },
  row_create:     { label: 'Row Added',        icon: <Plus size={13} />,      color: 'text-emerald-700', bg: 'bg-emerald-100'},
  row_update:     { label: 'Row Updated',      icon: <Edit3 size={13} />,     color: 'text-amber-700',   bg: 'bg-amber-100'  },
  row_delete:     { label: 'Row Deleted',      icon: <Trash2 size={13} />,    color: 'text-red-700',     bg: 'bg-red-100'    },
  schema_publish: { label: 'Schema Published', icon: <Layers size={13} />,    color: 'text-violet-700',  bg: 'bg-violet-100' },
  key_generated:  { label: 'Key Generated',    icon: <Plus size={13} />,      color: 'text-brand-700',   bg: 'bg-brand-100'  },
  key_revoked:    { label: 'Key Revoked',      icon: <X size={13} />,         color: 'text-gray-700',    bg: 'bg-gray-100'   },
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function AuditPage() {
  const allEvents = useMemo(() => generateEvents(), [])

  const [search, setSearch]           = useState('')
  const [filterType, setFilterType]   = useState<EventType | 'all'>('all')
  const [filterSpace, setFilterSpace] = useState<string>('all')
  const [filterActor, setFilterActor] = useState<'all' | 'user' | 'api_key'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'success' | 'error'>('all')
  const [expanded, setExpanded]       = useState<string | null>(null)

  const filtered = useMemo(() => {
    return allEvents.filter(e => {
      if (filterType !== 'all'   && e.type       !== filterType)   return false
      if (filterSpace !== 'all'  && e.spaceId    !== filterSpace)  return false
      if (filterActor !== 'all'  && e.actorType  !== filterActor)  return false
      if (filterStatus !== 'all' && e.status     !== filterStatus) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          e.actor.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          (e.spaceName ?? '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [allEvents, filterType, filterSpace, filterActor, filterStatus, search])

  // Stats
  const apiCalls   = allEvents.filter(e => e.type === 'api_read').length
  const changes    = allEvents.filter(e => ['row_create','row_update','row_delete'].includes(e.type)).length
  const errors     = allEvents.filter(e => e.status === 'error').length
  const today      = allEvents.filter(e => new Date(e.timestamp).toDateString() === new Date().toDateString()).length

  const exportCSV = () => {
    const header = 'Timestamp,Type,Space,Actor,Actor Type,Description,Status'
    const rows = filtered.map(e =>
      [formatTime(e.timestamp), eventConfig[e.type].label, e.spaceName ?? '—', e.actor, e.actorType, `"${e.description}"`, e.status].join(',')
    )
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'audit-log.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center">
                <ScrollText size={18} className="text-slate-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Audit & Logs</h1>
            </div>
            <p className="text-gray-500 text-sm ml-12">
              Every API call, data change, and schema update — tracked and searchable.
            </p>
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 text-sm border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 px-3 py-2 rounded-lg transition-colors"
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: 'API Calls',    value: apiCalls, icon: <Globe size={16} className="text-blue-500" />,    bg: 'bg-blue-50'   },
            { label: 'Data Changes', value: changes,  icon: <Edit3 size={16} className="text-amber-500" />,   bg: 'bg-amber-50'  },
            { label: 'Errors',       value: errors,   icon: <AlertCircle size={16} className="text-red-500" />,bg: 'bg-red-50'    },
            { label: 'Today',        value: today,    icon: <Clock size={16} className="text-brand-500" />,   bg: 'bg-brand-50'  },
          ].map(stat => (
            <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
              <div className={`w-8 h-8 ${stat.bg} rounded-lg flex items-center justify-center`}>{stat.icon}</div>
              <div>
                <div className="text-xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex flex-wrap items-center gap-3 mb-4">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search actor, space or description…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-gray-50"
            />
          </div>

          {/* Type filter */}
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value as EventType | 'all')}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="all">All Event Types</option>
            {Object.entries(eventConfig).map(([val, cfg]) => (
              <option key={val} value={val}>{cfg.label}</option>
            ))}
          </select>

          {/* Space filter */}
          <select
            value={filterSpace}
            onChange={e => setFilterSpace(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="all">All Spaces</option>
            {spaces.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          {/* Actor type */}
          <select
            value={filterActor}
            onChange={e => setFilterActor(e.target.value as typeof filterActor)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="all">Users + APIs</option>
            <option value="user">Users only</option>
            <option value="api_key">API keys only</option>
          </select>

          {/* Status */}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as typeof filterStatus)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="all">All Statuses</option>
            <option value="success">Success</option>
            <option value="error">Errors only</option>
          </select>

          {(filterType !== 'all' || filterSpace !== 'all' || filterActor !== 'all' || filterStatus !== 'all' || search) && (
            <button
              onClick={() => { setFilterType('all'); setFilterSpace('all'); setFilterActor('all'); setFilterStatus('all'); setSearch('') }}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 transition-colors"
            >
              <X size={12} /> Clear
            </button>
          )}

          <span className="text-xs text-gray-400 ml-auto">
            {filtered.length} event{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Log list */}
        <div className="space-y-1.5">
          {filtered.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl py-12 text-center">
              <Filter size={28} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No events match your filters</p>
              <button onClick={() => { setFilterType('all'); setFilterSpace('all'); setSearch('') }} className="mt-2 text-brand-600 text-sm hover:underline">
                Clear filters
              </button>
            </div>
          ) : filtered.map(event => {
            const cfg = eventConfig[event.type]
            const isExpanded = expanded === event.id
            return (
              <div
                key={event.id}
                className={`bg-white border rounded-xl overflow-hidden transition-all ${
                  event.status === 'error' ? 'border-red-200' : 'border-gray-200'
                }`}
              >
                <button
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50/50 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : event.id)}
                >
                  {/* Event type badge */}
                  <span className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg shrink-0 ${cfg.color} ${cfg.bg}`}>
                    {cfg.icon}
                    {cfg.label}
                  </span>

                  {/* Description */}
                  <span className="flex-1 text-sm text-gray-700 text-left truncate">{event.description}</span>

                  {/* Space */}
                  {event.spaceName && (
                    <span className="text-xs text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded shrink-0 hidden md:block truncate max-w-36">
                      {event.spaceName}
                    </span>
                  )}

                  {/* Actor */}
                  <div className="flex items-center gap-1.5 shrink-0 hidden sm:flex">
                    {event.actorType === 'api_key'
                      ? <Globe size={12} className="text-blue-400" />
                      : <User size={12} className="text-gray-400" />
                    }
                    <span className="text-xs text-gray-500 truncate max-w-28">{event.actor}</span>
                  </div>

                  {/* Status dot */}
                  {event.status === 'error'
                    ? <AlertCircle size={14} className="text-red-400 shrink-0" />
                    : <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                  }

                  {/* Time */}
                  <span className="text-xs text-gray-400 shrink-0 w-16 text-right">{timeAgo(event.timestamp)}</span>

                  <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t border-gray-100 bg-gray-50 px-4 py-3">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-2.5 text-xs">
                      <div>
                        <span className="text-gray-400 font-medium block mb-0.5">Timestamp</span>
                        <span className="text-gray-700">{formatTime(event.timestamp)}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 font-medium block mb-0.5">Actor</span>
                        <span className="text-gray-700 flex items-center gap-1">
                          {event.actorType === 'api_key' ? <Globe size={11} className="text-blue-400" /> : <User size={11} className="text-gray-400" />}
                          {event.actor}
                          {event.actorType === 'api_key' && <span className="text-gray-400">(API Key)</span>}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 font-medium block mb-0.5">Status</span>
                        <span className={`flex items-center gap-1 font-medium ${event.status === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>
                          {event.status === 'success' ? <CheckCircle size={11} /> : <AlertCircle size={11} />}
                          {event.status === 'success' ? 'Success' : 'Error'}
                        </span>
                      </div>
                      {event.spaceName && (
                        <div>
                          <span className="text-gray-400 font-medium block mb-0.5">Config Space</span>
                          <span className="text-gray-700">{event.spaceName}</span>
                        </div>
                      )}
                      {Object.entries(event.meta).map(([k, v]) => (
                        <div key={k}>
                          <span className="text-gray-400 font-medium block mb-0.5">{k.replace(/_/g, ' ')}</span>
                          <span className="text-gray-700 font-mono">{String(v)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {filtered.length > 0 && (
          <p className="text-center text-xs text-gray-400 mt-6 flex items-center justify-center gap-1.5">
            <RefreshCw size={11} />
            Showing last 30 days · Logs are retained for 1 year
          </p>
        )}
      </div>
    </div>
  )
}
