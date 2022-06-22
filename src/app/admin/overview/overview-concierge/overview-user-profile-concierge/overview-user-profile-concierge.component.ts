import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ToastService } from '../../../../shared/services/toast.service';
import { AdminTypeAll, Concierge, AdminStatus } from '../../../../shared/models/user';
import { AdminUserService } from '../../../../shared/services/admin-user.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-profile-concierge',
  templateUrl: './overview-user-profile-concierge.component.html',
  styleUrls: ['./overview-user-profile-concierge.component.scss'],
})
export class OverviewUserProfileConciergeComponent {
  error: any;
  adminStatuses = { ...AdminStatus };
  admineTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  @Input() isLoading = false;

  user: Concierge;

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
