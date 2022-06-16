import { Component, ViewEncapsulation } from '@angular/core';
import { OverviewService } from '../../../app/shared/services/overview.service';

export const LINKS_OVERVIEW = ['concierge', 'brokers', 'notables'];

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class OverviewComponent {
  displayedColumns = ['email', 'type', 'status', 'joinDate', 'actions'];
  links = [...LINKS_OVERVIEW];

  constructor(public overviewService: OverviewService) {}
}
