import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectionModel } from '@angular/cdk/collections';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminUserService } from '../../services/admin-user.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ViewAsService } from '../../services/view-as.service';
import { OverviewService } from '../../services/overview.service';
import { AdminStatus, AdminType, AdminTypeAll, Admin } from '../../models/admin';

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

  @Input() selection?: SelectionModel<string>;
  @Input() selectedId?: string;
  @Input() isOnTableView = false;

  showBanner = true;

  viewAsUser: Admin;
  loggedInUser: Admin;
  userFullName: string;

  constructor(
    public route: ActivatedRoute,
    private adminUserService: AdminUserService,
    public router: Router,
    private toast: ToastService,
    private authService: AuthService,
    private viewAsService: ViewAsService,
    public overviewService: OverviewService
  ) {}

  async ngOnInit() {
    this.loggedInUser = this.authService.user;

    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshUser();
      });

    if (!this.isOnTableView) {
      this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
        this.viewAsUser = await this.adminUserService.getOne(params.id);
        this.buildUserFullName();
      });
    }
  }

  buildUserFullName() {
    this.userFullName = this.viewAsUser.firstName.concat(' ').concat(this.viewAsUser.lastName);
  }

  async refreshUser() {
    if (this.isOnTableView) {
      return;
    }
    this.viewAsUser = await this.adminUserService.getOne(this.viewAsUser._id);
    this.buildUserFullName();
  }

  async resendInvite(id: string) {
    // TODO: only show resend invite button to admin with status = invited
    const admin = await this.adminUserService.getOne(id);
    try {
      await this.adminUserService.resendInvite(admin.email);
      this.toast.showSuccess('Invitation resent');
    } catch (error) {
      this.toast.showError(error);
    }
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

  async changeManyAdminStatus(status: AdminStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.adminUserService.updateManyStatus(this.selection.selected, status);
      this.toast.show('Users updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async viewAs() {
    // get return route
    const returnUrl = this.router.routerState.snapshot.url;

    if (this.isOnTableView) {
      this.viewAsUser = await this.adminUserService.getOne(this.selectedId);
      this.buildUserFullName();
    }
    // log in as view user
    await this.authService.loginViewAsUser(this.viewAsUser.email, returnUrl);

    // show user name on banner
    this.viewAsService.updateUserFullName(this.userFullName);

    // show banner
    this.viewAsService.updateVisibilityBanner(true);

    // redirect to dashboard
    await this.router.navigate(['/']);
  }
}
