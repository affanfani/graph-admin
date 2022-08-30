import { Component, Input } from '@angular/core';
import { UploadAssetType } from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { Notable } from 'src/app/shared/models/notable';

@Component({
  selector: 'app-notable-uploads',
  templateUrl: './notable-uploads.component.html',
  styleUrls: ['./notable-uploads.component.scss'],
})
export class NotableUploadsComponent {
  @Input() user: Notable;

  allUploadAssetType = UploadAssetType;
}
