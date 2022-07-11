import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminStatus } from 'src/app/shared/models/admin';
import { Notable, NotableStatus } from 'src/app/shared/models/notable';
import { User, UserStatus, UserTypeAll } from 'src/app/shared/models/user';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UserService } from 'src/app/shared/services/user.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-profile-notable',
  templateUrl: './overview-user-profile-notable.component.html',
  styleUrls: ['./overview-user-profile-notable.component.scss'],
})
export class OverviewUserProfileNotableComponent implements OnInit {
  error: any;
  adminStatuses = { ...AdminStatus };
  userStatuses = { ...NotableStatus };
  userTypes = UserTypeAll.map((item) => ({ label: item, value: item }));
  @Input() isLoading = false;

  user: Notable;

  constructor(
    public route: ActivatedRoute,
    private userService: UserService,
    public router: Router,
    private toast: ToastService,
    private notableService: NotableService
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      this.user = await this.notableService.getOne(params.id);
    });

    this.notableService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshUser();
      });
  }

  async refreshUser() {
    this.user = await this.notableService.getOne(this.user._id);
  }

  async changeUserStatus(id: string, status: NotableStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.notableService.updateOne(id, { status });

      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
