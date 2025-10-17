import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../shared/guards/auth.guard';
import { RoleGuard } from '../shared/guards/role.guard';
import { AdminType } from '../shared/models/admin';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadChildren: () => import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
      },
      {
        path: 'search',
        loadChildren: () => import('./search/search.module').then((m) => m.SearchModule),
      },
      {
        path: 'overview',
        loadChildren: () => import('./overview/overview.module').then((m) => m.OverviewModule),
      },
      {
        path: 'assets',
        loadChildren: () => import('./assets/assets.module').then((m) => m.AssetsModule),
      },
      {
        path: 'orders',
        canActivate: [RoleGuard],
        data: { allowedTypes: [AdminType.SUPERADMIN] },
        loadChildren: () => import('./requests/requests.module').then((m) => m.RequestsModule),
      },
      {
        path: 'consumer-homepage',
        canActivate: [RoleGuard],
        data: { allowedTypes: [AdminType.SUPERADMIN] },
        loadChildren: () =>
          import('./consumer-homepage/consumer-homepage.module').then((m) => m.ConsumerHomepageModule),
      },
      {
        path: 'coupons',
        canActivate: [RoleGuard],
        data: { allowedTypes: [AdminType.SUPERADMIN] },
        loadChildren: () =>
          import('./coupons/coupons.module').then((m) => m.CouponsModule),
      },
      {
        path: 'franchise',
        canActivate: [RoleGuard],
        data: { allowedTypes: [AdminType.SUPERADMIN, AdminType.CONCIERGE] },
        loadChildren: () =>
          import('./franchise/franchise.module').then((m) => m.FranchiseModule),
      },
      // {
      //   path: 'users',
      //   loadChildren: () => import('./user/user.module').then((m) => m.UserModule),
      // },
      // {
      //   path: 'admin-users',
      //   canActivate: [RoleGuard],
      //   data: { allowedTypes: [AdminType.SUPERADMIN] },
      //   loadChildren: () => import('./admin-users/admin-users.module').then((m) => m.AdminUsersModule),
      // },
    ],
  },
  { path: 'users', loadChildren: () => import('./users/users.module').then(m => m.UsersModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminRoutingModule {}
