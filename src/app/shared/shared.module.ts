import { CommonModule, registerLocaleData } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import localeEnGb from '@angular/common/locales/en-GB';
import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule } from '@angular/router';
import { ErrorComponent } from './components/error/error.component';
import { AvatarComponent } from './components/avatar/avatar.component';
import { BadgeComponent } from './components/badge/badge.component';
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component';
import { CustomTooltipComponent } from './components/custom-tooltip/custom-tooltip.component';
import { FiltersComponent } from './components/filters/filters.component';
import { SearchBarComponent } from './components/inputs/search-bar/search-bar.component';
import { QueryFiltersComponent } from './components/query-filters/query-filters.component';
import { TooltipRendererDirective } from './directives/custom-tooltip.directive';
import { ImagePreloaderDirective } from './directives/image-preloader.directive';
import { LoadingDirective } from './directives/loading.directive';
import { TextHumanizePipe } from './pipes/text-humanize.pipe';
import { InputErrorComponent } from './components/input-error/input-error.component';
import { BackComponent } from './components/back/back.component';
import { SelectInputComponent } from './components/inputs/select-input/select-input.component';
import { UploadComponent } from './components/upload/upload.component';
import { DragDropDirective } from './directives/drag-drop.directive';
import { FileSizePipe } from './pipes/file-size.pipe';
import { NgSelectModule } from '@ng-select/ng-select';

registerLocaleData(localeEnGb);

const materialModules = [
  MatCardModule,
  MatButtonModule,
  MatDialogModule,
  MatTooltipModule,
  MatMenuModule,
  MatTableModule,
  MatSortModule,
  MatPaginatorModule,
  MatCheckboxModule,
  MatChipsModule,
  MatExpansionModule,
];

const usedModules = [FormsModule, ReactiveFormsModule, RouterModule, HttpClientModule, NgSelectModule];

@NgModule({
  declarations: [
    ConfirmationDialogComponent,
    ErrorComponent,
    AvatarComponent,
    ImagePreloaderDirective,
    TextHumanizePipe,
    BadgeComponent,
    CustomTooltipComponent,
    TooltipRendererDirective,
    LoadingDirective,
    FiltersComponent,
    QueryFiltersComponent,
    SearchBarComponent,
    InputErrorComponent,
    BackComponent,
    SelectInputComponent,
    UploadComponent,
    DragDropDirective,
    FileSizePipe,
  ],
  imports: [CommonModule, ...materialModules, ...usedModules],
  exports: [
    ...materialModules,
    ...usedModules,
    ErrorComponent,
    AvatarComponent,
    ImagePreloaderDirective,
    TextHumanizePipe,
    BadgeComponent,
    TooltipRendererDirective,
    LoadingDirective,
    FiltersComponent,
    QueryFiltersComponent,
    SearchBarComponent,
    InputErrorComponent,
    BackComponent,
    SelectInputComponent,
    UploadComponent,
    DragDropDirective,
    FileSizePipe,
  ],
  providers: [
    {
      provide: LOCALE_ID,
      useValue: 'en-GB',
    },
  ],
})
export class SharedModule {}
