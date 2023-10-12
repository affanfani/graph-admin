import { Component, Input, OnInit } from '@angular/core';
import { Admin } from 'src/app/shared/models/admin';
import { AdminService } from 'src/app/shared/services/admin-user.service';

export interface SuperAdminDashboardStats {
  notablesCount: number;
  clientsCount: number;
  brokersCount: number;
  conciergesCount: number;
  graphsSoldCount: number;
  graphsCompletedCount: number;
}

@Component({
  selector: 'app-dashboard-super-admin',
  templateUrl: './dashboard-super-admin.component.html',
  styleUrls: ['./dashboard-super-admin.component.scss'],
})
export class DashboardSuperAdminComponent implements OnInit {
  stats: SuperAdminDashboardStats;

  @Input()
  user: Admin;

  constructor(private adminUserService: AdminService) {}

  ngOnInit() {
    const getStats = async () => {
      this.stats = await this.adminUserService.getDashboardStats();
    };
    getStats();
  }
}
