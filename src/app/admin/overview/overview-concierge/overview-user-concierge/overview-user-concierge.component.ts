import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminTypeAll, Admin, AdminStatus, AdminType } from 'src/app/shared/models/admin';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UserStatus } from '../../../../shared/models/user';
import { AdminUserService } from '../../../../shared/services/admin-user.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-concierge',
  templateUrl: './overview-user-concierge.component.html',
  styleUrls: ['./overview-user-concierge.component.scss'],
})
export class OverviewUserConciergeComponent {
  error: any;
  userStatuses = Object.values(UserStatus).map((item) => ({ label: item, value: item }));
  admineTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  mode: 'add' | 'edit' = 'edit';
  @Input() isLoading = false;

  @Input() user: Admin = {
    email: '',
    status: AdminStatus.ACTIVE,
    type: AdminType.CONCIERGE,
  };

  constructor(
    private route: ActivatedRoute,
    private adminUserService: AdminUserService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      if (params.id === 'add') {
        this.mode = 'add';
      } else {
        this.mode = 'edit';
        this.user = await this.adminUserService.getOne(params.id);
      }
    });
  }

  async onSubmit() {
    try {
      this.error = null;
      this.isLoading = true;

      switch (this.mode) {
        case 'edit':
          await this.adminUserService.updateOne(this.user._id, this.user);
          await this.toast.show('Concierge updated');
          break;
        case 'add':
          await this.adminUserService.addOne(this.user);
          await this.toast.show('Concierge created');
          break;
      }

      await this.router.navigate([`/admin/overview/concierge/${this.user._id}/profile`]);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
