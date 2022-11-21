import { Component, Input } from '@angular/core';
import { AssetType } from 'src/app/shared/models/asset';
import { Notable } from 'src/app/shared/models/notable';

@Component({
  selector: 'app-notable-uploads',
  templateUrl: './notable-uploads.component.html',
  styleUrls: ['./notable-uploads.component.scss'],
})
export class NotableUploadsComponent {
  @Input() notable: Notable;

  assetType = AssetType;
}
