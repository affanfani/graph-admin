import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  AfterViewInit,
  Component,
  EventEmitter,
  Inject,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ToastService } from 'src/app/shared/services/toast.service';
import { Admin, AdminType, AdminTypeAll } from '../../models/user';
import { AuthService } from '../../services/auth.service';
import { AdminUserService } from '../../services/admin-user.service';
import { FileDetails, UploadComponent } from '../upload/upload.component';
import { UploadService } from '../../services/upload.service';
import { UploadScope } from '../../models/upload';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

export interface DialogData extends Partial<Admin> {}
export interface DialogCloseResult {
  hasUploadedFile: boolean;
}

@UntilDestroy()
@Component({
  selector: 'app-profile-dialog',
  templateUrl: './profile-dialog.component.html',
  styleUrls: ['./profile-dialog.component.scss'],
})
export class ProfileDialogComponent {
  error: any;
  isLoggingOut = false;
  admineTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  superAdminType = AdminType.SUPERADMIN;
  isChangingPassword = false;
  fileDetails: FileDetails;

  filename: string;
  hasUploadedFile = false;

  @Output() logout: EventEmitter<void> = new EventEmitter<void>();

  constructor(
    public dialogRef: MatDialogRef<ProfileDialogComponent>,
    private toast: ToastService,
    private auth: AuthService,
    private adminUserService: AdminUserService,
    private uploadService: UploadService,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {}

  getUploadScope() {
    const userType = this.auth.user.type;
    if (userType === AdminType.SUPERADMIN || userType === AdminType.CONCIERGE || userType === AdminType.BROKER) {
      return UploadScope.adminProfile;
    }
    return UploadScope.userProfile;
  }

  async onSaveChanges(): Promise<void> {
    await this.adminUserService.updateOne(this.auth.user._id, this.data);

    // Upload new image if user selected an image
    if (this.fileDetails) {
      this.hasUploadedFile = true;

      await this.uploadService.uploadFile({
        name: 'picture',
        scope: this.getUploadScope(),
        owner: this.auth.user._id,
        file: this.fileDetails.file,
        metadata: {
          filename: this.fileDetails.filename,
          height: this.fileDetails.height,
          width: this.fileDetails.width,
          size: this.fileDetails.size,
        },
      });
    }

    const closeResult: DialogCloseResult = {
      hasUploadedFile: this.hasUploadedFile,
    };
    this.dialogRef.close(closeResult);
  }

  async onLogout() {
    try {
      this.isLoggingOut = true;
      await this.auth.logout();
      this.logout.emit();
    } catch (error) {
      this.toast.showError(error);
    } finally {
      const dialogCloseResult: DialogCloseResult = {
        hasUploadedFile: this.hasUploadedFile,
      };
      this.dialogRef.close(dialogCloseResult);
      this.isLoggingOut = false;
    }
  }

  togglePasswordField() {
    // this.isChangingPassword = !this.isChangingPassword;
  }
}
