// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FranchiseGroupsComponent } from './franchise-groups.component';

const routes: Routes = [
  {
    path: '',
    component: FranchiseGroupsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FranchiseGroupsRoutingModule {}
