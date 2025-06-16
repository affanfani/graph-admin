import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddOrEditRequestComponent } from './add-or-edit-request.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: AddOrEditRequestComponent,
        pathMatch: 'full',
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AddOrEditRequestRoutingModule {}
