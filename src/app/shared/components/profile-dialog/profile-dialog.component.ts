import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Component, EventEmitter, Inject, Output } from '@angular/core';
import { ToastService } from 'src/app/shared/services/toast.service';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth.service';

export interface DialogData extends Partial<User> {}

@Component({
  selector: 'app-profile-dialog',
  templateUrl: './profile-dialog.component.html',
  styleUrls: ['./profile-dialog.component.scss'],
})
export class ProfileDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ProfileDialogComponent>,
    private toast: ToastService,
    private auth: AuthService,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {}

  isLoggingOut = false;
  @Output() logout: EventEmitter<void> = new EventEmitter<void>();

  async onSaveChanges(): Promise<void> {
    this.dialogRef.close();
  }

  async onLogout() {
    try {
      this.isLoggingOut = true;
      await this.auth.logout();
      this.logout.emit();
    } catch (error) {
      this.toast.showError(error);
    } finally {
      this.dialogRef.close();
      this.isLoggingOut = false;
    }
  }
}
