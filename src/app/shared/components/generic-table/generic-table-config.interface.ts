/**
 * Generic Table Configuration Interfaces
 * 
 * These interfaces define the configuration system for the generic table component
 * that can handle different data types and unique actions across all overview tables.
 */

import { CrudService } from '../../services/crud.service';

// Base column configuration
export interface ColumnConfig<T> {
  key: string; // Property key from your data model (always string)
  label: string;
  type: 'text' | 'badge' | 'avatar' | 'date' | 'number' | 'custom';
  sortable?: boolean;
  filterable?: boolean;
  customRenderer?: string; // Template reference for custom rendering
  width?: string;
  align?: 'left' | 'center' | 'right';
  hidden?: boolean;
}

// Action configuration
export interface ActionConfig<T> {
  type: 'single' | 'bulk' | 'both';
  label: string;
  icon?: string;
  color?: 'primary' | 'accent' | 'warn';
  condition?: (item: T) => boolean;
  handler: (items: T[], context?: ActionContext<T>) => void;
  requiresConfirmation?: boolean;
  confirmationMessage?: string;
  disabled?: boolean;
  tooltip?: string;
}

// Action context passed to handlers
export interface ActionContext<T> {
  selection: any;
  data: T[];
  service: CrudService<T>;
  component: any; // Reference to the parent component
  [key: string]: any; // Allow additional context properties
}

// Table features configuration
export interface TableFeatures {
  selection: boolean;
  pagination: boolean;
  sorting: boolean;
  filtering: boolean;
  addButton: boolean;
  search: boolean;
  export?: boolean;
  refresh?: boolean;
}

// Main table configuration
export interface GenericTableConfig<T> {
  // Data & Service
  dataType: string;
  service: CrudService<T>;
  
  // Columns
  columns: ColumnConfig<T>[];
  
  // Actions
  actions: ActionConfig<T>[];
  
  // Features
  features: TableFeatures;
  
  // UI Configuration
  ui?: {
    searchPlaceholder?: string;
    addButtonText?: string;
    emptyMessage?: string;
    loadingMessage?: string;
    noDataMessage?: string;
  };
  
  // Styling
  styling?: {
    tableClass?: string;
    headerClass?: string;
    rowClass?: string;
    cellClass?: string;
  };
}

// Event interfaces
export interface TableActionEvent<T> {
  action: string;
  items: T[];
  context?: ActionContext<T>;
}

export interface TableSelectionEvent<T> {
  selected: T[];
  selectedIds: string[];
  isAllSelected: boolean;
}

export interface TableSortEvent {
  column: string;
  direction: 'asc' | 'desc';
}

export interface TableFilterEvent {
  column: string;
  value: any;
  operator?: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan';
}

// Badge color mapping
export interface BadgeColorConfig {
  [key: string]: 'primary' | 'accent' | 'warn' | 'active' | 'inactive' | 'info' | 'success' | 'warning' | 'error' | 'basic' | 'disabled' | 'pending' | 'paid' | 'refunded' | 'blocked' | 'suspended' | 'reported' | 'away' | 'broker' | 'notable' | 'on-hold' | 'waiting-for-queue' | 'expired' | 'delivered' | 'canceled' | 'showing';
}

// Custom renderer types
export type CustomRendererType = 
  | 'trendingToggle'
  | 'brokerBadge'
  | 'comingFromRenderer'
  | 'statusBadge'
  | 'avatarWithName'
  | 'dateWithTime'
  | 'numberWithCurrency'
  | 'booleanToggle'
  | 'actionButtons';

// Predefined column types for common use cases
export const COLUMN_TYPES = {
  TEXT: 'text' as const,
  BADGE: 'badge' as const,
  AVATAR: 'avatar' as const,
  DATE: 'date' as const,
  NUMBER: 'number' as const,
  CUSTOM: 'custom' as const,
};

// Predefined action types
export const ACTION_TYPES = {
  SINGLE: 'single' as const,
  BULK: 'bulk' as const,
  BOTH: 'both' as const,
};

// Common badge color mappings - matches existing badge system
export const COMMON_BADGE_COLORS: BadgeColorConfig = {
  // Status colors
  'active': 'active',
  'inactive': 'inactive',
  'disabled': 'disabled',
  'enabled': 'active',
  'pending': 'pending',
  'approved': 'paid',
  'rejected': 'refunded',
  'blocked': 'blocked',
  'suspended': 'suspended',
  'invited': 'reported',
  'away': 'away',
  
  // Admin types
  'superadmin': 'basic',
  'concierge': 'basic',
  'broker': 'broker',
  'notable': 'notable',
  
  // Notable status
  'trending': 'paid',
  'not_trending': 'inactive',
  'on-hold': 'on-hold',
  'waiting-for-queue': 'waiting-for-queue',
  'expired': 'expired',
  'delivered': 'delivered',
  'canceled': 'canceled',
  'refunded': 'refunded',
  'showing': 'showing',
  
  // Default fallback
  'default': 'basic'
};
