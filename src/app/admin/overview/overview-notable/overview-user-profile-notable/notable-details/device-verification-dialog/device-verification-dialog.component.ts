import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Notable } from '../../../../../../shared/models/notable';
import { NotableService } from '../../../../../../shared/services/notable.service';

@Component({
  selector: 'app-device-verification-dialog',
  templateUrl: './device-verification-dialog.component.html',
  styleUrls: ['./device-verification-dialog.component.scss'],
})
export class DeviceVerificationDialogComponent implements OnInit {
  error: any;

  constructor(
    public dialogRef: MatDialogRef<DeviceVerificationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { deviceVerification: Notable['deviceVerification']; notableName: string }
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
}
