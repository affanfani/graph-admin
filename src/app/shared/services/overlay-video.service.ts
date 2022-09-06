import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { NotableAsset } from '../models/notable';

@Injectable({
  providedIn: 'root',
})
export class OverlayVideoService {
  private dataChangedSubject: Subject<boolean> = new Subject<boolean>();

  video: NotableAsset;

  public dataChanged$(): Observable<boolean> {
    return this.dataChangedSubject.asObservable();
  }

  updateVideo(video: NotableAsset) {
    this.video = video;
    this.dataChangedSubject.next(true);
  }
}
