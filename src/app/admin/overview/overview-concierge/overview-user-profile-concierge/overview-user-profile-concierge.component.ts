import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminStatus, AdminTypeAll, Concierge } from 'src/app/shared/models/admin';
import { NotableService } from 'src/app/shared/services/notable.service';
import { UserService } from 'src/app/shared/services/user.service';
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
}
