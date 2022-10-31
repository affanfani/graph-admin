import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';
import { isValidPhoneNumber } from 'libphonenumber-js';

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

  getAmericanPhoneNumber(phone: string) {
    if (phone[0] === '1') return phone;
    return '1'.concat(phone);
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const phoneNumber = control.value;
    if (!phoneNumber) return null;

    return isValidPhoneNumber(this.addPlusSign(phoneNumber)) ||
      isValidPhoneNumber(this.addPlusSign(this.getAmericanPhoneNumber(phoneNumber)))
      ? null
      : {
          invalidPhoneNumber: 'Phone number is invalid.',
        };
  }
}
