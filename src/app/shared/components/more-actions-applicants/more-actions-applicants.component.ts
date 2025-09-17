import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectionModel } from '@angular/cdk/collections';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { TabService } from '../../services/tab.service';
import { Admin, AdminType } from '../../models/admin';
import { MatDialog } from '@angular/material/dialog';
import { Applicant, ApplicantStatus, EnrollType, ApplicantUpdate } from '../../models/applicant';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';
import { take } from 'rxjs/operators';
import { ApplicantService } from '../../services/applicant.service';
import { AddOrEditNotableComponent } from 'src/app/admin/overview/overview-notable/add-or-edit-notable/add-or-edit-notable.component';
import { AddOrEditNotableProfileDialog } from 'src/app/admin/overview/overview-notable/overview-user-profile-notable/notable-details/notable-details.component';
import { AddAdminDialogComponent } from '../add-admin-dialog/add-admin-dialog.component';
import { ErrorUtils } from '../../utils/error.utils';

@Component({
  selector: 'app-more-actions-applicants',
  templateUrl: './more-actions-applicants.component.html',
  styleUrls: ['./more-actions-applicants.component.scss'],
})
export class MoreActionsApplicantsComponent implements OnInit {
  error: any;

  @Input() isLoading = false;
  @Input() selection: SelectionModel<string>;
  @Input() selectedId: string;
  @Input() selectedItem: Applicant;
  @Input() isGeneralTab = true;
  @Output() change: EventEmitter<void> = new EventEmitter();

  loggedInUser: Admin;
  EnrollType = EnrollType;
  ApplicantStatus = ApplicantStatus;

  constructor(
    public route: ActivatedRoute,
    public router: Router,
    private toastService: ToastService,
    private authService: AuthService,
    private applicantService: ApplicantService,
    public tabService: TabService,
    public dialog: MatDialog
  ) {}

  async ngOnInit() {
    this.loggedInUser = this.authService.user;
  }

  async createProfile() {
    // if (this.selectedItem.type === EnrollType.NOTABLE || this.selectedItem.type === EnrollType.TALENT_PORTAL) {
    //   this.openCreateNotableDialog();
    // } else if (this.selectedItem.type === EnrollType.BROKER) {
    //   this.openCreateBrokerDialog();
    // }

  try {
    await this.applicantService.updateOne(this.selectedId, { status: ApplicantStatus.APPROVED });
    this.toastService.show('Application approved');
    this.afterChanges();
  } catch (error) {
    this.toastService.show(ErrorUtils.toString(error));
  }

  }

  openCreateNotableDialog() {
    this.dialog
      .open(AddOrEditNotableComponent, {
        width: '100vw',
        height: '100vh',
        maxWidth: '100vw',
        data: {
          mode: 'add-application',
          applicant: this.selectedItem,
        },
      })
      .afterClosed()
      .subscribe(async (result) => {
        if (!result) return;
        try {
          await this.applicantService.updateOne(this.selectedId, { status: ApplicantStatus.APPROVED });
        } catch (error) {
          this.toastService.show(ErrorUtils.toString(error));
        }
      });
  }

  openCreateBrokerDialog() {
    this.dialog
      .open(AddAdminDialogComponent, {
        width: '560px',
        data: {
          firstName: this.selectedItem.fullName.split(' ')[0],
          lastName: this.selectedItem.fullName.split(' ').slice(1).join(' '),
          profilePictureUrl: '',
          type: AdminType.BROKER,
          email: this.selectedItem.email,
        },
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe(async (result: { hasAdded: boolean; brokerId: string }) => {
        if (!result || result?.hasAdded == null) return;
        try {
          await this.applicantService.updateOne(this.selectedId, { status: ApplicantStatus.APPROVED });
          this.router.navigate(['/admin/overview/broker', result.brokerId]);
          this.afterChanges();
        } catch (error) {
          this.toastService.show(ErrorUtils.toString(error));
        }
      });
  }

  prepareReject() {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: `Reject ${this.selectedItem.fullName} application?`,
          message: 'Are you sure you want to reject this application? This cannot be undone!',
          actionMessage: 'Reject',
        },
        autoFocus: false,
        restoreFocus: false,
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe(async (result: boolean) => {
        if (!result) return;
        try {
          await this.applicantService.updateOne(this.selectedId, { status: ApplicantStatus.REJECTED });
          this.afterChanges();
          this.toastService.show('Application rejected');
        } catch (error) {
          this.toastService.show(ErrorUtils.toString(error));
        }
      });
  }

  bulkAccept() {
    const selectedCount = this.selection.selected.length;
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: `Accept ${selectedCount} application${selectedCount > 1 ? 's' : ''}?`,
          message: `Are you sure you want to accept ${selectedCount} application${selectedCount > 1 ? 's' : ''}? This action will create profiles for all selected applicants.`,
          actionMessage: 'Accept All',
        },
        autoFocus: false,
        restoreFocus: false,
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe(async (result: boolean) => {
        if (!result) return;
        try {
          // Create the bulk update payload with the correct DTO structure
          const applicants: ApplicantUpdate[] = this.selection.selected.map(id => ({
            id: id,
            status: ApplicantStatus.APPROVED
          }));
          
          await this.applicantService.bulkUpdateApplicants({ applicants });
          this.afterChanges();
          this.toastService.show(`${selectedCount} application${selectedCount > 1 ? 's' : ''} accepted`);
        } catch (error) {
          this.toastService.show(ErrorUtils.toString(error));
        }
      });
  }

  bulkReject() {
    const selectedCount = this.selection.selected.length;
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: `Reject ${selectedCount} application${selectedCount > 1 ? 's' : ''}?`,
          message: `Are you sure you want to reject ${selectedCount} application${selectedCount > 1 ? 's' : ''}? This cannot be undone!`,
          actionMessage: 'Reject All',
        },
        autoFocus: false,
        restoreFocus: false,
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe(async (result: boolean) => {
        if (!result) return;
        try {
          // Create the bulk update payload with the correct DTO structure
          const applicants: ApplicantUpdate[] = this.selection.selected.map(id => ({
            id: id,
            status: ApplicantStatus.REJECTED
          }));
          
          await this.applicantService.bulkUpdateApplicants({ applicants });
          this.afterChanges();
          this.toastService.show(`${selectedCount} application${selectedCount > 1 ? 's' : ''} rejected`);
        } catch (error) {
          this.toastService.show(ErrorUtils.toString(error));
        }
      });
  }

  private afterChanges() {
    this.change.emit();
  }
}
