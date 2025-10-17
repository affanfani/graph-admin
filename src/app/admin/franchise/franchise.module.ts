// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';

import { FranchiseComponent } from './franchise.component';
import { FranchiseProfileComponent } from './franchise-profile/franchise-profile.component';
import { FranchiseRoutingModule } from './franchise-routing.module';
import { FranchisesModule } from '../franchises/franchises.module';
import { FranchiseGroupsModule } from '../franchise-groups/franchise-groups.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    FranchiseComponent,
    FranchiseProfileComponent,
  ],
  imports: [
    CommonModule,
    FranchiseRoutingModule,
    FranchisesModule,
    FranchiseGroupsModule,
    SharedModule,
    MatTabsModule,
  ],
})
export class FranchiseModule {}
