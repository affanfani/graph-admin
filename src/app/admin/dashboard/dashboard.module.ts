import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardComponent } from './dashboard.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { DashboardSuperAdminComponent } from './dashboard-super-admin/dashboard-super-admin.component';
import { DashboardConciergeComponent } from './dashboard-concierge/dashboard-concierge.component';
import { DashboardBrokerComponent } from './dashboard-broker/dashboard-broker.component';

@NgModule({
  declarations: [
    DashboardComponent,
    DashboardSuperAdminComponent,
    DashboardConciergeComponent,
    DashboardBrokerComponent,
  ],
  imports: [CommonModule, DashboardRoutingModule, SharedModule],
})
export class DashboardModule {}
