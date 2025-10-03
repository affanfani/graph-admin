import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ThemeSelectorComponent } from './theme-selector.component';

const routes: Routes = [
  {
    path: '',
    component: ThemeSelectorComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ThemeSelectorRoutingModule { }
