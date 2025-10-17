import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminStatus, AdminType } from '../../../shared/models/admin';
import { AdminService } from '../../../shared/services/admin-user.service';
import { TabService } from '../../../shared/services/tab.service';
import { PagedResponse } from '../../../shared/models/paged-response';
import { TableQueryParams } from '../../../shared/models/table-query-params';
import { Constants } from '../../../shared/utils/constants';
import { 
  GenericTableConfig, 
  createTableConfig,
  TableActionEvent,
  TableSelectionEvent,
  TableSortEvent,
  TableFilterEvent
} from '../../../shared/components/generic-table';

@UntilDestroy()
@Component({
  selector: 'app-overview-superadmins',
  templateUrl: './overview-superadmins.component.html',
  styleUrls: ['./overview-superadmins.component.scss'],
})
export class OverviewSuperadminsComponent implements OnInit {
  adminStatuses = { ...AdminStatus };
  error: any;
  
  // Generic table configuration
  tableConfig!: GenericTableConfig<Admin>;
  
  // Data properties
  data: Admin[] = [];
  isLoading = false;
  totalCount = 0;
  pageSize = 25;
  pageIndex = 0;
  searchValue = '';
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(private adminUserService: AdminService, public tabService: TabService) {}

  async ngOnInit() {
    // Initialize the generic table configuration
    this.tableConfig = createTableConfig('superadmins', this.adminUserService);
    console.log('Table config:', this.tableConfig);
    
    // Load initial data
    await this.loadData();

    // Subscribe to data changes
    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.loadData();
      });
  }

  private async loadData(): Promise<void> {
    this.isLoading = true;
    this.error = null;

    try {
      // Use the getSuperadmins method that was originally there
      const response = await this.adminUserService.getSuperadmins();
      console.log('Raw API response:', response);
      
      // Handle the response structure - it might be different from PagedResponse
      let superadmins: Admin[] = [];
      let total = 0;
      
      if (response && Array.isArray(response)) {
        // If response is directly an array
        superadmins = response;
        total = response.length;
      } else if (response && response.data && Array.isArray(response.data)) {
        // If response has a data property
        superadmins = response.data;
        total = response.total || response.data.length;
      } else if (response && response.superadmins && Array.isArray(response.superadmins)) {
        // If response has a superadmins property
        superadmins = response.superadmins;
        total = response.total || response.superadmins.length;
      }

      // Apply local filtering and pagination since we're getting all data at once
      let filteredData = superadmins;
      
      // Apply search filter if present
      if (this.searchValue) {
        const searchLower = this.searchValue.toLowerCase();
        filteredData = filteredData.filter(admin => 
          admin.firstName?.toLowerCase().includes(searchLower) ||
          admin.lastName?.toLowerCase().includes(searchLower) ||
          admin.email?.toLowerCase().includes(searchLower) ||
          admin.status?.toLowerCase().includes(searchLower)
        );
      }

      // Apply local sorting
      if (this.sortColumn) {
        filteredData = [...filteredData].sort((a, b) => {
          const aVal = this.getNestedValue(a, this.sortColumn);
          const bVal = this.getNestedValue(b, this.sortColumn);
          
          if (aVal < bVal) return this.sortDirection === 'asc' ? -1 : 1;
          if (aVal > bVal) return this.sortDirection === 'asc' ? 1 : -1;
          return 0;
        });
      }

      // Apply local pagination
      const startIndex = this.pageIndex * this.pageSize;
      const endIndex = startIndex + this.pageSize;
      this.data = filteredData.slice(startIndex, endIndex);
      this.totalCount = filteredData.length;
      
      console.log('Processed data:', this.data);
      console.log('Total count:', this.totalCount);
    } catch (error) {
      this.error = error;
      console.error('Error loading superadmins:', error);
    } finally {
      this.isLoading = false;
    }
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  // Event handlers for the generic table
  onActionExecuted(event: TableActionEvent<Admin>): void {
    console.log('Action executed:', event);
    
    // Handle different action types
    switch (event.action) {
      case 'Add':
        // Handle add action if needed in the future
        console.log('Add action triggered');
        break;
      case 'Toggle Trending':
        // Handle trending toggle if needed in the future
        console.log('Toggle trending action triggered for:', event.items[0]);
        break;
      case 'Toggle':
        // Handle boolean toggle if needed in the future
        console.log('Toggle action triggered for:', event.items[0]);
        break;
      default:
        console.log('Unknown action:', event.action);
    }
  }

  onSelectionChanged(event: TableSelectionEvent<Admin>): void {
    console.log('Selection changed:', event);
    // No selection for superadmins table, but we can handle future selection here
  }

  onSortChanged(event: TableSortEvent): void {
    console.log('Sort changed:', event);
    this.sortColumn = event.column;
    this.sortDirection = event.direction;
    this.loadData();
  }

  onFilterChanged(event: TableFilterEvent): void {
    console.log('Filter changed:', event);
    this.loadData();
  }

  onPageChanged(event: {pageIndex: number, pageSize: number}): void {
    console.log('Page changed:', event);
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  onSearchChanged(searchTerm: string): void {
    console.log('Search changed:', searchTerm);
    this.searchValue = searchTerm;
    this.pageIndex = 0; // Reset to first page when searching
    this.loadData();
  }

  onRefreshRequested(): void {
    console.log('Refresh requested');
    this.loadData();
  }
}