import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminStatus } from '../../../shared/models/admin';
import { AdminService } from '../../../shared/services/admin-user.service';
import { TabService } from '../../../shared/services/tab.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-superadmins',
  templateUrl: './overview-superadmins.component.html',
  styleUrls: ['./overview-superadmins.component.scss'],
})
export class OverviewSuperadminsComponent implements OnInit {
  adminStatuses = { ...AdminStatus };
  error: any;
  isLoading = false;
  data: Admin[] = [];
  displayedColumns = ['firstName', 'status', 'lastActivity', 'email', 'createdAt'];

  constructor(private adminUserService: AdminService, public tabService: TabService) {}

  async ngOnInit() {
    this.loadSuperadmins();

    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.loadSuperadmins();
      });
  }

  async loadSuperadmins() {
    try {
      this.isLoading = true;
      this.error = null;
      const response = await this.adminUserService.getSuperadmins();
      this.data = response.data || [];
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}