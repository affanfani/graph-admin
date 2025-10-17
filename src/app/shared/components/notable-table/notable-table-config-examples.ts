/**
 * Notable Table Configuration Examples
 * 
 * This file demonstrates how to use the new NotableTableConfig system
 * for different contexts while maintaining backward compatibility.
 */

import { NotableTableConfig, NotableTableComponent } from './notable-table.component';

// Example 1: Notables Overview Screen (Full functionality)
export const NOTABLES_OVERVIEW_CONFIG: NotableTableConfig = {
  context: 'notables',
  columns: [
    'select', 
    'trending', 
    'firstName', 
    'email', 
    'phone', 
    'status', 
    'onboardingStatus', 
    'stripe', 
    'lastActivity', 
    'graphPrice', 
    'brokerTake', 
    'managedBy'
  ],
  actions: {
    showAddButton: true,
    showBulkActions: true
  }
};

// Example 2: Broker Profile Screen (Assignment functionality)
export const BROKER_PROFILE_CONFIG: NotableTableConfig = {
  context: 'brokers',
  columns: [
    'select', 
    'trending', 
    'firstName', 
    'email', 
    'phone', 
    'status', 
    'onboardingStatus', 
    'stripe', 
    'lastActivity', 
    'graphPrice', 
    'brokerTake'
    // Note: 'managedBy' is excluded for broker context
  ],
  actions: {
    showAddButton: false,
    showBulkActions: false,
    customActions: ['assign']
  }
};

// Example 3: Franchise Group Profile Screen (Group assignment)
export const GROUP_PROFILE_CONFIG: NotableTableConfig = {
  context: 'franchise-groups',
  columns: [
    'select', 
    'trending', 
    'firstName', 
    'email', 
    'phone', 
    'status', 
    'onboardingStatus', 
    'stripe', 
    'lastActivity', 
    'graphPrice', 
    'brokerTake'
    // Note: 'managedBy' is excluded for group context
  ],
  actions: {
    showAddButton: false,
    showBulkActions: false,
    customActions: ['addToGroup']
  }
};

// Example 4: Concierge Profile Screen (Read-only)
export const CONCIERGE_PROFILE_CONFIG: NotableTableConfig = {
  context: 'concierge',
  columns: [
    'select', 
    'trending', 
    'firstName', 
    'email', 
    'phone', 
    'status', 
    'onboardingStatus', 
    'stripe', 
    'lastActivity', 
    'graphPrice', 
    'brokerTake'
  ],
  actions: {
    showAddButton: false,
    showBulkActions: false
  }
};

// Example 5: Using the static helper methods
export const CONFIGS_USING_HELPERS = {
  notables: NotableTableComponent.createNotablesConfig(),
  broker: NotableTableComponent.createBrokerConfig(),
  group: NotableTableComponent.createGroupConfig(),
  concierge: NotableTableComponent.createConciergeConfig()
};

// Example 6: Custom configuration with partial overrides
export const CUSTOM_CONFIG: NotableTableConfig = {
  context: 'notables',
  columns: [
    'select', 
    'firstName', 
    'email', 
    'status', 
    'lastActivity'
    // Only show essential columns
  ],
  actions: {
    showAddButton: true,
    showBulkActions: false, // Disable bulk actions
    customActions: []
  }
};

/**
 * Usage Examples:
 * 
 * 1. In component template:
 *    <app-notable-table [tableConfig]="NOTABLES_OVERVIEW_CONFIG" [data]="notables"></app-notable-table>
 * 
 * 2. In component class:
 *    export class MyComponent {
 *      tableConfig = NOTABLES_OVERVIEW_CONFIG;
 *    }
 * 
 * 3. Using static helpers:
 *    export class MyComponent {
 *      tableConfig = NotableTableComponent.createBrokerConfig();
 *    }
 * 
 * 4. Backward compatibility (existing code still works):
 *    <app-notable-table [showBrokerActions]="true" [data]="notables"></app-notable-table>
 */
