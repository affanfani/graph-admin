import { CommonModule, registerLocaleData } from '@angular/common';
import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { AlertErrorComponent } from './components/alert-error/alert-error.component';
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component';
import { ButtonSpinnerDirective } from './directives/button-spinner.directive';
import localeEnGb from '@angular/common/locales/en-GB';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { AvatarComponent } from './components/avatar/avatar.component';
import { ImagePreloaderDirective } from './directives/image-preloader.directive';
import { TextHumanizePipe } from './pipes/text-humanize.pipe';
import { BadgeComponent } from './components/badge/badge.component';
import { CustomTooltipComponent } from './components/custom-tooltip/custom-tooltip.component';
import { TooltipRendererDirective } from './directives/custom-tooltip.directive';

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
];

const usedModules = [FormsModule, RouterModule, HttpClientModule];

@NgModule({
  declarations: [
    ConfirmationDialogComponent,
    AlertErrorComponent,
    ButtonSpinnerDirective,
    AvatarComponent,
    ImagePreloaderDirective,
    TextHumanizePipe,
    BadgeComponent,
    CustomTooltipComponent,
    TooltipRendererDirective,
  ],
  imports: [CommonModule, ...materialModules, ...usedModules],
  exports: [
    ...materialModules,
    ...usedModules,
    AlertErrorComponent,
    ButtonSpinnerDirective,
    AvatarComponent,
    ImagePreloaderDirective,
    TextHumanizePipe,
    BadgeComponent,
    TooltipRendererDirective,
  ],
  providers: [
    {
      provide: LOCALE_ID,
      useValue: 'en-GB',
    },
  ],
})
export class SharedModule {}
