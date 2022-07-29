import { Component, Input } from '@angular/core';
import { Notable, NotableStatus } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@Component({
  selector: 'app-notable-details',
  templateUrl: './notable-details.component.html',
  styleUrls: ['./notable-details.component.scss'],
})
export class NotableDetailsComponent {
  error: any;
  notableStatuses = { ...NotableStatus };

  @Input() user: Notable;

  constructor(private notableService: NotableService, private toast: ToastService) {}

  async changeUserStatus(id: string, status: NotableStatus) {
    try {
      this.error = null;
      await this.notableService.updateOne(id, { status });
      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    }
  }
}
