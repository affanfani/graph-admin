import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Component, EventEmitter, Inject, Output } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../services/auth.service';
import { AdminUserService } from '../../services/admin-user.service';
import { AcceptedMimeTypes, FileDetails } from '../upload/upload.component';
import { UploadService } from '../../services/upload.service';
import { UploadScope } from '../../models/upload';
import { ViewAsService } from '../../services/view-as.service';
import { Admin, AdminTypeAll, AdminType } from '../../models/admin';

export interface ProfileDialogData extends Partial<Admin> {
  newPassword?: string;
  confirmPassword?: string;
}
export interface ProfileDialogCloseResult {
  hasUploadedFile: boolean;
}

@Component({
  selector: 'app-profile-dialog',
  templateUrl: './profile-dialog.component.html',
  styleUrls: ['./profile-dialog.component.scss'],
})
export class ProfileDialogComponent {
  error: any;
  isLoggingOut = false;
  adminTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  isChangingPassword = false;
  fileDetails: FileDetails;
  acceptedMimeTypes = AcceptedMimeTypes;

  filename: string;
  hasUploadedFile = false;

  @Output() logout: EventEmitter<void> = new EventEmitter<void>();

  constructor(
    public dialogRef: MatDialogRef<ProfileDialogComponent>,
    private toastService: ToastService,
    private authService: AuthService,
    private adminUserService: AdminUserService,
    private uploadService: UploadService,
    private viewAsService: ViewAsService,
    @Inject(MAT_DIALOG_DATA) public data: ProfileDialogData
  ) {}

  getUploadScope() {
    const userType = this.authService.user.type;
    if (userType === AdminType.SUPERADMIN || userType === AdminType.CONCIERGE || userType === AdminType.BROKER) {
      return UploadScope.adminProfile;
    }
    return UploadScope.userProfile;
  }

  async onSaveChanges(): Promise<void> {
    const closeResult: ProfileDialogCloseResult = {
      hasUploadedFile: this.hasUploadedFile,
    };

    try {
      // Upload new image only if user selected an image
      if (this.fileDetails) {
        this.hasUploadedFile = true;
        const upload = await this.uploadService.uploadFile({
          name: this.fileDetails.filename,
          scope: this.getUploadScope(),
          owner: this.authService.user._id,
          file: this.fileDetails.file,
          metadata: {
            filename: this.fileDetails.filename,
            height: this.fileDetails.height,
            width: this.fileDetails.width,
            size: this.fileDetails.size,
          },
        });
        this.data.profilePictureKey = upload.key;
      }
      await this.adminUserService.updateOne(this.authService.user._id, this.data);
      this.dialogRef.close(closeResult);
      this.toastService.showSuccess('Changes were saved');
    } catch (error) {
      this.toastService.showError(error);
    }
  }

  async onLogout() {
    try {
      this.isLoggingOut = true;
      await this.authService.logout();
      this.logout.emit();
      this.viewAsService.updateVisibilityBanner(false);
    } catch (error) {
      this.toastService.showError(error);
    } finally {
      const dialogCloseResult: ProfileDialogCloseResult = {
        hasUploadedFile: this.hasUploadedFile,
      };
      this.dialogRef.close(dialogCloseResult);
      this.isLoggingOut = false;
    }
  }

  togglePasswordField() {
    this.isChangingPassword = !this.isChangingPassword;
  }

  onBack() {
    this.isChangingPassword = !this.isChangingPassword;
    this.data.password = '';
  }

  async changePassword() {
    try {
      await this.authService.changeAdminPassword('1234', this.data.password);

      // go back in modal dialog
      this.isChangingPassword = !this.isChangingPassword;

      // show toast message
      this.toastService.show('An email has been sent for confirming password change!');

      // reset password input field
      this.data.password = '';
    } catch (error) {
      this.error = error;
    }
  }
}
