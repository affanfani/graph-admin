// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FranchiseComponent } from './franchise.component';
import { FranchiseProfileComponent } from './franchise-profile/franchise-profile.component';
import { GroupProfileComponent } from '../franchise-groups/group-profile/group-profile.component';

const routes: Routes = [
  {
    path: '',
    component: FranchiseComponent,
  },
  {
    path: 'profile/:id',
    component: FranchiseProfileComponent,
  },
  {
    path: 'group/:id',
    component: GroupProfileComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FranchiseRoutingModule {}
