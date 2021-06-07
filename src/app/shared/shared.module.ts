import { CommonModule, registerLocaleData } from '@angular/common';
import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { AlertErrorComponent } from './components/alert-error/alert-error.component';
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component';
import { ButtonSpinnerDirective } from './directives/button-spinner.directive';
import localeEnGb from '@angular/common/locales/en-GB';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

registerLocaleData(localeEnGb);

const materialModules = [MatCardModule, MatButtonModule, MatDialogModule, MatTooltipModule, MatMenuModule];

const usedModules = [FormsModule, RouterModule, HttpClientModule];

@NgModule({
  declarations: [ConfirmationDialogComponent, AlertErrorComponent, ButtonSpinnerDirective],
  imports: [CommonModule, ...materialModules, ...usedModules],
  exports: [...materialModules, ...usedModules, AlertErrorComponent, ButtonSpinnerDirective],
  providers: [
    {
      provide: LOCALE_ID,
      useValue: 'en-GB',
    },
  ],
})
export class SharedModule {}
