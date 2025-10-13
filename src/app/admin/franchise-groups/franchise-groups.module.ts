// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatBadgeModule } from '@angular/material/badge';

import { FranchiseGroupsComponent } from './franchise-groups.component';
import { FranchiseGroupsTableComponent } from './franchise-groups-table/franchise-groups-table.component';
import { CreateEditFranchiseGroupDialogComponent } from './create-edit-franchise-group-dialog/create-edit-franchise-group-dialog.component';
import { NotablesTableComponent } from './notables-table/notables-table.component';
import { NotableSelectionDialogComponent } from './notables-table/notable-selection-dialog/notable-selection-dialog.component';
import { GroupProfileComponent } from './group-profile/group-profile.component';
import { FranchiseGroupsRoutingModule } from './franchise-groups-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    FranchiseGroupsComponent,
    FranchiseGroupsTableComponent,
    CreateEditFranchiseGroupDialogComponent,
    NotablesTableComponent,
    NotableSelectionDialogComponent,
    GroupProfileComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FranchiseGroupsRoutingModule,
    SharedModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatMenuModule,
    MatPaginatorModule,
    MatBadgeModule,
  ],
  exports: [
    FranchiseGroupsComponent,
    FranchiseGroupsTableComponent,
    CreateEditFranchiseGroupDialogComponent,
    NotablesTableComponent,
    NotableSelectionDialogComponent,
    GroupProfileComponent,
  ],
})
export class FranchiseGroupsModule {}
