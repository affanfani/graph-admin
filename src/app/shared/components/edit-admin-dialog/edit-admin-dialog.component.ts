import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AdminTypeAll, AdminType, Admin, Concierge, AdminStatus } from '../../models/admin';
import { UploadScope } from '../../models/upload';
import { AdminUserService } from '../../services/admin-user.service';
import { AuthService } from '../../services/auth.service';
import { OverviewService } from '../../services/overview.service';
import { ToastService } from '../../services/toast.service';
import { UploadService } from '../../services/upload.service';
import { AcceptedMimeTypes, FileDetails } from '../upload/upload.component';

export interface EditConciergeDialogData extends Partial<Concierge> {}

@Component({
  selector: 'app-edit-admin-dialog',
  templateUrl: './edit-admin-dialog.component.html',
  styleUrls: ['./edit-admin-dialog.component.scss'],
})
export class EditAdminDialogComponent {
  error: any;
  adminTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  adminStatus = AdminStatus;
  fileDetails: FileDetails;
  filename: string;
  isLoading: boolean;
  acceptedMimeTypes = AcceptedMimeTypes;

  constructor(
    public dialogRef: MatDialogRef<EditAdminDialogComponent>,
    private toastService: ToastService,
    private authService: AuthService,
    private adminUserService: AdminUserService,
    private uploadService: UploadService,
    public overviewService: OverviewService,
    @Inject(MAT_DIALOG_DATA) public data: EditConciergeDialogData
  ) {}

  getUploadScope() {
    const userType = this.authService.user.type;
    if (userType === AdminType.SUPERADMIN || userType === AdminType.CONCIERGE || userType === AdminType.BROKER) {
      return UploadScope.adminProfile;
    }
    return UploadScope.userProfile;
  }

  async onSaveChanges(): Promise<void> {
    this.isLoading = true;
    try {
      if (this.fileDetails) {
        const upload = await this.uploadService.uploadFile({
          name: this.fileDetails.filename,
          scope: this.getUploadScope(),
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

      await this.adminUserService.updateOne(this.data._id, this.data);
      this.dialogRef.close();
      this.toastService.showSuccess('Profile updated');
    } catch (error) {
      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
    }
  }

  async changeAdminStatus(status: AdminStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.adminUserService.updateOne(this.data._id, { status });
      this.dialogRef.close();
      this.toastService.show('User updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async deleteAccount() {
    try {
      this.error = null;
      this.isLoading = true;

      // await this.adminUserService.deleteOne(this.data._id);
      this.dialogRef.close();
      this.toastService.show('User deleted');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
