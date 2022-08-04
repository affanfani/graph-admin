import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';
import { parsePhoneNumber, format } from 'libphonenumber-js';

@Directive({
  selector: 'input[validPhoneNumber]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: ValidPhoneNumberDirective,
      multi: true,
    },
  ],
})
export class ValidPhoneNumberDirective implements Validator {
  addPlusSign(phone: string) {
    if (phone[0] === '+') return phone;
    return '+'.concat(phone);
  }

  validate(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;

    const parsedNumber = parsePhoneNumber(this.addPlusSign(control.value));
    return !parsedNumber.isValid()
      ? {
          invalidPhoneNumber: 'Phone number is invalid.',
        }
      : null;
  }
}
