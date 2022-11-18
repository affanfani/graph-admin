import { Component, Input, OnInit } from '@angular/core';
import { AssetType } from 'src/app/shared/models/asset';
import { Notable, NotableAsset } from 'src/app/shared/models/notable';
import { Request } from 'src/app/shared/models/request';
import { OverlayVideoService } from 'src/app/shared/services/overlay-video.service';
import { RequestService } from 'src/app/shared/services/request.service';

@Component({
  selector: 'app-notable-latest-graph',
  templateUrl: './notable-latest-graph.component.html',
  styleUrls: ['./notable-latest-graph.component.scss'],
})
export class NotableLatestGraphComponent implements OnInit {
  @Input() user: Notable;
  latestGraph: Request;
  isLoading = false;
  videoThumbnail: string;

  constructor(private requestService: RequestService, private overlayVideoService: OverlayVideoService) {}

  async ngOnInit() {
    this.user.graphs = (await this.requestService.getNotableRequests(this.user._id)).data;
    if (this.user.graphs?.length) {
      this.latestGraph = this.user.graphs[0];
    }
  }

  playVideo() {
    const video: NotableAsset = {
      key: this.latestGraph.graph.videoUrl,
      type: AssetType.video,
      thumbnailUrl: this.latestGraph.graph?.thumbnailUrl || '',
    };
    this.overlayVideoService.openVideoOverlay(video);
  }
}
