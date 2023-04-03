import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OverviewUserProfileBrokerComponent } from './overview-broker/overview-user-profile-broker/overview-user-profile-broker.component';
import { OverviewUserProfileConciergeComponent } from './overview-concierge/overview-user-profile-concierge/overview-user-profile-concierge.component';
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
        component: OverviewUserProfileConciergeComponent,
      },
      {
        path: 'broker/:id',
        component: OverviewUserProfileBrokerComponent,
      },
      {
        path: 'notable/:id',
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
