import { Component, EventEmitter, Inject, Output } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AdminTypeAll, AdminType, Admin } from '../../models/admin';
import { UploadScope } from '../../models/upload';
import { AdminUserService } from '../../services/admin-user.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { UploadService } from '../../services/upload.service';
import { FileDetails } from '../upload/upload.component';

export interface AddAdminDialogData extends Partial<Admin> {}

@Component({
  selector: 'app-add-admin-dialog',
  templateUrl: './add-admin-dialog.component.html',
  styleUrls: ['./add-admin-dialog.component.scss'],
})
export class AddAdminDialogComponent {
  error: any;
  admineTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  superAdminType = AdminType.SUPERADMIN;
  fileDetails: FileDetails;
  filename: string;

  @Output() logout: EventEmitter<void> = new EventEmitter<void>();

  constructor(
    public dialogRef: MatDialogRef<AddAdminDialogComponent>,
    private toastService: ToastService,
    private authService: AuthService,
    private adminUserService: AdminUserService,
    private uploadService: UploadService,
    @Inject(MAT_DIALOG_DATA) public data: AddAdminDialogData
  ) {}

  getUploadScope() {
    const userType = this.authService.user.type;
    if (userType === AdminType.SUPERADMIN || userType === AdminType.CONCIERGE || userType === AdminType.BROKER) {
      return UploadScope.adminProfile;
    }
    return UploadScope.userProfile;
  }

  async onSaveChanges(): Promise<void> {
    try {
      const newAdmin = await this.adminUserService.addOne(this.data);
      await this.uploadService.uploadFile({
        name: 'picture',
        scope: this.getUploadScope(),
        owner: newAdmin._id,
        file: this.fileDetails.file,
        metadata: {
          filename: this.fileDetails.filename,
          height: this.fileDetails.height,
          width: this.fileDetails.width,
          size: this.fileDetails.size,
        },
      });
      this.dialogRef.close();
      this.toastService.showSuccess('Concierge added');
    } catch (error) {
      this.toastService.showError(error);
    }
  }
}
