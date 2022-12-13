import { Component, Input } from '@angular/core';
import { Notable } from 'src/app/shared/models/notable';

@Component({
  selector: 'app-notable-stats',
  templateUrl: './notable-stats.component.html',
  styleUrls: ['./notable-stats.component.scss'],
})
export class NotableStatsComponent {
  @Input() notable: Notable;
}
