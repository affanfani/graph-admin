/**
 * Generic Table Configuration Factories
 * 
 * Predefined configurations for different table types used in the overview pages.
 * These can be used as-is or customized for specific use cases.
 */

import { 
  GenericTableConfig, 
  ColumnConfig, 
  ActionConfig, 
  TableFeatures,
  COMMON_BADGE_COLORS 
} from './generic-table-config.interface';
import { Admin } from '../../models/admin';
import { Notable } from '../../models/notable';
import { Report } from '../../models/report';
import { Applicant } from '../../models/applicant';
import { CrudService } from '../../services/crud.service';

// Base features configurations
const BASE_FEATURES: TableFeatures = {
  selection: true,
  pagination: true,
  sorting: true,
  filtering: true,
  addButton: true,
  search: true,
  export: false,
  refresh: true
};

const READ_ONLY_FEATURES: TableFeatures = {
  selection: false,
  pagination: true,
  sorting: true,
  filtering: false,
  addButton: false,
  search: false,
  export: false,
  refresh: true
};

// Common column configurations
const COMMON_COLUMNS = {
  firstName: { key: 'firstName', label: 'Name', type: 'avatar' as const, sortable: true },
  email: { key: 'email', label: 'Email', type: 'text' as const, sortable: true },
  status: { key: 'status', label: 'Status', type: 'badge' as const, sortable: true },
  lastActivity: { key: 'lastActivity', label: 'Last Seen', type: 'date' as const, sortable: true },
  createdAt: { key: 'createdAt', label: 'Created', type: 'date' as const, sortable: true }
};

// Concierges Table Configuration
export function createConciergesConfig(service: CrudService<Admin>): GenericTableConfig<Admin> {
  return {
    dataType: 'admin',
    service: service,
    columns: [
      COMMON_COLUMNS.firstName,
      COMMON_COLUMNS.status,
      COMMON_COLUMNS.lastActivity,
      { key: 'clients', label: 'Notables', type: 'number', sortable: true, align: 'right' },
      { key: 'brokers', label: 'Brokers', type: 'number', sortable: true, align: 'right' },
      { key: 'earnings', label: 'Total Earned', type: 'number', sortable: true, align: 'right' }
    ],
    actions: [
      {
        type: 'single',
        label: 'Edit',
        icon: 'edit',
        handler: (items, context) => {
          // This will be handled by the parent component
          console.log('Edit action triggered for:', items[0]);
        }
      },
      {
        type: 'single',
        label: 'View As',
        icon: 'visibility',
        condition: (item) => item.status !== 'invited',
        handler: (items, context) => {
          console.log('View As action triggered for:', items[0]);
        }
      },
      {
        type: 'both',
        label: 'Disable',
        icon: 'block',
        color: 'warn',
        condition: (item) => item.status !== 'disabled' && item.status !== 'invited',
        handler: (items, context) => {
          console.log('Disable action triggered for:', items);
        }
      },
      {
        type: 'both',
        label: 'Activate',
        icon: 'check_circle',
        color: 'primary',
        condition: (item) => item.status !== 'active' && item.status !== 'invited',
        handler: (items, context) => {
          console.log('Activate action triggered for:', items);
        }
      }
    ],
    features: BASE_FEATURES,
    ui: {
      searchPlaceholder: 'Search concierges...',
      addButtonText: 'Add Concierge',
      emptyMessage: 'No concierges found',
      noDataMessage: 'No concierges available'
    }
  };
}

// Brokers Table Configuration
export function createBrokersConfig(service: CrudService<Admin>): GenericTableConfig<Admin> {
  return {
    dataType: 'admin',
    service: service,
    columns: [
      COMMON_COLUMNS.firstName,
      COMMON_COLUMNS.status,
      COMMON_COLUMNS.lastActivity,
      { key: 'clients', label: 'Notables', type: 'number', sortable: true, align: 'right' },
      { key: 'averageTake', label: 'Avg. Take', type: 'number', sortable: true, align: 'right' },
      { key: 'ourTake', label: 'Our Take', type: 'number', sortable: true, align: 'right' },
      { key: 'earnings', label: 'Total Earned', type: 'number', sortable: true, align: 'right' }
    ],
    actions: [
      {
        type: 'single',
        label: 'Edit',
        icon: 'edit',
        handler: (items, context) => {
          console.log('Edit action triggered for:', items[0]);
        }
      },
      {
        type: 'single',
        label: 'View As',
        icon: 'visibility',
        condition: (item) => item.status !== 'invited',
        handler: (items, context) => {
          console.log('View As action triggered for:', items[0]);
        }
      },
      {
        type: 'both',
        label: 'Disable',
        icon: 'block',
        color: 'warn',
        condition: (item) => item.status !== 'disabled' && item.status !== 'invited',
        handler: (items, context) => {
          console.log('Disable action triggered for:', items);
        }
      },
      {
        type: 'both',
        label: 'Activate',
        icon: 'check_circle',
        color: 'primary',
        condition: (item) => item.status !== 'active' && item.status !== 'invited',
        handler: (items, context) => {
          console.log('Activate action triggered for:', items);
        }
      }
    ],
    features: BASE_FEATURES,
    ui: {
      searchPlaceholder: 'Search brokers...',
      addButtonText: 'Add Broker',
      emptyMessage: 'No brokers found',
      noDataMessage: 'No brokers available'
    }
  };
}

// Notables Table Configuration
export function createNotablesConfig(service: CrudService<Notable>): GenericTableConfig<Notable> {
  return {
    dataType: 'notable',
    service: service,
    columns: [
      { key: 'trending', label: 'Trending', type: 'custom', customRenderer: 'trendingToggle', sortable: false },
      COMMON_COLUMNS.firstName,
      COMMON_COLUMNS.email,
      { key: 'phone', label: 'Phone', type: 'text', sortable: true },
      COMMON_COLUMNS.status,
      { key: 'onboardingStatus', label: 'Onboarding', type: 'badge', sortable: true },
      { key: 'stripe', label: 'Stripe', type: 'badge', sortable: true },
      COMMON_COLUMNS.lastActivity,
      { key: 'graphPrice', label: 'Graph Price', type: 'number', sortable: true, align: 'right' },
      { key: 'brokerTake', label: 'Broker Take', type: 'number', sortable: true, align: 'right' },
      { key: 'managedBy', label: 'Managed By', type: 'custom', customRenderer: 'brokerBadge', sortable: false }
    ],
    actions: [
      {
        type: 'single',
        label: 'Edit',
        icon: 'edit',
        handler: (items, context) => {
          console.log('Edit action triggered for:', items[0]);
        }
      },
      {
        type: 'both',
        label: 'Make Public',
        icon: 'public',
        color: 'primary',
        condition: (item) => item.isHidden,
        handler: (items, context) => {
          console.log('Make Public action triggered for:', items);
        }
      },
      {
        type: 'both',
        label: 'Make Private',
        icon: 'lock',
        color: 'accent',
        condition: (item) => !item.isHidden,
        handler: (items, context) => {
          console.log('Make Private action triggered for:', items);
        }
      },
      {
        type: 'both',
        label: 'Disable',
        icon: 'block',
        color: 'warn',
        condition: (item) => item.status !== 'disabled',
        handler: (items, context) => {
          console.log('Disable action triggered for:', items);
        }
      },
      {
        type: 'both',
        label: 'Activate',
        icon: 'check_circle',
        color: 'primary',
        condition: (item) => item.status !== 'active',
        handler: (items, context) => {
          console.log('Activate action triggered for:', items);
        }
      }
    ],
    features: BASE_FEATURES,
    ui: {
      searchPlaceholder: 'Search notables...',
      addButtonText: 'Add Notable',
      emptyMessage: 'No notables found',
      noDataMessage: 'No notables available'
    }
  };
}

// Customers Table Configuration
export function createCustomersConfig(service: CrudService<Report>): GenericTableConfig<Report> {
  return {
    dataType: 'report',
    service: service,
    columns: [
      COMMON_COLUMNS.firstName,
      COMMON_COLUMNS.email,
      COMMON_COLUMNS.status,
      { key: 'comingFrom', label: 'Coming From', type: 'custom', customRenderer: 'comingFromRenderer', sortable: false },
      { key: 'reason', label: 'Reason', type: 'text', sortable: true },
      { key: 'comment', label: 'Comment', type: 'text', sortable: false }
    ],
    actions: [
      {
        type: 'both',
        label: 'Block',
        icon: 'block',
        color: 'warn',
        condition: (item) => item.status !== 'suspended',
        handler: (items, context) => {
          console.log('Block action triggered for:', items);
        }
      },
      {
        type: 'both',
        label: 'Unblock',
        icon: 'check_circle',
        color: 'primary',
        condition: (item) => item.status !== 'active',
        handler: (items, context) => {
          console.log('Unblock action triggered for:', items);
        }
      },
      {
        type: 'both',
        label: 'Suspend',
        icon: 'pause',
        color: 'accent',
        condition: (item) => item.status !== 'suspended',
        handler: (items, context) => {
          console.log('Suspend action triggered for:', items);
        }
      }
    ],
    features: {
      ...BASE_FEATURES,
      addButton: false
    },
    ui: {
      searchPlaceholder: 'Search customers...',
      emptyMessage: 'No customers found',
      noDataMessage: 'No customers available'
    }
  };
}

// Applicants Table Configuration
export function createApplicantsConfig(service: CrudService<Applicant>): GenericTableConfig<Applicant> {
  return {
    dataType: 'applicant',
    service: service,
    columns: [
      { key: 'fullName', label: 'Name', type: 'avatar', sortable: true },
      { key: 'type', label: 'Type', type: 'badge', sortable: true },
      { key: 'role', label: 'Role', type: 'text', sortable: true },
      COMMON_COLUMNS.status,
      { key: 'companyName', label: 'Company', type: 'text', sortable: true },
      { key: 'website', label: 'Website', type: 'text', sortable: false },
      { key: 'industry', label: 'Industry', type: 'text', sortable: true },
      COMMON_COLUMNS.email,
      { key: 'phone', label: 'Phone', type: 'text', sortable: true },
      { key: 'country', label: 'Country', type: 'text', sortable: true },
      { key: 'instructions', label: 'Instructions', type: 'text', sortable: false },
      COMMON_COLUMNS.createdAt
    ],
    actions: [
      {
        type: 'single',
        label: 'Approve',
        icon: 'check_circle',
        color: 'primary',
        condition: (item) => item.status !== 'approved',
        handler: (items, context) => {
          console.log('Approve action triggered for:', items[0]);
        }
      },
      {
        type: 'single',
        label: 'Reject',
        icon: 'cancel',
        color: 'warn',
        condition: (item) => item.status !== 'rejected',
        handler: (items, context) => {
          console.log('Reject action triggered for:', items[0]);
        }
      },
      {
        type: 'single',
        label: 'Convert to Notable',
        icon: 'person_add',
        color: 'accent',
        condition: (item) => item.type === 'Notable',
        handler: (items, context) => {
          console.log('Convert to Notable action triggered for:', items[0]);
        }
      },
      {
        type: 'single',
        label: 'Convert to Broker',
        icon: 'business',
        color: 'accent',
        condition: (item) => item.type === 'Broker',
        handler: (items, context) => {
          console.log('Convert to Broker action triggered for:', items[0]);
        }
      }
    ],
    features: {
      ...BASE_FEATURES,
      addButton: false
    },
    ui: {
      searchPlaceholder: 'Search applicants...',
      emptyMessage: 'No applicants found',
      noDataMessage: 'No applicants available'
    }
  };
}

// Superadmins Table Configuration
export function createSuperadminsConfig(service: CrudService<Admin>): GenericTableConfig<Admin> {
  return {
    dataType: 'admin',
    service: service,
    columns: [
      { 
        key: 'firstName', 
        label: 'Name', 
        type: 'avatar', 
        sortable: true,
        width: '25%'
      },
      { 
        key: 'status', 
        label: 'Status', 
        type: 'badge', 
        sortable: true 
      },
      { 
        key: 'lastActivity', 
        label: 'Last seen', 
        type: 'date', 
        sortable: true 
      },
      { 
        key: 'email', 
        label: 'Email', 
        type: 'text', 
        sortable: true 
      },
      { 
        key: 'createdAt', 
        label: 'Created', 
        type: 'date', 
        sortable: true 
      }
    ],
    actions: [],
    features: READ_ONLY_FEATURES,
    ui: {
      emptyMessage: 'No superadmins found',
      noDataMessage: 'No superadmins available'
    }
  };
}

// Franchise Group Members Table Configuration
export function createFranchiseGroupMembersConfig(service: CrudService<Notable>): GenericTableConfig<Notable> {
  return {
    dataType: 'notable',
    service: service,
    columns: [
      { 
        key: 'firstName', 
        label: 'Name', 
        type: 'avatar' as const, 
        sortable: true,
        width: '25%'
      },
      { 
        key: 'status', 
        label: 'Status', 
        type: 'badge' as const, 
        sortable: true 
      },
      { 
        key: 'groups', 
        label: 'Current Group Membership', 
        type: 'custom' as const, 
        customRenderer: 'groupMembership',
        sortable: false 
      },
      { 
        key: 'lastActivity', 
        label: 'Last Seen', 
        type: 'date' as const, 
        sortable: true 
      }
    ],
    actions: [
      {
        type: 'single',
        label: 'Remove from Group',
        icon: 'remove_circle',
        color: 'warn',
        handler: (items, context) => {
          // This will be handled by the parent component
        }
      },
      {
        type: 'bulk',
        label: 'Remove Selected from Group',
        icon: 'remove_circle',
        color: 'warn',
        handler: (items, context) => {
          // This will be handled by the parent component
        }
      }
    ],
    features: {
      selection: true,
      pagination: false, // We'll handle pagination in the parent
      sorting: true,
      filtering: false,
      addButton: false, // Add button is handled by the parent
      search: true, // Enable search functionality
      export: false,
      refresh: false // Refresh is handled by the parent
    },
    ui: {
      searchPlaceholder: 'Search group members...',
      emptyMessage: 'No members assigned to this group',
      noDataMessage: 'No members available'
    }
  };
}

// Configuration factory function
export function createTableConfig<T>(
  tableType: 'concierges' | 'brokers' | 'notables' | 'customers' | 'applicants' | 'superadmins' | 'franchise-group-members',
  service: CrudService<T>
): GenericTableConfig<T> {
  switch (tableType) {
    case 'concierges':
      return createConciergesConfig(service as unknown as CrudService<Admin>) as unknown as GenericTableConfig<T>;
    case 'brokers':
      return createBrokersConfig(service as unknown as CrudService<Admin>) as unknown as GenericTableConfig<T>;
    case 'notables':
      return createNotablesConfig(service as unknown as CrudService<Notable>) as unknown as GenericTableConfig<T>;
    case 'customers':
      return createCustomersConfig(service as unknown as CrudService<Report>) as unknown as GenericTableConfig<T>;
    case 'applicants':
      return createApplicantsConfig(service as unknown as CrudService<Applicant>) as unknown as GenericTableConfig<T>;
    case 'superadmins':
      return createSuperadminsConfig(service as unknown as CrudService<Admin>) as unknown as GenericTableConfig<T>;
    case 'franchise-group-members':
      return createFranchiseGroupMembersConfig(service as unknown as CrudService<Notable>) as unknown as GenericTableConfig<T>;
    default:
      throw new Error(`Unknown table type: ${tableType}`);
  }
}

// Utility function to create custom configurations
export function createCustomConfig<T>(
  baseConfig: Partial<GenericTableConfig<T>>,
  service: CrudService<T>
): GenericTableConfig<T> {
  return {
    dataType: 'custom',
    service: service,
    columns: [],
    actions: [],
    features: BASE_FEATURES,
    ui: {
      searchPlaceholder: 'Search...',
      addButtonText: 'Add',
      emptyMessage: 'No data found',
      noDataMessage: 'No data available'
    },
    ...baseConfig
  };
}
