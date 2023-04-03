import { Component, Input } from '@angular/core';
import { Notable } from 'src/app/shared/models/notable';

@Component({
  selector: 'app-notable-brushes',
  templateUrl: './notable-brushes.component.html',
  styleUrls: ['./notable-brushes.component.scss'],
})
export class NotableBrushesComponent {
  @Input() notable: Notable;
}
