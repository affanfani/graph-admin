import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OverviewUserConciergeComponent } from './overview-concierge/overview-user-concierge/overview-user-concierge.component';
import { OverviewUserProfileConciergeComponent } from './overview-concierge/overview-user-profile-concierge/overview-user-profile-concierge.component';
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
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OverviewRoutingModule {}
