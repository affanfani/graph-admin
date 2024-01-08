import { Injectable } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../components/confirmation-dialog/confirmation-dialog.component';
import { take } from 'rxjs/operators';

interface ConfirmParams {
  onSuccess: (resp?: any) => void;
  onDismiss?: () => void;
  message?: string;
  title?: string;
  actionMessage?: string;
  cancelMessage?: string;
  dialogComponent?: any;
}

@Injectable({
  providedIn: 'root',
})
export class ConfirmationService {
  constructor(private dialog: MatDialog) {}

  confirm({ onSuccess, onDismiss, message, title, actionMessage, cancelMessage, dialogComponent }: ConfirmParams) {
    const config: MatDialogConfig = {
      autoFocus: false,
    };
    if (message || title || actionMessage || cancelMessage) {
      config.data = { message, title, actionMessage, cancelMessage };
    }
    const dialogRef = this.dialog.open(dialogComponent || ConfirmationDialogComponent, config);
    dialogRef
      .afterClosed()
      .pipe(take(1))
      .subscribe(async (resp) => {
        if (resp) {
          onSuccess(resp);
        } else if (onDismiss) {
          onDismiss();
        }
      });
  }
}
