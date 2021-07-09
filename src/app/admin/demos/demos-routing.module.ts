import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DemoOrderingComponent } from './demo-ordering/demo-ordering.component';
import { DemoSelectionComponent } from './demo-selection/demo-selection.component';

const routes: Routes = [
  { path: 'selection', component: DemoSelectionComponent },
  { path: 'ordering', component: DemoOrderingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DemosRoutingModule {}
