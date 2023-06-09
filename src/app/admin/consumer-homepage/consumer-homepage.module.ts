import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConsumerHomepageRoutingModule } from './consumer-homepage-routing.module';
import { ConsumerHomepageComponent } from './consumer-homepage.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    ConsumerHomepageComponent
  ],
  imports: [
    CommonModule,
    ConsumerHomepageRoutingModule,
    SharedModule
  ]
})
export class ConsumerHomepageModule { }
