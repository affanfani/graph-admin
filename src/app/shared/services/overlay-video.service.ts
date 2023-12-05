import { Overlay } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { Injectable } from '@angular/core';
import { ImageVideoOverlayComponent } from '../components/image-video-overlay/image-video-overlay.component';

@Injectable({
  providedIn: 'root',
})
export class ImageVideoOverlayService {
  url: string;
  type: 'image' | 'video';

  constructor(private overlay: Overlay) {}

  public openOverlay(url: string, type: 'image' | 'video') {
    this.url = url;
    this.type = type;
    const overlayRef = this.overlay.create({
      scrollStrategy: this.overlay.scrollStrategies.block(),
      backdropClass: 'backdropBackground',
    });
    const componentPortal = new ComponentPortal(ImageVideoOverlayComponent);
    const openedRef = overlayRef.attach(componentPortal);
    openedRef.instance.closePanel.subscribe(() => overlayRef.detach());
  }
}
