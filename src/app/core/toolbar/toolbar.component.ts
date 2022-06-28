import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import {
  DialogCloseResult,
  DialogData,
  ProfileDialogComponent,
} from '../../shared/components/profile-dialog/profile-dialog.component';
import { AuthService } from '../../shared/services/auth.service';
import { RouterUtils } from '../../shared/utils/router.utils';
import { Admin } from '../../shared/models/user';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { UploadService } from 'src/app/shared/services/upload.service';
import { ViewAsService } from 'src/app/shared/services/view-as.service';

@UntilDestroy()
@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
})
export class ToolbarComponent implements OnInit {
  @Output() menuToggle: EventEmitter<void> = new EventEmitter<void>();
  @ViewChild(ProfileDialogComponent) profileDialogChild: ProfileDialogComponent;

  isMobile: boolean;
  pageName = 'Dashboard';
  user: Admin;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    public dialog: MatDialog,
    private authService: AuthService,
    protected adminUserService: AdminUserService,
    private uploadService: UploadService,
    private viewAsService: ViewAsService
  ) {}

  ngOnInit() {
    this.updateAdminUser();

    this.router.events.subscribe(() => {
      this.updatePageNameInHeader();
    });

    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.updateAdminUser();
      });
    this.viewAsService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        this.user = await this.adminUserService.getOne(this.viewAsService.viewAsUser._id);
      });
    this.updatePageNameInHeader();
  }

  ngAfterViewInit(): void {
    this.breakpointObserver.observe(['(max-width: 1023px)']).subscribe((state: BreakpointState) => {
      setTimeout(() => {
        this.isMobile = state.matches;
      });
    });
  }

  async updateAdminUser() {
    this.user = await this.adminUserService.getOne(this.authService.user._id);
  }

  updatePageNameInHeader() {
    this.pageName = RouterUtils.getLastSegmentNameOfUrl(this.router);
  }

  shouldDisplayPageName() {
    return 'overview dashboard'.includes(this.pageName.toLowerCase());
  }

  openProfileDialog() {
    let dialogRef = this.dialog.open(ProfileDialogComponent, {
      width: '560px',
      height: '588px',
      data: {
        profilePictureUrl: this.user.profilePictureUrl,
        firstName: this.user.firstName,
        lastName: this.user.lastName,
        type: this.user.type,
        email: this.user.email,
        password: this.user.password,
      },
    });

    dialogRef.afterClosed().subscribe((result: DialogCloseResult) => {
      if (!result) return;
      if (!result.hasUploadedFile) return;
      // when user changes photo we need to update the user
      this.updateAdminUser();
    });
  }
}
