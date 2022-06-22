import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminStatus, AdminTypeAll, Broker } from 'src/app/shared/models/user';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';
import { ToastService } from 'src/app/shared/services/toast.service';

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
        this.user = await this.adminUserService.getOne(this.user._id);
      });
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
