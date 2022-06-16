import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { DialogData, ProfileDialogComponent } from '../../shared/components/profile-dialog/profile-dialog.component';
import { AuthService } from '../../shared/services/auth.service';
import { RouterUtils } from '../../shared/utils/router.utils';
import { Admin } from '../../shared/models/user';

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
})
export class ToolbarComponent implements OnInit {
  @Output() menuToggle: EventEmitter<void> = new EventEmitter<void>();
  isMobile: boolean;

  pageName = 'Dashboard';
  user: Admin;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    public dialog: MatDialog,
    private authService: AuthService
  ) {
    router.events.subscribe(() => {
      this.updatePageNameInHeader();
    });
    this.user = authService.user;
  }

  ngOnInit(): void {
    this.updatePageNameInHeader();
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

  openProfileDialog() {
    const dialogRef = this.dialog.open(ProfileDialogComponent, {
      width: '560px',
      height: '588px',
      data: {
        profilePictureUrl: this.user.profilePictureUrl,
      },
    });

    dialogRef.beforeClosed().subscribe(async (result: DialogData) => {
      try {
        if (!result) {
          return;
        }
      } catch (error: unknown) {
        // this.error = error;
      }
    });
  }
}
