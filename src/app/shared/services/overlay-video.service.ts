import { Injectable } from '@angular/core';
import { NotableAsset } from '../models/notable';

@Injectable({
  providedIn: 'root',
})
export class OverlayVideoService {
  video: NotableAsset;
}
