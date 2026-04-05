import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import DashboardPage from './pages/DashboardPage'
import SpaceDetailPage from './pages/SpaceDetailPage'
import SchemaEditorPage from './pages/SchemaEditorPage'
import CreateSpacePage from './pages/CreateSpacePage'
import APIPage from './pages/APIPage'
import AuditPage from './pages/AuditPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="spaces/:spaceSlug" element={<SpaceDetailPage />} />
          <Route path="spaces/:spaceSlug/schema" element={<SchemaEditorPage />} />
          <Route path="spaces/new" element={<CreateSpacePage />} />
          <Route path="api" element={<APIPage />} />
          <Route path="audit" element={<AuditPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
