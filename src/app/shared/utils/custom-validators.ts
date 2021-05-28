import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { DateUtils } from './date.utils';

export class CustomValidators {
  static minDateValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value == null || control.value === '') {
        return null;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startDate = new Date(control.value);

      if (startDate < today) {
        return { minDate: true };
      }
      return null;
    };
  }

  static maxDateValidator(days: number = 90): any {
    return (group: FormGroup): ValidationErrors | null => {
      const startDateStr = group.controls.startDate.value;
      const endDateStr = group.controls.endDate.value;
      if (startDateStr == null || startDateStr === '' || endDateStr == null || endDateStr === '') {
        return null;
      }

      const startDate = new Date(startDateStr);
      const endDate = new Date(endDateStr);
      const diffDays = DateUtils.diff(startDate, endDate, 'days');

      if (diffDays > days) {
        group.controls.endDate.setErrors({
          maxEndDate: true,
        });
      }
      return null;
    };
  }
}
