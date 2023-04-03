import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { NotableService } from 'src/app/shared/services/notable.service';
import { Notable } from '../../../../../../shared/models/notable';

@Component({
  selector: 'app-device-verification-dialog',
  templateUrl: './device-verification-dialog.component.html',
  styleUrls: ['./device-verification-dialog.component.scss'],
})
export class DeviceVerificationDialogComponent implements OnInit {
  error: any;
  isDeleteQrLoading = false;
  isGenerateQrLoading = false;

  constructor(
    public dialogRef: MatDialogRef<DeviceVerificationDialogComponent>,
    private notableService: NotableService,
    private confirmationService: ConfirmationService,
    @Inject(MAT_DIALOG_DATA)
    public data: { deviceVerification: Notable['deviceVerification']; notableName: string; notable: Notable }
  ) {}

  ngOnInit(): void {}

  downdloadQr(canvas: any) {
    const parentElement = canvas.qrcElement.nativeElement.querySelector('canvas');
    // saves as image
    parentElement.toBlob((blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `verification-code-${this.data.notableName.replace(' ', '-')}`;
      link.click();
    }, 'image/png');
  }

  async generateNewQr() {
    this.confirmationService.confirm({
      title: 'Overwrite Existing QR Code?',
      actionMessage: 'Overwrite',
      message:
        'Generating a new QR code will overwrite the existing QR code and invalidate the notable’s session. Are you sure you want to continue?',
      onSuccess: async () => {
        await this.generateDeviceVerification();
      },
    });
  }

  async generateDeviceVerification() {
    try {
      this.isGenerateQrLoading = true;
      const result = await this.notableService.updateDeviceVerification(this.data.notable._id, {});
      this.data.notable.deviceVerification = result;
      this.data.deviceVerification = result;
    } catch (error) {
      this.error = error;
    } finally {
      this.isGenerateQrLoading = false;
    }
  }

  deleteQr() {
    this.confirmationService.confirm({
      title: 'Delete Existing QR Code?',
      actionMessage: 'Delete',
      message:
        "Are you sure you want to delete the active QR verification code? This will invalidate the notable's session.",
      onSuccess: async () => {
        try {
          this.isDeleteQrLoading = true;
          await this.notableService.deleteDeviceVerification(this.data.notable._id);
          this.data.notable.deviceVerification = null;
          this.dialogRef.close(null);
        } catch (error) {
          this.error = error;
        } finally {
          this.isDeleteQrLoading = false;
        }
      },
    });
  }
}
