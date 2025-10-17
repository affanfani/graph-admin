import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MatDialog } from '@angular/material/dialog';
import { AdminStatus, AdminTypeAll, Broker } from 'src/app/shared/models/admin';
import { Notable, NotableStatus } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { AdminService } from '../../../../shared/services/admin-user.service';
import { BrokerAssignmentService } from '../../../../shared/services/broker-assignment.service';
import { ToastService } from '../../../../shared/services/toast.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-profile-broker',
  templateUrl: './overview-user-profile-broker.component.html',
  styleUrls: ['./overview-user-profile-broker.component.scss'],
})
export class OverviewUserProfileBrokerComponent implements OnInit {
  error: any;
  adminStatuses = { ...AdminStatus };
  adminTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  @Input() isLoading = false;
  @Input() dataLengthPaginator: number;
  @Input() activePagePaginator: number;
  @Input() activeLengthPaginator: number;
  @Input() pageSizeOptionsPaginator: number[];
  user: Broker;
  assignedNotables: Notable[] = [];
  isLoadingNotables = false;

  constructor(
    public route: ActivatedRoute,
    private adminUserService: AdminService,
    public router: Router,
    private toast: ToastService,
    private notableService: NotableService,
    private brokerAssignmentService: BrokerAssignmentService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      this.user = await this.adminUserService.getOne(params.id);
      await this.loadAssignedNotables();
    });
    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshUser();
      });

    this.notableService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshUser();
        await this.loadAssignedNotables();
      });
  }

  async refreshUser() {
    this.user = await this.adminUserService.getOne(this.user._id);
  }

  async loadAssignedNotables() {
    if (!this.user?._id) {
      console.log('No user ID available for loading assigned notables');
      return;
    }
    
    try {
      console.log('Loading assigned notables for broker ID:', this.user._id);
      this.isLoadingNotables = true;
      const response = await this.brokerAssignmentService.getAssignedNotables(this.user._id, { limit: 50 });
      console.log('Assigned notables response:', response);
      this.assignedNotables = response.data || [];
      console.log('Assigned notables loaded:', this.assignedNotables);
    } catch (error) {
      console.error('Error loading assigned notables:', error);
      this.toast.showError(error);
    } finally {
      this.isLoadingNotables = false;
    }
  }

  async onNotableUnassigned(event: string) {
    if (event === 'refresh') {
      // Refresh the assigned notables list
      await this.loadAssignedNotables();
    }
  }


  async changeAdminStatus(id: string, status: AdminStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.adminUserService.updateOne(id, { status });

      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
