import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OverviewRoutingModule } from './overview-routing.module';
import { OverviewComponent } from './overview.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { OverviewConciergeComponent } from './overview-concierge/overview-concierge.component';
import { OverviewBrokerComponent } from './overview-broker/overview-broker.component';
import { OverviewNotableComponent } from './overview-notable/overview-notable.component';

@NgModule({
  declarations: [OverviewComponent, OverviewConciergeComponent, OverviewBrokerComponent, OverviewNotableComponent],
  imports: [CommonModule, OverviewRoutingModule, SharedModule],
})
export class OverviewModule {}
