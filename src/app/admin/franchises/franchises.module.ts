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

import { FranchisesComponent } from './franchises.component';
import { CreateEditFranchiseDialogComponent } from './create-edit-franchise-dialog/create-edit-franchise-dialog.component';
import { FranchisesRoutingModule } from './franchises-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    FranchisesComponent,
    CreateEditFranchiseDialogComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FranchisesRoutingModule,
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
    FranchisesComponent,
    CreateEditFranchiseDialogComponent,
  ],
})
export class FranchisesModule {}
