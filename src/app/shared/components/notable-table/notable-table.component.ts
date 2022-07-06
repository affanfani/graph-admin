import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { User, UserStatus } from '../../models/user';
import { OverviewService } from '../../services/overview.service';
import { ToastService } from '../../services/toast.service';
import { UserService } from '../../services/user.service';
import { DataTableComponent } from '../data-table.component';

export enum NotableTabs {
  financials = 'Financials',
  graphs = 'Graphs',
  internal = 'Internal',
}

@UntilDestroy()
@Component({
  selector: 'app-notable-table',
  templateUrl: './notable-table.component.html',
  styleUrls: ['./notable-table.component.scss'],
})
export class NotableTableComponent extends DataTableComponent<User> implements OnInit, OnChanges {
  displayedColumns = [
    'select',
    'profilePictureUrl',
    'status',
    'lastActivity',
    'graphPrice',
    'brokerTake',
    'potentialEarnings',
    'earnings',
  ];

  displayedColumnsGraphs = [
    'select',
    'profilePictureUrl',
    'status',
    'lastActivity',
    'allRequests',
    'unfulfilled',
    'sold',
    'declined',
  ];

  displayedColumnsInternal = ['select', 'profilePictureUrl', 'status', 'lastActivity', 'notes', 'socialLinks'];

  userStatuses = { ...UserStatus };

  @Input() isLoading = false;
  @Input() data: User[];
  @Input() take: number;
  @Input() shouldShowAddButton = true;
  tabsTypeAll = Object.values(NotableTabs);
  tabs = NotableTabs;
  activeTab: NotableTabs;

  constructor(
    public route: ActivatedRoute,
    private userService: UserService,
    public router: Router,
    private toast: ToastService,
    public overviewService: OverviewService
  ) {
    super(userService);
  }

  ngOnInit() {
    this.activeTab = this.tabs.financials;
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.data = changes.data.currentValue;
  }

  changeActiveTab(tab: NotableTabs) {
    this.activeTab = tab;
  }

  isActiveTab(tab: NotableTabs) {
    return this.activeTab === tab;
  }

  getDisplayedColumns() {
    switch (this.activeTab) {
      case this.tabs.financials:
        return this.displayedColumns;
      case this.tabs.graphs:
        return this.displayedColumnsGraphs;
      case this.tabs.internal:
        return this.displayedColumnsInternal;
      default:
        return this.displayedColumns;
    }
  }

  async changeNotableStatus(id: string, status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.userService.updateOne(id, { status });
      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async changeMultipleNotableStatus(status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      for (const item of this.selection.selected) {
        await this.userService.updateOne(item, { status });
      }
      this.toast.show('Users updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
