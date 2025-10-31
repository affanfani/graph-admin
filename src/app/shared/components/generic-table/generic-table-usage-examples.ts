/**
 * Generic Table Usage Examples
 * 
 * This file demonstrates how to use the generic table component in different scenarios.
 */

import { Component, OnInit } from '@angular/core';
import { 
  GenericTableComponent, 
  GenericTableConfig, 
  TableActionEvent,
  TableSelectionEvent,
  createTableConfig,
  createCustomConfig
} from './index';
import { Admin, Notable, Report, Applicant } from '../../models';
import { AdminService, NotableService, ReportService, ApplicantService } from '../../services';

// Example 1: Basic Usage with Predefined Configuration
@Component({
  selector: 'app-example-concierges',
  template: `
    <app-generic-table
      [config]="tableConfig"
      [data]="concierges"
      [isLoading]="isLoading"
      [totalCount]="totalCount"
      [pageSize]="pageSize"
      [pageIndex]="pageIndex"
      (actionExecuted)="onActionExecuted($event)"
      (selectionChanged)="onSelectionChanged($event)"
      (pageChanged)="onPageChanged($event)"
      (searchChanged)="onSearchChanged($event)"
    ></app-generic-table>
  `
})
export class ExampleConciergesComponent implements OnInit {
  tableConfig!: GenericTableConfig<Admin>;
  concierges: Admin[] = [];
  isLoading = false;
  totalCount = 0;
  pageSize = 25;
  pageIndex = 0;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    // Create configuration using factory function
    this.tableConfig = createTableConfig('concierges', this.adminService);
    
    // Override action handlers with actual implementations
    this.tableConfig.actions.forEach(action => {
      const originalHandler = action.handler;
      action.handler = (items, context) => {
        this.handleAction(action.label, items, context);
      };
    });

    this.loadData();
  }

  private handleAction(actionLabel: string, items: Admin[], context: any): void {
    switch (actionLabel) {
      case 'Edit':
        this.editConcierge(items[0]);
        break;
      case 'View As':
        this.viewAsConcierge(items[0]);
        break;
      case 'Disable':
        this.disableConcierges(items);
        break;
      case 'Activate':
        this.activateConcierges(items);
        break;
      default:
        console.log(`Action ${actionLabel} not implemented`);
    }
  }

  private editConcierge(concierge: Admin): void {
    // Open edit dialog
    console.log('Opening edit dialog for:', concierge);
  }

  private viewAsConcierge(concierge: Admin): void {
    // Implement view as functionality
    console.log('Viewing as:', concierge);
  }

  private disableConcierges(concierges: Admin[]): void {
    // Implement disable functionality
    console.log('Disabling concierges:', concierges);
  }

  private activateConcierges(concierges: Admin[]): void {
    // Implement activate functionality
    console.log('Activating concierges:', concierges);
  }

  onActionExecuted(event: TableActionEvent<Admin>): void {
    console.log('Action executed:', event);
    // Refresh data if needed
    this.loadData();
  }

  onSelectionChanged(event: TableSelectionEvent<Admin>): void {
    console.log('Selection changed:', event);
  }

  onPageChanged(event: {pageIndex: number, pageSize: number}): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  onSearchChanged(searchTerm: string): void {
    console.log('Search changed:', searchTerm);
    this.loadData();
  }

  private loadData(): void {
    this.isLoading = true;
    // Load data from service
    this.adminService.getAll({
      page: this.pageIndex,
      limit: this.pageSize,
      // Add search and filter parameters
    }).then(response => {
      this.concierges = response.data;
      this.totalCount = response.total;
      this.isLoading = false;
    }).catch(error => {
      console.error('Error loading data:', error);
      this.isLoading = false;
    });
  }
}

// Example 2: Custom Configuration
@Component({
  selector: 'app-example-custom',
  template: `
    <app-generic-table
      [config]="customConfig"
      [data]="customData"
      [isLoading]="isLoading"
      (actionExecuted)="onActionExecuted($event)"
    ></app-generic-table>
  `
})
export class ExampleCustomComponent implements OnInit {
  customConfig!: GenericTableConfig<any>;
  customData: any[] = [];
  isLoading = false;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    // Create custom configuration
    this.customConfig = createCustomConfig({
      columns: [
        { key: 'name', label: 'Name', type: 'text', sortable: true },
        { key: 'status', label: 'Status', type: 'badge', sortable: true },
        { key: 'createdAt', label: 'Created', type: 'date', sortable: true }
      ],
      actions: [
        {
          type: 'single',
          label: 'Custom Action',
          icon: 'star',
          color: 'primary',
          handler: (items, context) => {
            console.log('Custom action executed:', items);
          }
        }
      ],
      features: {
        selection: true,
        pagination: true,
        sorting: true,
        filtering: false,
        addButton: false,
        search: true,
        export: false,
        refresh: true
      },
      ui: {
        searchPlaceholder: 'Search custom data...',
        emptyMessage: 'No custom data found'
      }
    }, this.adminService);

    this.loadData();
  }

  onActionExecuted(event: TableActionEvent<any>): void {
    console.log('Custom action executed:', event);
  }

  private loadData(): void {
    // Load custom data
    this.customData = [
      { name: 'Item 1', status: 'active', createdAt: new Date() },
      { name: 'Item 2', status: 'inactive', createdAt: new Date() }
    ];
  }
}

// Example 3: Notable Table with Assignment Actions
@Component({
  selector: 'app-example-notables-assignment',
  template: `
    <app-generic-table
      [config]="notablesConfig"
      [data]="notables"
      [isLoading]="isLoading"
      (actionExecuted)="onActionExecuted($event)"
    ></app-generic-table>
  `
})
export class ExampleNotablesAssignmentComponent implements OnInit {
  notablesConfig!: GenericTableConfig<Notable>;
  notables: Notable[] = [];
  isLoading = false;
  brokerId?: string;
  groupId?: string;

  constructor(private notableService: NotableService) {}

  ngOnInit(): void {
    this.notablesConfig = createTableConfig('notables', this.notableService);
    
    // Add assignment-specific actions
    this.notablesConfig.actions.push(
      {
        type: 'both',
        label: 'Assign to Broker',
        icon: 'person_add',
        color: 'primary',
        handler: (items, context) => {
          this.assignToBroker(items);
        }
      },
      {
        type: 'both',
        label: 'Add to Group',
        icon: 'group_add',
        color: 'accent',
        handler: (items, context) => {
          this.addToGroup(items);
        }
      }
    );

    // Remove managedBy column for assignment context
    this.notablesConfig.columns = this.notablesConfig.columns.filter(
      col => col.key !== 'managedBy'
    );

    this.loadData();
  }

  private assignToBroker(notables: Notable[]): void {
    if (!this.brokerId) {
      console.error('No broker ID provided');
      return;
    }
    
    console.log('Assigning notables to broker:', notables, this.brokerId);
    // Implement assignment logic
  }

  private addToGroup(notables: Notable[]): void {
    if (!this.groupId) {
      console.error('No group ID provided');
      return;
    }
    
    console.log('Adding notables to group:', notables, this.groupId);
    // Implement group assignment logic
  }

  onActionExecuted(event: TableActionEvent<Notable>): void {
    console.log('Notable action executed:', event);
    // Refresh data if needed
    this.loadData();
  }

  private loadData(): void {
    this.isLoading = true;
    // Load notables data
    this.notableService.getAll({
      // Add filters for unassigned notables, etc.
    }).then(response => {
      this.notables = response.data;
      this.isLoading = false;
    }).catch(error => {
      console.error('Error loading notables:', error);
      this.isLoading = false;
    });
  }
}

// Example 4: Read-only Table (Superadmins)
@Component({
  selector: 'app-example-superadmins',
  template: `
    <app-generic-table
      [config]="superadminsConfig"
      [data]="superadmins"
      [isLoading]="isLoading"
    ></app-generic-table>
  `
})
export class ExampleSuperadminsComponent implements OnInit {
  superadminsConfig!: GenericTableConfig<Admin>;
  superadmins: Admin[] = [];
  isLoading = false;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.superadminsConfig = createTableConfig('superadmins', this.adminService);
    this.loadData();
  }

  private loadData(): void {
    this.isLoading = true;
    // Load superadmins data
    this.adminService.getAll({
      type: 'superadmin'
    }).then(response => {
      this.superadmins = response.data;
      this.isLoading = false;
    }).catch(error => {
      console.error('Error loading superadmins:', error);
      this.isLoading = false;
    });
  }
}

/**
 * Usage Instructions:
 * 
 * 1. Import the generic table component and configuration functions
 * 2. Create a configuration using createTableConfig() or createCustomConfig()
 * 3. Override action handlers with your actual implementations
 * 4. Handle events from the table component
 * 5. Load and manage your data
 * 
 * Benefits:
 * - Consistent UI across all tables
 * - Easy to maintain and update
 * - Type-safe configuration
 * - Flexible action system
 * - Built-in features like selection, pagination, sorting
 * - Custom renderers for special column types
 */
