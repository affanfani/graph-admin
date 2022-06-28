import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminStatus, AdminType, AdminTypeAll, Concierge } from '../../models/user';
import { AdminUserService } from '../../services/admin-user.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { UserService } from '../../services/user.service';
import { ViewAsService } from '../../services/view-as.service';

@UntilDestroy()
@Component({
  selector: 'app-more-actions',
  templateUrl: './more-actions.component.html',
  styleUrls: ['./more-actions.component.scss'],
})
export class MoreActionsComponent implements OnInit {
  error: any;
  adminStatuses = { ...AdminStatus };
  adminTypesEnum = { ...AdminType };
  admineTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  @Input() isLoading = false;
  @Input() viewAsUserId: string;

  showBanner = true;

  viewAsUser: Admin;
  loggedInUser: Admin;
  userFullName: string;

  constructor(
    public route: ActivatedRoute,
    private adminUserService: AdminUserService,
    private userService: UserService,
    public router: Router,
    private toast: ToastService,
    private authService: AuthService,
    private viewAsService: ViewAsService
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      this.viewAsUser = await this.adminUserService.getOne(params.id);
      this.buildUserFullName();
    });

    this.loggedInUser = this.authService.user;

    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshUser();
      });
  }

  buildUserFullName() {
    this.userFullName = this.viewAsUser.firstName.concat(' ').concat(this.viewAsUser.lastName);
  }

  async refreshUser() {
    this.viewAsUser = await this.adminUserService.getOne(this.viewAsUser._id);
    this.buildUserFullName();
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

  getSessionStorageItem(key: string) {
    sessionStorage.getItem(key);
  }

  removeSessionStorageItem(key: string) {
    sessionStorage.removeItem(key);
  }

  viewAs() {
    // get return route
    const returnUrl = this.router.routerState.snapshot.url;

    // log in as view user
    this.authService.loginViewAsUser(this.viewAsUser.email, returnUrl);

    // set user on view as service
    this.viewAsService.setViewAsUser(this.viewAsUser);

    // show user name on banner
    this.viewAsService.updateUserFullName(this.userFullName);

    // show banner
    this.viewAsService.updateVisibilityBanner(true);

    // redirect to dashboard
    this.router.navigate(['/']);
  }
}
