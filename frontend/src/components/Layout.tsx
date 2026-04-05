import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Settings, ChevronRight, Plus,
  Package, ShoppingCart, TrendingUp, Wrench, DollarSign, MoreHorizontal,
  Bell, HelpCircle, LogOut, ChevronDown, Globe, Key, Copy, Check,
  ScrollText,
} from 'lucide-react'
import { spaces, currentUser } from '../data/mockData'
import { UseCaseCategory } from '../types'
import { useState } from 'react'

const DEMO_API_KEY = 'chub_live_k8f2mNpQrXv9aLdE3wTy'

const categoryIcon: Record<UseCaseCategory, React.ReactNode> = {
  pricing:     <TrendingUp size={14} />,
  procurement: <ShoppingCart size={14} />,
  hr:          <Package size={14} />,
  operations:  <Wrench size={14} />,
  finance:     <DollarSign size={14} />,
  other:       <MoreHorizontal size={14} />,
}

const categoryColor: Record<UseCaseCategory, string> = {
  pricing:     'text-violet-600 bg-violet-50',
  procurement: 'text-blue-600 bg-blue-50',
  hr:          'text-pink-600 bg-pink-50',
  operations:  'text-amber-600 bg-amber-50',
  finance:     'text-emerald-600 bg-emerald-50',
  other:       'text-gray-600 bg-gray-50',
}

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [spacesOpen, setSpacesOpen] = useState(true)
  const [apiOpen, setApiOpen] = useState(true)
  const [keyCopied, setKeyCopied] = useState(false)

  const copyKey = () => {
    navigator.clipboard.writeText(DEMO_API_KEY).catch(() => {})
    setKeyCopied(true)
    setTimeout(() => setKeyCopied(false), 2000)
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 flex flex-col shrink-0">
        {/* Logo */}
        <div className="px-5 py-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="5" height="5" rx="1" fill="white" fillOpacity="0.9"/>
                <rect x="9" y="2" width="5" height="5" rx="1" fill="white" fillOpacity="0.6"/>
                <rect x="2" y="9" width="5" height="5" rx="1" fill="white" fillOpacity="0.6"/>
                <rect x="9" y="9" width="5" height="5" rx="1" fill="white" fillOpacity="0.9"/>
              </svg>
            </div>
            <div>
              <div className="text-white font-semibold text-sm leading-tight">ConfigHub</div>
              <div className="text-slate-400 text-[10px] leading-tight">Configuration System</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-3">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium mb-1 transition-colors ${
                isActive
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`
            }
          >
            <LayoutDashboard size={16} />
            Dashboard
          </NavLink>

          {/* Spaces Section */}
          <div className="mt-4">
            <button
              onClick={() => setSpacesOpen(!spacesOpen)}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-400 transition-colors"
            >
              <span>Config Spaces</span>
              <ChevronDown size={12} className={`transition-transform ${spacesOpen ? 'rotate-0' : '-rotate-90'}`} />
            </button>

            {spacesOpen && (
              <div className="mt-1 space-y-0.5">
                {spaces.map(space => (
                  <NavLink
                    key={space.id}
                    to={`/spaces/${space.slug}`}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors group ${
                        isActive
                          ? 'bg-brand-600 text-white'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                      }`
                    }
                  >
                    <span className={`flex-shrink-0 ${
                      location.pathname === `/spaces/${space.slug}` ? 'text-white/70' : 'text-slate-500'
                    }`}>
                      {categoryIcon[space.category]}
                    </span>
                    <span className="flex-1 truncate text-[13px]">{space.name}</span>
                    <span className={`text-[10px] tabular-nums ${
                      location.pathname === `/spaces/${space.slug}` ? 'text-white/60' : 'text-slate-600'
                    }`}>
                      {space.rowCount}
                    </span>
                  </NavLink>
                ))}

                <button
                  onClick={() => navigate('/spaces/new')}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors mt-1"
                >
                  <Plus size={14} />
                  <span className="text-[13px]">Add New Space</span>
                </button>
              </div>
            )}
          </div>

          {/* API Section */}
          <div className="mt-5">
            <button
              onClick={() => setApiOpen(!apiOpen)}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-400 transition-colors"
            >
              <span>API & Integrations</span>
              <ChevronDown size={12} className={`transition-transform ${apiOpen ? 'rotate-0' : '-rotate-90'}`} />
            </button>

            {apiOpen && (
              <div className="mt-1 space-y-0.5">
                {/* API Key quick copy */}
                <div className="mx-1 mb-2 bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold flex items-center gap-1">
                      <Key size={9} />
                      Active API Key
                    </span>
                    <button
                      onClick={copyKey}
                      className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded transition-colors ${
                        keyCopied ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {keyCopied ? <Check size={9} /> : <Copy size={9} />}
                      {keyCopied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <code className="text-[10px] font-mono text-slate-400 block truncate">
                    {DEMO_API_KEY}…
                  </code>
                  <div className="flex items-center gap-1 mt-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                    <span className="text-[10px] text-slate-500">2 active keys</span>
                  </div>
                </div>

                <NavLink
                  to="/api"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`
                  }
                >
                  <Globe size={14} />
                  <span className="text-[13px]">API Reference</span>
                </NavLink>

                <NavLink
                  to="/audit"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`
                  }
                >
                  <ScrollText size={14} />
                  <span className="text-[13px]">Audit & Logs</span>
                </NavLink>
              </div>
            )}
          </div>
        </nav>

        {/* Bottom */}
        <div className="border-t border-slate-700/50 p-3 space-y-1">
          <NavLink
            to="/settings"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Settings size={16} />
            Settings
          </NavLink>

          {/* User */}
          <div className="flex items-center gap-2.5 px-3 py-2 mt-1">
            <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
              {currentUser.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-slate-300 text-xs font-medium truncate">{currentUser.name}</div>
              <div className="text-slate-500 text-[10px] truncate capitalize">{currentUser.role.replace('_', ' ')}</div>
            </div>
            <LogOut size={14} className="text-slate-600 hover:text-slate-400 cursor-pointer transition-colors" />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 h-14 flex items-center px-6 gap-4 shrink-0">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-sm text-gray-500 flex-1">
            <span
              className="hover:text-gray-800 cursor-pointer transition-colors"
              onClick={() => navigate('/dashboard')}
            >
              ConfigHub
            </span>
            {location.pathname !== '/dashboard' && (
              <>
                <ChevronRight size={14} className="text-gray-300" />
                {location.pathname === '/api' ? (
                  <span className="text-gray-800 font-medium">API Reference</span>
                ) : location.pathname === '/audit' ? (
                  <span className="text-gray-800 font-medium">Audit & Logs</span>
                ) : location.pathname.startsWith('/spaces/new') ? (
                  <span className="text-gray-800 font-medium">New Config Space</span>
                ) : location.pathname.includes('/schema') ? (
                  <>
                    <span
                      className="hover:text-gray-800 cursor-pointer transition-colors"
                      onClick={() => navigate(location.pathname.replace('/schema', ''))}
                    >
                      {spaces.find(s => location.pathname.includes(s.slug))?.name ?? 'Space'}
                    </span>
                    <ChevronRight size={14} className="text-gray-300" />
                    <span className="text-gray-800 font-medium">Edit Schema</span>
                  </>
                ) : (
                  <span className="text-gray-800 font-medium">
                    {spaces.find(s => location.pathname.includes(s.slug))?.name ?? 'Space'}
                  </span>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors relative">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <HelpCircle size={18} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
