import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminStatus, AdminTypeAll, Broker } from 'src/app/shared/models/admin';
import { NotableService } from 'src/app/shared/services/notable.service';
import { AdminUserService } from '../../../../shared/services/admin-user.service';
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

  constructor(
    public route: ActivatedRoute,
    private adminUserService: AdminUserService,
    public router: Router,
    private toast: ToastService,
    private notableService: NotableService
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      this.user = await this.adminUserService.getOne(params.id);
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
      });
  }

  async refreshUser() {
    this.user = await this.adminUserService.getOne(this.user._id);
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
