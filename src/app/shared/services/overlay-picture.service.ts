import { Overlay } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { Injectable } from '@angular/core';
import { AssetResponseDto } from './assets.service';
import { PictureOverlayComponent } from '../components/picture-overlay/picture-overlay.component';

@Injectable({
  providedIn: 'root',
})
export class OverlayPictureService {
  imageUrl: string;

  constructor(private overlay: Overlay) {}

  public openPictureOverlay(imageUrl: string) {
    this.imageUrl = imageUrl;
    const overlayRef = this.overlay.create({
      scrollStrategy: this.overlay.scrollStrategies.block(),
      backdropClass: 'backdropBackground',
    });
    const componentPortal = new ComponentPortal(PictureOverlayComponent);
    const openedRef = overlayRef.attach(componentPortal);
    openedRef.instance.closePanel.subscribe(() => overlayRef.detach());
  }
}
