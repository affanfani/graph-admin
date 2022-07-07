import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import {
  DialogCloseResult,
  ProfileDialogComponent,
} from '../../shared/components/profile-dialog/profile-dialog.component';
import { AuthService } from '../../shared/services/auth.service';
import { RouterUtils } from '../../shared/utils/router.utils';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';
import { Admin } from 'src/app/shared/models/admin';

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
  allAvailablePages = 'overview dashboard';
  user: Admin;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    public dialog: MatDialog,
    private authService: AuthService,
    protected adminUserService: AdminUserService
  ) {}

  ngOnInit() {
    this.user = this.authService.user;
    this.updatePageNameInHeader();
    this.router.events.subscribe(() => {
      this.updatePageNameInHeader();
    });
  }

  ngAfterViewInit(): void {
    this.breakpointObserver.observe(['(max-width: 1023px)']).subscribe((state: BreakpointState) => {
      setTimeout(() => {
        this.isMobile = state.matches;
      });
    });
  }

  updatePageNameInHeader() {
    this.pageName = RouterUtils.getLastSegmentNameOfUrl(this.router);
  }

  shouldDisplayPageName() {
    return this.allAvailablePages.includes(this.pageName.toLowerCase());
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

    dialogRef.afterClosed().subscribe(async (result: DialogCloseResult) => {
      if (!result) return;
      if (!result.hasUploadedFile) return;

      // when user changes photo we need to update the user
      await this.authService.updateAdmin(await this.adminUserService.getMe());
      this.user = this.authService.user;
    });
  }
}
