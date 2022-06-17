import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OverviewRoutingModule } from './overview-routing.module';
import { OverviewComponent } from './overview.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { OverviewConciergeComponent } from './overview-concierge/overview-concierge.component';
import { OverviewBrokerComponent } from './overview-broker/overview-broker.component';
import { OverviewNotableComponent } from './overview-notable/overview-notable.component';
import { OverviewUserConciergeComponent } from './overview-concierge/overview-user-concierge/overview-user-concierge.component';
import { OverviewUserProfileConciergeComponent } from './overview-concierge/overview-user-profile-concierge/overview-user-profile-concierge.component';

@NgModule({
  declarations: [
    OverviewComponent,
    OverviewConciergeComponent,
    OverviewBrokerComponent,
    OverviewNotableComponent,
    OverviewUserConciergeComponent,
    OverviewUserProfileConciergeComponent,
  ],
  imports: [CommonModule, OverviewRoutingModule, SharedModule],
})
export class OverviewModule {}
