import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminUserTableComponent } from './admin-user-table/admin-user-table.component';
import { AdminUserPageComponent } from './admin-user-page/admin-user-page.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: AdminUserTableComponent,
      },
      {
        path: ':id',
        component: AdminUserPageComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminUsersRoutingModule {}
