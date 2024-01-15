import { Component, Input, OnInit } from '@angular/core';
import { AssetType } from 'src/app/shared/models/asset';
import { Notable } from 'src/app/shared/models/notable';
import { Request } from 'src/app/shared/models/request';
import { RequestService } from 'src/app/shared/services/request.service';
import { AssetResponseDto } from '../../../../../shared/services/assets.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notable-latest-graph',
  templateUrl: './notable-latest-graph.component.html',
  styleUrls: ['./notable-latest-graph.component.scss'],
})
export class NotableLatestGraphComponent implements OnInit {
  @Input() user: Notable;
  latestGraph: Request;
  videoThumbnail: string;
  video: AssetResponseDto;

  constructor(private requestService: RequestService, private router:Router) {}

  async ngOnInit() {
    this.user.graphs = (await this.requestService.getNotableRequests(this.user._id)).data;
    if (this.user.graphs?.length && this.user.graphs[0].graph?.videoUrl) {
      this.latestGraph = this.user.graphs[0];
      this.video = {
        name: '',
        key: this.latestGraph.graph.videoUrl,
        type: AssetType.backgroundVideo,
        thumbnailUrl: this.latestGraph.graph?.thumbnailUrl || '',
      };
    }
  }
}
