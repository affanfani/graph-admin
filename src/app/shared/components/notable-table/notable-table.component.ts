import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router } from '@angular/router';
import { AddOrEditNotableComponent } from 'src/app/admin/overview/overview-notable/add-or-edit-notable/add-or-edit-notable.component';
import { AddOrEditNotableProfileDialog } from 'src/app/admin/overview/overview-notable/overview-user-profile-notable/notable-details/notable-details.component';
import { AdminType } from '../../models/admin';
import { Notable, NotableStatus } from '../../models/notable';
import { AuthService } from '../../services/auth.service';
import { NotableService } from '../../services/notable.service';
import { TabService } from '../../services/tab.service';
import { ToastService } from '../../services/toast.service';
import { Constants } from '../../utils/constants';
import { DataTableComponent } from '../data-table.component';
import { ConfirmationService } from '../../services/confirmation.service';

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
    'stripe',
    'lastActivity',
    'graphPrice',
    'brokerTake',
    // 'earnings',
    // 'potentialEarnings',
  ];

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

  // Frontend filtering
  private trendingFilter: string | null = null;
  private originalData: Notable[] = [];
  private originalDataTable: Notable[] = [];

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
    private confirmService: ConfirmationService
  ) {
    super(notableService, Constants.overviewTabs.notables);
  }

  ngOnInit() {
    this.activeTab = this.tabs.financials;
    
    // Initialize original data if available
    setTimeout(() => {
      if (this.data?.length && !this.originalData.length) {
        this.originalData = [...this.data];
      }
      if (this.dataTable?.length && !this.originalDataTable.length) {
        this.originalDataTable = [...this.dataTable];
      }
    }, 100);
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.data = changes.data?.currentValue;
    this.dataLength = this.data?.length ?? 0;
    if (!this.data && this.dataTable) {
      this.data = this.dataTable;
    }
    
    // Store original data for filtering when data changes
    if (this.data?.length) {
      this.originalData = [...this.data];
    }
    if (this.dataTable?.length) {
      this.originalDataTable = [...this.dataTable];
    }
    
    // Re-apply filter if there's an active filter
    if (this.trendingFilter) {
      this.applyTrendingFilter();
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

  onTrendingFilterChanged(filterValue: string | null) {
    this.trendingFilter = filterValue;
    this.applyTrendingFilter();
  }

  private applyTrendingFilter() {
    // Determine which data source to use and store original
    const dataSource = this.dataTable || this.data;
    if (!this.originalData.length && dataSource?.length) {
      this.originalData = [...dataSource];
    }
    if (!this.originalDataTable.length && this.dataTable?.length) {
      this.originalDataTable = [...this.dataTable];
    }

    let filteredData: Notable[] = [];

    if (!this.trendingFilter) {
      // Show all data
      filteredData = [...this.originalData];
    } else if (this.trendingFilter === 'true') {
      // Show only trending notables
      filteredData = this.originalData.filter(notable => notable.isTrending === true);
    }

    // Update both data sources
    this.data = filteredData;
    this.dataTable = filteredData;

    // Update data length for pagination
    this.dataLength = filteredData.length;
  }
}
