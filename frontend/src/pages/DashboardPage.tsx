import { useNavigate } from 'react-router-dom'
import {
  TrendingUp, ShoppingCart, Wrench, DollarSign, Package, MoreHorizontal,
  ExternalLink, Settings2, Plus, Rows3, Clock, Tag,
} from 'lucide-react'
import { spaces, currentUser } from '../data/mockData'
import { ConfigSpace, UseCaseCategory } from '../types'
import { formatDistanceToNow } from 'date-fns'

const categoryMeta: Record<UseCaseCategory, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  pricing:     { label: 'Pricing',     icon: <TrendingUp size={16} />,    color: 'text-violet-700', bg: 'bg-violet-100' },
  procurement: { label: 'Procurement', icon: <ShoppingCart size={16} />,  color: 'text-blue-700',   bg: 'bg-blue-100'   },
  hr:          { label: 'HR',          icon: <Package size={16} />,       color: 'text-pink-700',   bg: 'bg-pink-100'   },
  operations:  { label: 'Operations',  icon: <Wrench size={16} />,        color: 'text-amber-700',  bg: 'bg-amber-100'  },
  finance:     { label: 'Finance',     icon: <DollarSign size={16} />,    color: 'text-emerald-700',bg: 'bg-emerald-100'},
  other:       { label: 'Other',       icon: <MoreHorizontal size={16} />,color: 'text-gray-700',   bg: 'bg-gray-100'   },
}

function SpaceCard({ space }: { space: ConfigSpace }) {
  const navigate = useNavigate()
  const meta = categoryMeta[space.category]
  const colCount = space.activeSchema?.columns.length ?? 0

  return (
    <div className="bg-white rounded-xl border border-gray-200 hover:border-brand-300 hover:shadow-md transition-all duration-150 flex flex-col">
      <div className="p-5 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${meta.color} ${meta.bg}`}>
            {meta.icon}
            {meta.label}
          </div>
          <span className="text-xs text-gray-400 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-full font-mono">
            v{space.activeSchema?.version ?? 1}
          </span>
        </div>

        {/* Name + description */}
        <h3 className="text-gray-900 font-semibold text-base mb-1.5 leading-tight">{space.name}</h3>
        <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">{space.description}</p>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-gray-500 text-xs">
            <Rows3 size={13} className="text-gray-400" />
            <span><strong className="text-gray-700">{space.rowCount}</strong> rows</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 text-xs">
            <Tag size={13} className="text-gray-400" />
            <span><strong className="text-gray-700">{colCount}</strong> columns</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 text-xs ml-auto">
            <Clock size={12} className="text-gray-400" />
            <span>{formatDistanceToNow(new Date(space.lastModified), { addSuffix: true })}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 py-3.5 border-t border-gray-100 flex items-center gap-2">
        <button
          onClick={() => navigate(`/spaces/${space.slug}`)}
          className="flex-1 flex items-center justify-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <ExternalLink size={14} />
          Open
        </button>
        {currentUser.role === 'tenant_admin' && (
          <button
            onClick={() => navigate(`/spaces/${space.slug}/schema`)}
            className="flex items-center justify-center gap-1.5 text-gray-600 hover:text-gray-800 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-sm font-medium px-3 py-2 rounded-lg transition-colors"
          >
            <Settings2 size={14} />
            Schema
          </button>
        )}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()

  const totalRows = spaces.reduce((sum, s) => sum + s.rowCount, 0)
  const totalSpaces = spaces.length

  const grouped = spaces.reduce<Record<string, ConfigSpace[]>>((acc, space) => {
    const key = categoryMeta[space.category].label
    if (!acc[key]) acc[key] = []
    acc[key].push(space)
    return acc
  }, {})

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Good morning, {currentUser.name.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            Manage and configure business rules across all your use cases — no Excel needed.
          </p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Config Spaces',  value: totalSpaces, sub: 'active use cases',   icon: <Settings2 size={20} className="text-brand-600" />, bg: 'bg-brand-50' },
            { label: 'Total Rows',     value: totalRows,   sub: 'configuration entries', icon: <Rows3 size={20} className="text-emerald-600" />, bg: 'bg-emerald-50' },
            { label: 'Last Updated',   value: 'Today',     sub: 'Car Price Cut-offs',  icon: <Clock size={20} className="text-amber-600" />,   bg: 'bg-amber-50' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center`}>
                {stat.icon}
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
                <div className="text-xs text-gray-400 mt-0.5">{stat.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Spaces by category */}
        {Object.entries(grouped).map(([category, categorySpaces]) => (
          <div key={category} className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{category}</h2>
              <span className="text-xs text-gray-400">{categorySpaces.length} space{categorySpaces.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categorySpaces.map(space => (
                <SpaceCard key={space.id} space={space} />
              ))}
            </div>
          </div>
        ))}

        {/* Add new space CTA */}
        <button
          onClick={() => navigate('/spaces/new')}
          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 hover:border-brand-300 hover:bg-brand-50 text-gray-400 hover:text-brand-600 rounded-xl py-6 text-sm font-medium transition-all duration-150"
        >
          <Plus size={18} />
          Create a new Config Space
        </button>
      </div>
    </div>
  )
}
