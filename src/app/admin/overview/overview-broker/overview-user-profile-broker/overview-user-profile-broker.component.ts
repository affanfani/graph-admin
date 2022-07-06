import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminStatus, AdminTypeAll, Broker } from '../../../../shared/models/user';
import { AdminUserService } from '../../../../shared/services/admin-user.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UserService } from '../../../../shared/services/user.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-profile-broker',
  templateUrl: './overview-user-profile-broker.component.html',
  styleUrls: ['./overview-user-profile-broker.component.scss'],
})
export class OverviewUserProfileBrokerComponent implements OnInit {
  error: any;
  adminStatuses = { ...AdminStatus };
  admineTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  @Input() isLoading = false;

  user: Broker;

  constructor(
    public route: ActivatedRoute,
    private adminUserService: AdminUserService,
    private userService: UserService,
    public router: Router,
    private toast: ToastService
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
    this.userService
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
