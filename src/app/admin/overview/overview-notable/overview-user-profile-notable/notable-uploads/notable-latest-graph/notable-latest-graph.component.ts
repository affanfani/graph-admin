import { Component, Input, OnInit } from '@angular/core';
import { Notable } from 'src/app/shared/models/notable';
import { Request } from 'src/app/shared/models/request';
import { RequestService } from 'src/app/shared/services/request.service';

@Component({
  selector: 'app-notable-latest-graph',
  templateUrl: './notable-latest-graph.component.html',
  styleUrls: ['./notable-latest-graph.component.scss'],
})
export class NotableLatestGraphComponent implements OnInit {
  @Input() user: Notable;
  latestGraph: Request;

  constructor(private requestService: RequestService) {}

  async ngOnInit() {
    this.user.graphs = (await this.requestService.getNotableRequests(this.user._id)).data;
    if (this.user.graphs?.length) {
      this.latestGraph = this.user.graphs[0];
    }
  }
}
