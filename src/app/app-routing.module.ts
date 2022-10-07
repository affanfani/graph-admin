import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ForgotPasswordComponent } from './core/forgot-password/forgot-password.component';
import { JoinBusinessComponent } from './core/join-business/join-business.component';
import { LoginComponent } from './core/login/login.component';
import { ResetPasswordComponent } from './core/reset-password/reset-password.component';
import { SuccessScreenComponent } from './core/success-screen/success-screen.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'admin',
    // redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordComponent,
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then((m) => m.AdminModule),
  },
  {
    path: 'reset-password/:id',
    component: ResetPasswordComponent,
  },
  {
    path: 'success-password-reset',
    component: SuccessScreenComponent,
  },
  {
    path: 'notable-created',
    component: SuccessScreenComponent,
  },
  {
    path: 'join-business/:id',
    component: JoinBusinessComponent,
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
