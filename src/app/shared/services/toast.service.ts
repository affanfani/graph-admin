import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

const SNACKBAR_OPTIONS: MatSnackBarConfig = {
  horizontalPosition: 'start',
  verticalPosition: 'bottom',
  duration: 4000,
};

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  constructor(private snackbar: MatSnackBar) {}

  show(message: string) {
    this.snackbar.open(message, 'Dismiss', SNACKBAR_OPTIONS);
  }
}
