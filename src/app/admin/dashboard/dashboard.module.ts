import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardComponent } from './dashboard.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { DashboardInputsComponent } from './dashboard-inputs/dashboard-inputs.component';
import { DashboardFiltersComponent } from './dashboard-filters/dashboard-filters.component';
import { DashboardLayoutsComponent } from './dashboard-layouts/dashboard-layouts.component';

@NgModule({
  declarations: [DashboardComponent, DashboardInputsComponent, DashboardFiltersComponent, DashboardLayoutsComponent],
  imports: [CommonModule, DashboardRoutingModule, SharedModule],
})
export class DashboardModule {}
