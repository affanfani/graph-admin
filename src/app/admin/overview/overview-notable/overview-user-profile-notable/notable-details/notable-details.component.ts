import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Notable, NotableStatus } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@Component({
  selector: 'app-notable-details',
  templateUrl: './notable-details.component.html',
  styleUrls: ['./notable-details.component.scss'],
})
export class NotableDetailsComponent implements OnChanges {
  @Input() user: Notable;

  error: any;
  notableStatus = NotableStatus;
  deviceSerialNumber: string;

  isEditingQr = false;
  isGenerateQrReadonly = false;
  isGenerateQrLoading = false;

  constructor(private notableService: NotableService, private toast: ToastService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (this.user) {
      this.deviceSerialNumber = this.user?.deviceVerification?.deviceSerialNumber ?? '';
      this.isGenerateQrReadonly = !!this.deviceSerialNumber;
    }
  }

  async changeUserStatus(id: string, status: NotableStatus) {
    try {
      this.error = null;
      await this.notableService.updateOne(id, { status });
      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    }
  }

  editQr() {
    this.isEditingQr = true;
    this.isGenerateQrReadonly = false;
  }

  async generateDeviceVerification() {
    try {
      this.isGenerateQrLoading = true;
      const result = await this.notableService.updateDeviceVerification(this.user._id, {
        deviceSerialNumber: this.deviceSerialNumber,
      });
      this.isEditingQr = false;
      this.isGenerateQrReadonly = true;
    } catch (error) {
      this.error = error;
    } finally {
      this.isGenerateQrLoading = false;
    }
  }
}
