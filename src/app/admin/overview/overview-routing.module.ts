import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OverviewUserBrokerComponent } from './overview-broker/overview-user-broker/overview-user-broker.component';
import { OverviewUserProfileBrokerComponent } from './overview-broker/overview-user-profile-broker/overview-user-profile-broker.component';
import { OverviewUserConciergeComponent } from './overview-concierge/overview-user-concierge/overview-user-concierge.component';
import { OverviewUserProfileConciergeComponent } from './overview-concierge/overview-user-profile-concierge/overview-user-profile-concierge.component';
import { OverviewUserNotableComponent } from './overview-notable/overview-user-notable/overview-user-notable.component';
import { OverviewUserProfileNotableComponent } from './overview-notable/overview-user-profile-notable/overview-user-profile-notable.component';
import { OverviewComponent } from './overview.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: OverviewComponent,
      },
      {
        path: 'concierge/:id',
        component: OverviewUserConciergeComponent,
      },
      {
        path: 'concierge/:id/profile',
        component: OverviewUserProfileConciergeComponent,
      },
      {
        path: 'broker/:id',
        component: OverviewUserBrokerComponent,
      },
      {
        path: 'broker/:id/profile',
        component: OverviewUserProfileBrokerComponent,
      },
      {
        path: 'notable/:id',
        component: OverviewUserNotableComponent,
      },
      {
        path: 'notable/:id/profile',
        component: OverviewUserProfileNotableComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OverviewRoutingModule {}
