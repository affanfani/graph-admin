import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DemosRoutingModule } from './demos-routing.module';
import { DemosComponent } from './demos.component';
import { DemoSelectionComponent } from './demo-selection/demo-selection.component';
import { DemoOrderingComponent } from './demo-ordering/demo-ordering.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [DemosComponent, DemoSelectionComponent, DemoOrderingComponent],
  imports: [CommonModule, DemosRoutingModule, SharedModule],
})
export class DemosModule {}
