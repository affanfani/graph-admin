import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ConsumerHomepageComponent } from './consumer-homepage.component';

const routes: Routes = [{ path: '', component: ConsumerHomepageComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConsumerHomepageRoutingModule { }
