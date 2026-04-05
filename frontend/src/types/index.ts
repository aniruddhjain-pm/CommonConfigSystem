export type ColumnType = 'text' | 'number' | 'date' | 'select' | 'boolean';

export type UseCaseCategory = 'pricing' | 'procurement' | 'hr' | 'operations' | 'finance' | 'other';

export interface ColumnDefinition {
  key: string;
  label: string;
  type: ColumnType;
  required: boolean;
  options?: string[];   // for select type
  width?: number;
}

export interface SchemaVersion {
  id: string;
  version: number;
  status: 'draft' | 'active' | 'deprecated';
  columns: ColumnDefinition[];
  publishedAt?: string;
  createdAt: string;
}

export interface ConfigSpace {
  id: string;
  tenantId: string;
  slug: string;
  name: string;
  description: string;
  category: UseCaseCategory;
  activeSchema?: SchemaVersion;
  rowCount: number;
  lastModified: string;
  createdBy: string;
}

export interface ConfigRow {
  id: string;
  spaceId: string;
  schemaVersionId: string;
  data: Record<string, unknown>;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  _isNew?: boolean;
  _isDirty?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'tenant_admin' | 'editor' | 'viewer';
  tenantId: string;
  avatar: string;
}
