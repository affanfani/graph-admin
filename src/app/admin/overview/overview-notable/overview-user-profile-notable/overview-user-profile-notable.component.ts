import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminStatus } from 'src/app/shared/models/admin';
import { User, UserStatus, UserTypeAll } from 'src/app/shared/models/user';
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
  userStatuses = { ...UserStatus };
  userTypes = UserTypeAll.map((item) => ({ label: item, value: item }));
  @Input() isLoading = false;

  user: User;

  constructor(
    public route: ActivatedRoute,
    private userService: UserService,
    public router: Router,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      this.user = await this.userService.getOne(params.id);
    });

    this.userService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshUser();
      });
  }

  async refreshUser() {
    this.user = await this.userService.getOne(this.user._id);
  }

  async changeUserStatus(id: string, status: UserStatus) {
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
}
