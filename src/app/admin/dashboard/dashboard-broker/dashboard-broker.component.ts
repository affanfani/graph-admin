import { Component, Input, OnInit } from '@angular/core';
import { Admin } from 'src/app/shared/models/admin';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';

export interface BrokerDashboardStats {
  clientsCount: number;
  averageTake: number;
  averageTurnover: number;
  graphsSoldCount: number;
}
@Component({
  selector: 'app-dashboard-broker',
  templateUrl: './dashboard-broker.component.html',
  styleUrls: ['./dashboard-broker.component.scss'],
})
export class DashboardBrokerComponent implements OnInit {
  stats: BrokerDashboardStats;
  @Input() user: Admin;

  constructor(private adminUserService: AdminUserService) {}

  ngOnInit() {
    const getStats = async () => {
      this.stats = await this.adminUserService.getDashboardStats();
    };
    getStats();
  }
}
