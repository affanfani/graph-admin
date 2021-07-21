import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DemosRoutingModule } from './demos-routing.module';
import { DemosComponent } from './demos.component';
import { DemoSelectionComponent } from './demo-selection/demo-selection.component';
import { DemoOrderingComponent } from './demo-ordering/demo-ordering.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { DragDropModule } from '@angular/cdk/drag-drop';

@NgModule({
  declarations: [DemosComponent, DemoSelectionComponent, DemoOrderingComponent],
  imports: [CommonModule, DemosRoutingModule, SharedModule, DragDropModule],
})
export class DemosModule {}
