import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MatDialog } from '@angular/material/dialog';

import { TabService } from '../../../shared/services/tab.service';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { AddAdminDialogComponent } from '../../../shared/components/add-admin-dialog/add-admin-dialog.component';
import { AdminStatus, AdminType } from '../../../shared/models/admin';
import { Applicant, EnrollType } from 'src/app/shared/models/applicant';
import { ApplicantService } from 'src/app/shared/services/applicant.service';
import { Constants } from 'src/app/shared/utils/constants';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { Router } from '@angular/router';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-applicants',
  templateUrl: './overview-applicants.component.html',
  styleUrls: ['./overview-applicants.component.scss'],
})
export class OverviewApplicantsComponent extends DataTableComponent<Applicant> implements OnInit {
  adminStatuses = { ...AdminStatus };
  error: any;
  sortColumnType = SortColumnType;
  tabFragment = Constants.overviewTabs.applicants;
  statusEntity = StatusEntity;
  EnrollType = EnrollType;

  displayedColumns = ['select', 'fullName', 'type', 'status', 'email', 'phone', 'country', 'instructions', 'createdAt'];

  displayedColumnsNotable = [
    'select',
    'fullName',
    'type',
    'status',
    'email',
    'phone',
    'country',
    'dateOfBirth',
    'followersPlatform',
    'instructions',
    'createdAt',
  ];

  displayedColumnsBroker = [
    'select',
    'fullName',
    'type',
    'role',
    'status',
    'companyName',
    'website',
    'industry',
    'email',
    'phone',
    'country',
    'hasWorkedHereBefore',
    'instructions',
    'createdAt',
  ];

  displayedColumnsTalentPortal = [
    'select',
    'fullName',
    'type',
    'status',
    'email',
    'phone',
    'managerFullName',
    'managerEmail',
    'managerPhone',
    'referrerName',
    'instructions',
    'createdAt',
  ];

  constructor(
    private applicantService: ApplicantService,
    public tabService: TabService,
    public dialog: MatDialog,
    protected router: Router,
    private notableService: NotableService,
    private toastService: ToastService
  ) {
    super(applicantService, Constants.overviewTabs.applicants, false, false);

    router.events.subscribe(() => {
      this.clearSelection();
    });
  }

  async ngOnInit() {
    super.ngOnInit();

    this.applicantService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  openAddAdminDialog() {
    this.dialog.open(AddAdminDialogComponent, {
      width: '560px',
      data: {
        profilePictureUrl: '',
        firstName: '',
        lastName: '',
        type: AdminType.BROKER,
        email: '',
      },
    });
  }

  async getNotableProfileLink(applicant: Applicant): Promise<string | null> {
    try {
      // Search for notable by email
      const notablesResponse = await this.notableService.getAll({ search: applicant.fullName });
      
      if (notablesResponse.data && notablesResponse.data.length > 0) {
        // Find exact full name match
        const matchingNotable = notablesResponse.data.find(notable => notable.fullName === applicant.fullName);
        
        if (matchingNotable) {
          return `/admin/overview/notable/${matchingNotable._id}`;
        }
      }
      return null;
    } catch (error) {
      console.error('Error searching for notable profile:', error);
      return null;
    }
  }

  async openNotableProfile(event: Event, applicant: Applicant) {
    event.preventDefault();
    event.stopPropagation();
    
    const profileLink = await this.getNotableProfileLink(applicant);
    if (profileLink) {
      this.router.navigateByUrl(profileLink);
    } else {
      this.toastService.show('No notable profile found for this applicant');
    }
  }
}
