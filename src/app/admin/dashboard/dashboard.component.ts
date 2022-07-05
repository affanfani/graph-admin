import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminType } from 'src/app/shared/models/user';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';
import { AuthService } from 'src/app/shared/services/auth.service';

@UntilDestroy()
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  user: Admin;
  adminStatuses = { ...AdminType };

  constructor(private adminUserService: AdminUserService, private authService: AuthService) {
    this.user = this.authService.user;
  }

  ngOnInit(): void {
    this.authService.user$.pipe(untilDestroyed(this)).subscribe(async () => {
      await this.updateAdminUser();
    });
  }

  async updateAdminUser() {
    this.user = await this.adminUserService.getOne(this.authService.user?._id);
  }
}
