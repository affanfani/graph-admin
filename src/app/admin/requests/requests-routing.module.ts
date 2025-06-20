import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RequestsComponent } from './requests.component';
import { AddOrEditRequestComponent } from './add-or-edit-request/add-or-edit-request.component';


const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: RequestsComponent,
        pathMatch: 'full',
      },
      {
        path: 'add-or-edit',
        loadChildren: () =>
          import('./add-or-edit-request/add-or-edit-request.module').then((m) => m.AddOrEditRequestModule),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RequestsRoutingModule {}
