import { Component, Input, OnInit } from '@angular/core';
import { Admin } from 'src/app/shared/models/admin';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';

export interface ConciergeDashboardStats {
  clientsCount: number;
  clientsEarnings: number;
  averageTake: number;
  graphsSoldCount: number;
}

@Component({
  selector: 'app-dashboard-concierge',
  templateUrl: './dashboard-concierge.component.html',
  styleUrls: ['./dashboard-concierge.component.scss'],
})
export class DashboardConciergeComponent implements OnInit {
  stats: ConciergeDashboardStats;

  @Input() user: Admin;

  constructor(private adminUserService: AdminUserService) {}

  ngOnInit() {
    const getStats = async () => {
      this.stats = await this.adminUserService.getDashboardStats();
    };
    getStats();
  }
}
