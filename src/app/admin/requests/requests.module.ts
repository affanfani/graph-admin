import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from 'src/app/shared/shared.module';
import { RequestsComponent } from './requests.component';
import { RequestsRoutingModule } from './requests-routing.module';

@NgModule({
  declarations: [RequestsComponent],
  imports: [CommonModule, RequestsRoutingModule, SharedModule],
})
export class RequestsModule {}
