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
import { OverviewUserBrokerComponent } from './overview-broker/overview-user-broker/overview-user-broker.component';
import { OverviewUserProfileBrokerComponent } from './overview-broker/overview-user-profile-broker/overview-user-profile-broker.component';
import { OverviewUserNotableComponent } from './overview-notable/overview-user-notable/overview-user-notable.component';
import { OverviewUserProfileNotableComponent } from './overview-notable/overview-user-profile-notable/overview-user-profile-notable.component';
import { OverviewCustomersComponent } from './overview-customers/overview-customers.component';

@NgModule({
  declarations: [
    OverviewComponent,
    OverviewConciergeComponent,
    OverviewBrokerComponent,
    OverviewNotableComponent,
    OverviewUserConciergeComponent,
    OverviewUserProfileConciergeComponent,
    OverviewUserBrokerComponent,
    OverviewUserProfileBrokerComponent,
    OverviewUserNotableComponent,
    OverviewUserProfileNotableComponent,
    OverviewCustomersComponent,
  ],
  imports: [CommonModule, OverviewRoutingModule, SharedModule],
})
export class OverviewModule {}
