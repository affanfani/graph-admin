import { Component, Input, OnChanges, OnInit, SimpleChanges, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router } from '@angular/router';
import { AddOrEditNotableComponent } from 'src/app/admin/overview/overview-notable/add-or-edit-notable/add-or-edit-notable.component';
import { AddOrEditNotableProfileDialog } from 'src/app/admin/overview/overview-notable/overview-user-profile-notable/notable-details/notable-details.component';
import { AdminType } from '../../models/admin';
import { Notable, NotableStatus } from '../../models/notable';
import { AuthService } from '../../services/auth.service';
import { NotableService } from '../../services/notable.service';
import { BrokerAssignmentService } from '../../services/broker-assignment.service';
import { GroupAssignmentService } from '../../services/group-assignment.service';
import { AdminService } from '../../services/admin-user.service';
import { TabService } from '../../services/tab.service';
import { ToastService } from '../../services/toast.service';
import { Constants } from '../../utils/constants';
import { DataTableComponent } from '../data-table.component';
import { ConfirmationService } from '../../services/confirmation.service';

// New configuration interfaces for enhanced table functionality
export interface ColumnConfig {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  visibleInContexts?: ('notables' | 'brokers' | 'franchise-groups' | 'concierge')[];
  width?: string;
}

export interface NotableTableConfig {
  context?: 'notables' | 'brokers' | 'franchise-groups' | 'concierge';
  columns?: string[]; // Override displayed columns
  actions?: {
    showAddButton?: boolean;
    showBulkActions?: boolean;
    customActions?: string[];
  };
  permissions?: {
    canEdit?: boolean;
    canDelete?: boolean;
    canAssign?: boolean;
  };
}

export enum NotableTabs {
  financials = 'Financials',
  // requests = 'Requests',
  // internal = 'Internal',
}
@Component({
  selector: 'app-notable-table',
  templateUrl: './notable-table.component.html',
  styleUrls: ['./notable-table.component.scss'],
})
export class NotableTableComponent extends DataTableComponent<Notable> implements OnInit, OnChanges {
  displayedColumns = [
    'select',
    'trending',
    'firstName',
    'email',
    'phone',
    'status',
    'pendingOrders',
    'onboardingStatus',
    'stripe',
    'lastActivity',
    'graphPrice',
    'brokerTake',
    'managedBy',
    // 'earnings',
    // 'potentialEarnings',
  ];

  getDisplayedColumnsForContext(): string[] {
    // NEW: If tableConfig is provided, use it for column configuration
    if (this.tableConfig?.columns) {
      return this.tableConfig.columns;
    }

    // EXISTING: Fall back to current boolean flag logic (backward compatible)
    if (this.showBrokerActions) {
      // Remove managedBy and pendingOrders columns when in broker actions mode (broker profile)
      return this.displayedColumns.filter(col => col !== 'managedBy' && col !== 'pendingOrders');
    }
    if (this.showGroupActions) {
      // Remove managedBy and pendingOrders columns when in group actions mode (group profile)
      return this.displayedColumns.filter(col => col !== 'managedBy' && col !== 'pendingOrders');
    }
    return this.displayedColumns;
  }

  // NEW: Enhanced action configuration method (backward compatible)
  getActionConfig() {
    // NEW: If tableConfig is provided, use it for action configuration
    if (this.tableConfig?.actions) {
      return {
        showAddButton: this.tableConfig.actions.showAddButton ?? this.shouldShowAddButton,
        showBulkActions: this.tableConfig.actions.showBulkActions ?? (!this.showBrokerActions && !this.showGroupActions),
        customActions: this.tableConfig.actions.customActions ?? []
      };
    }

    // EXISTING: Fall back to current boolean flag logic (backward compatible)
    return {
      showAddButton: this.shouldShowAddButton,
      showBulkActions: !this.showBrokerActions && !this.showGroupActions,
      customActions: this.showBrokerActions ? ['assign'] : 
                    this.showGroupActions ? ['addToGroup'] : []
    };
  }

  // NEW: Helper method to check if a specific action should be shown
  shouldShowAction(actionType: string): boolean {
    const config = this.getActionConfig();
    
    switch (actionType) {
      case 'addButton':
        return config.showAddButton;
      case 'bulkActions':
        return config.showBulkActions;
      case 'assign':
        return config.customActions.includes('assign');
      case 'addToGroup':
        return config.customActions.includes('addToGroup');
      default:
        return false;
    }
  }

  // NEW: Static helper methods to create common configurations
  static createNotablesConfig(): NotableTableConfig {
    return {
      context: 'notables',
      columns: ['select', 'trending', 'firstName', 'email', 'phone', 'status', 'onboardingStatus', 'stripe', 'lastActivity', 'graphPrice', 'brokerTake', 'managedBy'],
      actions: {
        showAddButton: true,
        showBulkActions: true
      }
    };
  }

  static createBrokerConfig(): NotableTableConfig {
    return {
      context: 'brokers',
      columns: ['select', 'trending', 'firstName', 'email', 'phone', 'status', 'onboardingStatus', 'stripe', 'lastActivity', 'graphPrice', 'brokerTake'],
      actions: {
        showAddButton: false,
        showBulkActions: false,
        customActions: ['assign']
      }
    };
  }

  static createGroupConfig(): NotableTableConfig {
    return {
      context: 'franchise-groups',
      columns: ['select', 'trending', 'firstName', 'email', 'phone', 'status', 'onboardingStatus', 'stripe', 'lastActivity', 'graphPrice', 'brokerTake'],
      actions: {
        showAddButton: false,
        showBulkActions: false,
        customActions: ['addToGroup']
      }
    };
  }

  static createConciergeConfig(): NotableTableConfig {
    return {
      context: 'concierge',
      columns: ['select', 'trending', 'firstName', 'email', 'phone', 'status', 'onboardingStatus', 'stripe', 'lastActivity', 'graphPrice', 'brokerTake'],
      actions: {
        showAddButton: false,
        showBulkActions: false
      }
    };
  }

  // displayedColumnsGraphs = [
  //   'select',
  //   'firstName',
  //   'status',
  //   'lastActivity',
  //   'allRequests',
  //   'unfulfilled',
  //   'sold',
  //   'declined',
  // ];

  // displayedColumnsInternal = ['select', 'firstName', 'status', 'lastActivity', 'notes', 'socialLinks'];

  userStatuses = NotableStatus;
  Constants = Constants;

  @Input() isLoading = false;
  @Input() data: Notable[];
  @Input() dataTable: Notable[];
  @Input() dataLengthPaginator: number;
  @Input() activePagePaginator: number;
  @Input() activeLengthPaginator: number;
  @Input() pageSizeOptionsPaginator: number[];
  @Input() showDefaultPaginator = true;
  @Input() take: number;
  @Input() shouldShowAddButton = true;
  @Input() showBrokerActions = false;
  @Input() brokerId: string;
  @Input() showGroupActions = false;
  @Input() groupId: string;
  
  // NEW: Optional configuration input (backward compatible)
  @Input() tableConfig?: NotableTableConfig;
  
  @Output() dataLengthChanged = new EventEmitter<number>();
  @Output() notableUnassigned = new EventEmitter<string>();
  
  brokerCache: { [key: string]: { firstName: string; lastName: string } } = {};
  brokerNames: { [key: string]: string } = {};

  tabsTypeAll = Object.values(NotableTabs);
  tabs = NotableTabs;
  activeTab: NotableTabs;

  constructor(
    public route: ActivatedRoute,
    private notableService: NotableService,
    public router: Router,
    private toast: ToastService,
    public tabService: TabService,
    public dialog: MatDialog,
    public auth: AuthService,
    private confirmService: ConfirmationService,
    private cdr: ChangeDetectorRef,
    private brokerAssignmentService: BrokerAssignmentService,
    private groupAssignmentService: GroupAssignmentService,
    private adminService: AdminService
  ) {
    super(notableService, Constants.overviewTabs.notables);
  }

  ngOnInit() {
    super.ngOnInit();
    this.activeTab = this.tabs.financials;
    
    // Ensure broker names and stats are loaded if data is available
    if (this.data && this.data.length > 0) {
      this.loadBrokerNames();
      this.loadPendingOrdersStats();
    } else {
      // If no data yet, check again after a short delay
      setTimeout(() => {
        if (this.data && this.data.length > 0) {
          this.loadBrokerNames();
          this.loadPendingOrdersStats();
        }
      }, 500);
    }
  }

  async loadBrokerNames() {
    // Skip loading broker names when in broker actions mode (broker profile)
    if (this.showBrokerActions) {
      return;
    }

    if (!this.data) {
      return;
    }
    
    const uniqueBrokerIds = [...new Set(this.data
      .filter(notable => notable.brokerId)
      .map(notable => notable.brokerId)
    )];

    // Load all broker names in parallel
    const brokerNamePromises = uniqueBrokerIds
      .filter(brokerId => !this.brokerNames[brokerId])
      .map(async (brokerId) => {
        const brokerName = await this.getBrokerName(brokerId);
        this.brokerNames[brokerId] = brokerName;
        return { brokerId, brokerName };
      });

    if (brokerNamePromises.length > 0) {
      await Promise.all(brokerNamePromises);
      // Trigger change detection after all broker names are loaded
      this.cdr.detectChanges();
    }
  }

  async getBrokerName(brokerId: string): Promise<string> {
    if (!brokerId) return 'Unassigned';
    
    if (this.brokerCache[brokerId]) {
      return `${this.brokerCache[brokerId].firstName} ${this.brokerCache[brokerId].lastName}`;
    }
    
    try {
      const broker = await this.adminService.getOne(brokerId);
      
      if (!broker || !broker.firstName || !broker.lastName) {
        return 'Unknown Broker';
      }
      
      this.brokerCache[brokerId] = {
        firstName: broker.firstName,
        lastName: broker.lastName
      };
      return `${broker.firstName} ${broker.lastName}`;
    } catch (error: any) {
      console.error('Error fetching broker info for ID:', brokerId, error);
      return 'Unknown Broker';
    }
  }

  async loadPendingOrdersStats() {
    // Only load stats in the main notables overview (not in broker/group contexts)
    if (this.showBrokerActions || this.showGroupActions) {
      return;
    }

    if (!this.data) {
      return;
    }

    // Get all notable IDs that don't have stats merged into the data yet
    const notableIdsToLoad = this.data
      .filter(notable => notable._id && (!notable.stats || notable.stats.activeRequests === undefined))
      .map(notable => notable._id);

    if (notableIdsToLoad.length === 0) {
      return;
    }

    // Load all stats in parallel
    const statsPromises = notableIdsToLoad.map(async (notableId) => {
      try {
        const notable = await this.notableService.getOne(notableId);
        const pendingCount = notable?.stats?.activeRequests ?? 0;
        
        // Merge stats into the data object so matSort can sort by it
        const dataNotable = this.data.find(n => n._id === notableId);
        if (dataNotable) {
          if (!dataNotable.stats) {
            dataNotable.stats = {
              activeRequests: 0,
              fulfilledRequests: 0,
              declinedRequests: 0,
              expiredRequests: 0
            };
          }
          dataNotable.stats.activeRequests = pendingCount;
        }
        
        // Also update dataTable if it exists
        if (this.dataTable) {
          const tableNotable = this.dataTable.find(n => n._id === notableId);
          if (tableNotable) {
            if (!tableNotable.stats) {
              tableNotable.stats = {
                activeRequests: 0,
                fulfilledRequests: 0,
                declinedRequests: 0,
                expiredRequests: 0
              };
            }
            tableNotable.stats.activeRequests = pendingCount;
          }
        }
        
        return { notableId, pendingCount };
      } catch (error: any) {
        console.error('Error fetching pending orders stats for notable:', notableId, error);
        // Set to 0 on error
        const dataNotable = this.data.find(n => n._id === notableId);
        if (dataNotable) {
          if (!dataNotable.stats) {
            dataNotable.stats = {
              activeRequests: 0,
              fulfilledRequests: 0,
              declinedRequests: 0,
              expiredRequests: 0
            };
          }
          dataNotable.stats.activeRequests = 0;
        }
        return { notableId, pendingCount: 0 };
      }
    });

    if (statsPromises.length > 0) {
      await Promise.all(statsPromises);
      // Trigger change detection after all stats are loaded
      this.cdr.detectChanges();
    }
  }

  getPendingOrdersCount(notableId: string): number | null {
    if (!notableId) {
      return null;
    }
    
    // Check in data first
    const notable = this.data?.find(n => n._id === notableId) || this.dataTable?.find(n => n._id === notableId);
    if (notable?.stats?.activeRequests !== undefined) {
      return notable.stats.activeRequests;
    }
    
    return null; // Stats not loaded yet
  }

  onTrendingFilterChanged(filterValue: string | null) {
    // Directly call the API with isTrending parameter
    const params = {
      ...this.route.snapshot.queryParams,
      isTrending: filterValue || undefined
    };
    
    // Remove undefined values
    Object.keys(params).forEach(key => {
      if (params[key] === undefined) {
        delete params[key];
      }
    });
    
    // Call the service directly
    this.isLoading = true;
    this.notableService.getAll(params).then(response => {
      this.data = response.data;
      this.dataTable = response.data; // Update dataTable as well
      this.dataLength = response.total;
      
      // Emit the new data length to parent component
      this.dataLengthChanged.emit(response.total);
      
      // Reset pagination state for filtered results
      this.activePage = 0;
      this.activePagePaginator = 0;
      this.activeLength = 25; // Reset to default page size
      this.activeLengthPaginator = 25; // Reset to default page size
      
      // Update paginator if it exists
      if (this.paginator) {
        this.paginator.firstPage();
      }
      
      // Load stats for the new data
      this.loadPendingOrdersStats();
      
      // Force change detection to update pagination
      this.cdr.detectChanges();
      
      this.isLoading = false;
    }).catch(error => {
      this.error = error;
      this.isLoading = false;
    });
  }

  async reloadData() {
    await super.reloadData();
    // Load stats after data is reloaded (will merge into data objects)
    if (this.data && this.data.length > 0) {
      this.loadPendingOrdersStats();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.data = changes.data?.currentValue;
    this.dataLength = this.data?.length ?? 0;
    if (!this.data && this.dataTable) {
      this.data = this.dataTable;
    }
    
    // Load broker names and stats when data changes
    if (changes['data'] && this.data) {
      // Clear existing broker names to ensure fresh data
      this.brokerNames = {};
      this.loadBrokerNames();
      // Reload pending orders stats (will merge into data objects)
      this.loadPendingOrdersStats();
    }
  }

  get isSuperadmin() {
    return this.auth.user.type === AdminType.SUPERADMIN;
  }

  changeActiveTab(tab: NotableTabs) {
    this.activeTab = tab;
  }

  isActiveTab(tab: NotableTabs) {
    return this.activeTab === tab;
  }

  getDisplayedColumns() {
    let columns: string[];
    
    switch (this.activeTab) {
      case this.tabs.financials:
        columns = this.displayedColumns;
        break;
      // case this.tabs.requests:
      //   columns = this.displayedColumnsGraphs;
      //   break;
      // case this.tabs.internal:
      //   columns = this.displayedColumnsInternal;
      //   break;
      default:
        columns = this.displayedColumns;
    }
    
    // Filter out trending column for non-super admins
    if (!this.isSuperadmin) {
      columns = columns.filter(col => col !== 'trending');
    }
    
    return columns;
  }

  bulkUpdate(updates: Partial<Notable>) {
    const selectedLength = this.selection.selected.length;
    const notableNoun = `${selectedLength === 1 ? 'this notable' : 'these notables'}`;

    let message = '';
    if (updates.isHidden != null) {
      message = `Are you sure you want to ${updates.isHidden ? 'hide' : 'show'} ${notableNoun} ${
        updates.isHidden ? 'from' : 'on'
      } the supporter app homepage?`;
    } else if (updates.status != null) {
      message = `Are you sure you want to ${
        updates.status === NotableStatus.active ? 'activate' : 'deactivate'
      } ${notableNoun}?`;
    } else {
      message = `Are you sure you want to update ${notableNoun}?`;
    }

    this.confirmService.confirm({
      title: 'Attention',
      message,
      onSuccess: async () => {
        try {
          this.error = null;
          this.isLoading = true;
          await this.notableService.updateMany(this.selection.selected, updates);
          this.clearSelection();
          this.toast.show(`Notable${this.selection.selected.length > 1 ? 's' : ''} updated`);
        } catch (error) {
          this.error = error;
        } finally {
          this.isLoading = false;
        }
      },
    });
  }

  addOrEditNotableProfile(mode: 'add' | 'edit', selectedItem?: Notable) {
    document.body.classList.add('hide-scrollbar');
    const data: AddOrEditNotableProfileDialog = {
      mode,
      ...(mode === 'edit' && selectedItem && { notable: selectedItem }),
    };
    this.dialog
      .open(AddOrEditNotableComponent, {
        width: '100vw',
        height: '100vh',
        maxWidth: '100vw',
        data,
      })
      .afterClosed()
      .subscribe((result) => {
        if (!result) return;
        // if result is true, changes have been made
        this.clearSelection();
      });
  }

  async toggleTrending(notable: Notable, event: MatSlideToggleChange) {
    const newTrendingStatus = event.checked;
    console.log('Toggling trending status for notable:', notable._id, 'New status:', newTrendingStatus);
    
    try {
      this.isLoading = true;
      await this.notableService.updateTrendingStatus(notable._id, newTrendingStatus);
      notable.isTrending = newTrendingStatus;
      this.toast.show(`Trending status ${newTrendingStatus ? 'enabled' : 'disabled'} successfully`);
    } catch (error) {
      console.error('Error updating trending status:', error);
      this.error = error;
      this.toast.showError(error);
      // Revert the toggle state on error
      notable.isTrending = !newTrendingStatus;
    } finally {
      this.isLoading = false;
    }
  }

  assignSelectedNotables() {
    if (this.showBrokerActions) {
      this.assignSelectedNotablesToBroker();
    } else if (this.showGroupActions) {
      this.assignSelectedNotablesToGroup();
    }
  }

  assignSelectedNotablesToBroker() {
    if (!this.brokerId || this.selection.selected.length === 0) {
      this.toast.show('Please select notables to assign');
      return;
    }

    this.confirmService.confirm({
      title: 'Assign Notables',
      message: `Are you sure you want to assign ${this.selection.selected.length} notable(s) to this broker?`,
      onSuccess: async () => {
        try {
          this.isLoading = true;
          const selectedIds = this.selection.selected;
          await this.brokerAssignmentService.bulkAssignNotablesToBroker(selectedIds, this.brokerId);
          this.toast.show(`${selectedIds.length} notables assigned successfully`);
          this.selection.clear();
          this.notableUnassigned.emit('refresh');
        } catch (error) {
          console.error('Error assigning notables:', error);
          this.toast.showError(error);
        } finally {
          this.isLoading = false;
        }
      }
    });
  }

  assignSelectedNotablesToGroup() {
    if (!this.groupId || this.selection.selected.length === 0) {
      this.toast.show('Please select notables to assign');
      return;
    }

    this.confirmService.confirm({
      title: 'Assign Notables',
      message: `Are you sure you want to assign ${this.selection.selected.length} notable(s) to this group?`,
      onSuccess: async () => {
        try {
          this.isLoading = true;
          const selectedIds = this.selection.selected;
          console.log('Assigning notables to group:', selectedIds, this.groupId);
          await this.groupAssignmentService.bulkAssignNotablesToGroup(selectedIds, this.groupId);
          this.toast.show(`${selectedIds.length} notables assigned successfully`);
          this.selection.clear();
          
          // Add a small delay to ensure backend processing is complete
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Reload the notable table data to remove assigned notables
          console.log('Reloading notable table data...');
          this.reloadData();
          console.log('Emitting refresh event...');
          this.notableUnassigned.emit('refresh');
        } catch (error) {
          console.error('Error assigning notables:', error);
          this.toast.showError(error);
        } finally {
          this.isLoading = false;
        }
      }
    });
  }
}
