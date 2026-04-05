import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Key, Copy, Check, Plus, Trash2, Eye, EyeOff,
  Terminal, Globe, ShieldCheck, RefreshCw, ChevronDown,
  ExternalLink, AlertCircle, Clock, Lock,
} from 'lucide-react'
import { spaces } from '../data/mockData'

// ── Mock API keys ─────────────────────────────────────────────────────────────

interface ApiKey {
  id: string
  name: string
  key: string
  scopes: string[]
  createdAt: string
  lastUsed: string | null
  status: 'active' | 'revoked'
}

const initialKeys: ApiKey[] = [
  {
    id: 'key-1',
    name: 'Procurement System (SAP)',
    key: 'chub_live_k8f2mNpQrXv9aLdE3wTyJsB6gHcU',
    scopes: ['car-price-cutoffs', 'vendor-tiers', 'part-tariff-rates'],
    createdAt: '2026-02-10T00:00:00Z',
    lastUsed: '2026-03-29T08:14:00Z',
    status: 'active',
  },
  {
    id: 'key-2',
    name: 'Dealer Portal',
    key: 'chub_live_Zn4qRmA7vKsY2pXj8eDcFtL5wIoG',
    scopes: ['dealer-incentive-slabs'],
    createdAt: '2026-03-01T00:00:00Z',
    lastUsed: '2026-03-28T15:30:00Z',
    status: 'active',
  },
  {
    id: 'key-3',
    name: 'Legacy MIS (Read-only)',
    key: 'chub_live_Hx9bWuC3fYnT6kPmVqD1eOsR4jAl',
    scopes: ['car-price-cutoffs'],
    createdAt: '2026-01-15T00:00:00Z',
    lastUsed: null,
    status: 'revoked',
  },
]

const BASE_URL = 'https://api.confighub.internal/v1'

// ── Helpers ───────────────────────────────────────────────────────────────────

function useCopy() {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {})
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }
  return { copy, copiedId }
}

function CopyButton({ text, id, copiedId, copy }: { text: string; id: string; copiedId: string | null; copy: (t: string, id: string) => void }) {
  const copied = copiedId === id
  return (
    <button
      onClick={() => copy(text, id)}
      className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border transition-all ${
        copied
          ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
          : 'bg-white border-gray-200 text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

function CodeBlock({ code, language, id, copiedId, copy }: { code: string; language: string; id: string; copiedId: string | null; copy: (t: string, id: string) => void }) {
  return (
    <div className="relative bg-slate-900 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-700">
        <span className="text-xs font-mono text-slate-400">{language}</span>
        <button
          onClick={() => copy(code, id)}
          className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-all ${
            copiedId === id
              ? 'text-emerald-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {copiedId === id ? <Check size={11} /> : <Copy size={11} />}
          {copiedId === id ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="px-4 py-4 text-sm font-mono text-slate-200 overflow-x-auto leading-relaxed whitespace-pre">{code}</pre>
    </div>
  )
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="mb-6">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between mb-3 group"
      >
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">{title}</h2>
        <ChevronDown size={15} className={`text-gray-400 transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && children}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function APIPage() {
  const navigate = useNavigate()
  const { copy, copiedId } = useCopy()
  const [keys, setKeys] = useState<ApiKey[]>(initialKeys)
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set())
  const [showNewKeyForm, setShowNewKeyForm] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>([])
  const [generatedKey, setGeneratedKey] = useState<string | null>(null)
  const [selectedSpace, setSelectedSpace] = useState(spaces[0]?.slug ?? '')
  const [revokeConfirm, setRevokeConfirm] = useState<string | null>(null)

  const toggleReveal = (id: string) => {
    setRevealedKeys(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const maskKey = (key: string) => key.slice(0, 12) + '••••••••••••••••••••' + key.slice(-4)

  const generateKey = () => {
    if (!newKeyName.trim()) return
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const rand = Array.from({ length: 28 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
    const key = `chub_live_${rand}`
    setGeneratedKey(key)
    const newKey: ApiKey = {
      id: `key-${Date.now()}`,
      name: newKeyName,
      key,
      scopes: newKeyScopes.length > 0 ? newKeyScopes : spaces.map(s => s.slug),
      createdAt: new Date().toISOString(),
      lastUsed: null,
      status: 'active',
    }
    setKeys(prev => [newKey, ...prev])
  }

  const revokeKey = (id: string) => {
    setKeys(prev => prev.map(k => k.id === id ? { ...k, status: 'revoked' as const } : k))
    setRevokeConfirm(null)
  }

  const activeKeys = keys.filter(k => k.status === 'active')
  const selectedSpaceObj = spaces.find(s => s.slug === selectedSpace)

  // Code examples
  const curlExample = `curl -X GET \\
  "${BASE_URL}/external/spaces/${selectedSpace}/rows" \\
  -H "Authorization: Bearer chub_live_k8f2mNpQrXv9aLdE3wTyJsB6gHcU" \\
  -H "Content-Type: application/json"`

  const jsExample = `const response = await fetch(
  "${BASE_URL}/external/spaces/${selectedSpace}/rows",
  {
    headers: {
      "Authorization": "Bearer chub_live_k8f2mNpQrXv9aLdE3wTyJsB6gHcU",
      "Content-Type": "application/json",
    },
  }
);

const { data, total } = await response.json();
console.log(data); // array of configuration rows`

  const pythonExample = `import requests

response = requests.get(
    "${BASE_URL}/external/spaces/${selectedSpace}/rows",
    headers={
        "Authorization": "Bearer chub_live_k8f2mNpQrXv9aLdE3wTyJsB6gHcU",
    }
)

data = response.json()
print(data["data"])  # list of configuration rows`

  const filteredExample = selectedSpaceObj?.activeSchema?.columns.slice(0, 2)
    .map(c => `${c.key}=<value>`)
    .join('&') ?? ''

  const sampleResponse = JSON.stringify({
    data: [
      Object.fromEntries(
        (selectedSpaceObj?.activeSchema?.columns ?? []).map(c => [
          c.key,
          c.type === 'number' ? 650000 : c.type === 'select' ? (c.options?.[0] ?? 'Option A') : 'Sample Value',
        ])
      ),
    ],
    total: selectedSpaceObj?.rowCount ?? 0,
    schema_version: selectedSpaceObj?.activeSchema?.version ?? 1,
  }, null, 2)

  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 bg-brand-100 rounded-xl flex items-center justify-center">
              <Globe size={18} className="text-brand-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">API Access</h1>
          </div>
          <p className="text-gray-500 text-sm ml-12">
            Connect your systems to ConfigHub using REST APIs. All endpoints are read-only for external consumers.
          </p>
        </div>

        {/* Base URL */}
        <div className="bg-slate-900 rounded-xl px-5 py-4 flex items-center justify-between mb-6">
          <div>
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">Base URL</div>
            <div className="text-slate-100 font-mono text-sm">{BASE_URL}</div>
          </div>
          <CopyButton text={BASE_URL} id="base-url" copiedId={copiedId} copy={copy} />
        </div>

        {/* ── API Keys ── */}
        <Section title="API Keys">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 mb-4">
            <AlertCircle size={15} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800">
              API keys grant <strong>read-only</strong> access to the spaces they are scoped to.
              Never share keys publicly. Revoke immediately if compromised.
            </p>
          </div>

          {/* Key list */}
          <div className="space-y-2 mb-3">
            {keys.map(apiKey => (
              <div
                key={apiKey.id}
                className={`bg-white border rounded-xl p-4 transition-colors ${
                  apiKey.status === 'revoked' ? 'border-gray-100 opacity-60' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      apiKey.status === 'revoked' ? 'bg-gray-100' : 'bg-brand-50'
                    }`}>
                      <Key size={14} className={apiKey.status === 'revoked' ? 'text-gray-400' : 'text-brand-600'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-gray-800">{apiKey.name}</span>
                        {apiKey.status === 'revoked' && (
                          <span className="text-xs bg-red-50 border border-red-200 text-red-600 px-2 py-0.5 rounded-full">Revoked</span>
                        )}
                      </div>
                      {/* Key value */}
                      <div className="flex items-center gap-2 mt-1.5">
                        <code className="text-xs font-mono text-gray-500 bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg truncate max-w-xs">
                          {revealedKeys.has(apiKey.id) ? apiKey.key : maskKey(apiKey.key)}
                        </code>
                        {apiKey.status === 'active' && (
                          <>
                            <button
                              onClick={() => toggleReveal(apiKey.id)}
                              className="text-gray-400 hover:text-gray-600 transition-colors"
                              title={revealedKeys.has(apiKey.id) ? 'Hide key' : 'Reveal key'}
                            >
                              {revealedKeys.has(apiKey.id) ? <EyeOff size={13} /> : <Eye size={13} />}
                            </button>
                            <CopyButton text={apiKey.key} id={apiKey.id} copiedId={copiedId} copy={copy} />
                          </>
                        )}
                      </div>
                      {/* Meta */}
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock size={11} />
                          Created {new Date(apiKey.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <RefreshCw size={11} />
                          {apiKey.lastUsed
                            ? `Last used ${new Date(apiKey.lastUsed).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                            : 'Never used'}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Lock size={11} />
                          {apiKey.scopes.length === spaces.length ? 'All spaces' : `${apiKey.scopes.length} space${apiKey.scopes.length !== 1 ? 's' : ''}`}
                        </span>
                      </div>
                    </div>
                  </div>
                  {apiKey.status === 'active' && (
                    <button
                      onClick={() => setRevokeConfirm(apiKey.id)}
                      className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 px-2.5 py-1.5 rounded-lg transition-all shrink-0"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Generate new key */}
          {!showNewKeyForm && !generatedKey ? (
            <button
              onClick={() => setShowNewKeyForm(true)}
              className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 border-2 border-dashed border-brand-200 hover:border-brand-300 hover:bg-brand-50 px-4 py-3 rounded-xl w-full justify-center transition-all"
            >
              <Plus size={15} />
              Generate New API Key
            </button>
          ) : generatedKey ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Check size={16} className="text-emerald-600" />
                <span className="text-sm font-semibold text-emerald-800">Key generated — copy it now!</span>
              </div>
              <p className="text-xs text-emerald-700 mb-3">
                This is the only time you'll see the full key. Store it securely.
              </p>
              <div className="flex items-center gap-2 bg-white border border-emerald-200 rounded-lg px-3 py-2">
                <code className="text-xs font-mono text-gray-700 flex-1 break-all">{generatedKey}</code>
                <CopyButton text={generatedKey} id="generated" copiedId={copiedId} copy={copy} />
              </div>
              <button
                onClick={() => { setGeneratedKey(null); setShowNewKeyForm(false); setNewKeyName(''); setNewKeyScopes([]) }}
                className="mt-3 text-xs text-emerald-600 hover:underline"
              >
                I've saved it — dismiss
              </button>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-semibold text-gray-700">New API Key</h4>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Key Name <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  value={newKeyName}
                  onChange={e => setNewKeyName(e.target.value)}
                  placeholder="e.g. Procurement System, Mobile App"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Scopes — which spaces can this key read?
                </label>
                <div className="flex flex-wrap gap-2">
                  {spaces.map(space => (
                    <button
                      key={space.slug}
                      onClick={() => setNewKeyScopes(prev =>
                        prev.includes(space.slug)
                          ? prev.filter(s => s !== space.slug)
                          : [...prev, space.slug]
                      )}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                        newKeyScopes.includes(space.slug) || newKeyScopes.length === 0
                          ? 'bg-brand-50 border-brand-200 text-brand-700'
                          : 'bg-white border-gray-200 text-gray-500'
                      }`}
                    >
                      {space.name}
                    </button>
                  ))}
                  <span className="text-xs text-gray-400 self-center ml-1">(all selected by default)</span>
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => { setShowNewKeyForm(false); setNewKeyName(''); setNewKeyScopes([]) }}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={generateKey}
                  disabled={!newKeyName.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                  <Key size={13} />
                  Generate Key
                </button>
              </div>
            </div>
          )}
        </Section>

        {/* ── Authentication ── */}
        <Section title="Authentication">
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
            <div className="flex items-start gap-3">
              <ShieldCheck size={18} className="text-brand-500 shrink-0 mt-0.5" />
              <div className="text-sm text-gray-600">
                Pass your API key in the <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono text-gray-800">Authorization</code> header
                as a Bearer token with every request.
              </div>
            </div>
            <CodeBlock
              code={`Authorization: Bearer chub_live_k8f2mNpQrXv9aLdE3wTyJsB6gHcU`}
              language="HTTP Header"
              id="auth-header"
              copiedId={copiedId}
              copy={copy}
            />
          </div>
        </Section>

        {/* ── Endpoints ── */}
        <Section title="Endpoints">
          <div className="space-y-3">
            {/* Endpoint cards */}
            {[
              {
                method: 'GET',
                path: '/external/spaces/{space-slug}/rows',
                description: 'Fetch all configuration rows for a space. Supports column-level filters and pagination.',
                params: [
                  { name: 'schema_version', type: 'integer', optional: true, desc: 'Pin to a specific schema version. Defaults to active.' },
                  { name: '<column_key>', type: 'string', optional: true, desc: 'Filter by any column value, e.g. car_make=Toyota' },
                  { name: 'limit', type: 'integer', optional: true, desc: 'Max rows to return (default 100, max 1000)' },
                  { name: 'cursor', type: 'string', optional: true, desc: 'Pagination cursor from previous response' },
                ],
              },
              {
                method: 'GET',
                path: '/external/spaces/{space-slug}/schema',
                description: 'Returns the active schema definition (column names, types, options) for a space.',
                params: [
                  { name: 'version', type: 'integer', optional: true, desc: 'Specific schema version. Defaults to active.' },
                ],
              },
              {
                method: 'GET',
                path: '/external/spaces',
                description: 'Lists all spaces your API key has access to, with metadata.',
                params: [],
              },
            ].map(ep => (
              <div key={ep.path} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="flex items-start gap-3 p-4">
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg font-mono shrink-0 mt-0.5">
                    {ep.method}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="text-sm font-mono text-gray-800">{ep.path}</code>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{ep.description}</p>
                    {ep.params.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Query Parameters</p>
                        {ep.params.map(p => (
                          <div key={p.name} className="flex items-start gap-2 text-xs">
                            <code className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded font-mono shrink-0">{p.name}</code>
                            <span className="text-gray-400 shrink-0">{p.type}</span>
                            {p.optional && <span className="text-gray-300 shrink-0">optional</span>}
                            <span className="text-gray-500">{p.desc}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Code Examples ── */}
        <Section title="Code Examples">
          {/* Space selector */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs text-gray-500 font-medium">Show examples for:</span>
            <select
              value={selectedSpace}
              onChange={e => setSelectedSpace(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {spaces.map(s => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
          </div>

          <div className="space-y-3">
            {/* Endpoint summary */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Endpoint URL</p>
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono text-gray-800 flex-1 break-all">
                  {BASE_URL}/external/spaces/{selectedSpace}/rows
                </code>
                <CopyButton
                  text={`${BASE_URL}/external/spaces/${selectedSpace}/rows`}
                  id="ep-url"
                  copiedId={copiedId}
                  copy={copy}
                />
              </div>
              {filteredExample && (
                <p className="text-xs text-gray-400 mt-2">
                  Filter example: <code className="bg-gray-100 px-1 rounded font-mono">?{filteredExample}</code>
                </p>
              )}
            </div>

            <CodeBlock code={curlExample}   language="cURL"       id="curl"   copiedId={copiedId} copy={copy} />
            <CodeBlock code={jsExample}     language="JavaScript" id="js"     copiedId={copiedId} copy={copy} />
            <CodeBlock code={pythonExample} language="Python"     id="python" copiedId={copiedId} copy={copy} />

            {/* Sample response */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Sample Response</p>
              <CodeBlock code={sampleResponse} language="JSON Response" id="response" copiedId={copiedId} copy={copy} />
            </div>
          </div>
        </Section>

        {/* ── Per-space endpoint quick ref ── */}
        <Section title="Space Endpoints Quick Reference" defaultOpen={false}>
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Space</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Endpoint</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide w-20">Schema</th>
                  <th className="px-4 py-2.5 w-16"></th>
                </tr>
              </thead>
              <tbody>
                {spaces.map((space, i) => (
                  <tr key={space.id} className={`border-b border-gray-100 last:border-0 ${i % 2 === 0 ? '' : 'bg-gray-50/30'}`}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800 text-xs">{space.name}</div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs font-mono text-gray-500">/external/spaces/{space.slug}/rows</code>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-500 font-mono">v{space.activeSchema?.version ?? 1}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => copy(`${BASE_URL}/external/spaces/${space.slug}/rows`, `qr-${space.id}`)}
                        className="text-gray-400 hover:text-brand-600 transition-colors"
                        title="Copy URL"
                      >
                        {copiedId === `qr-${space.id}` ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* ── Rate limits ── */}
        <Section title="Rate Limits & Notes" defaultOpen={false}>
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3 text-sm text-gray-600">
            {[
              { label: 'Rate limit',       value: '1,000 requests / minute per API key' },
              { label: 'Max page size',    value: '1,000 rows per request' },
              { label: 'Pagination',       value: 'Cursor-based — use the cursor field from each response' },
              { label: 'Cache TTL',        value: 'Configurations are cached for 60 seconds on the server' },
              { label: 'Response format',  value: 'JSON only (application/json)' },
              { label: 'Allowed methods',  value: 'GET only — external API keys cannot write data' },
            ].map(item => (
              <div key={item.label} className="flex items-start gap-4 py-2 border-b border-gray-50 last:border-0">
                <span className="text-gray-400 text-xs font-medium w-32 shrink-0 pt-0.5">{item.label}</span>
                <span className="text-gray-700 text-sm">{item.value}</span>
              </div>
            ))}
          </div>
        </Section>

      </div>

      {/* Revoke confirm modal */}
      {revokeConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setRevokeConfirm(null)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 w-80 mx-4" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Key size={22} className="text-red-500" />
            </div>
            <h3 className="text-center font-semibold text-gray-900 mb-1">Revoke this API key?</h3>
            <p className="text-center text-sm text-gray-500 mb-5">
              Any system using this key will immediately lose access. This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setRevokeConfirm(null)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={() => revokeKey(revokeConfirm)} className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium">Revoke</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
