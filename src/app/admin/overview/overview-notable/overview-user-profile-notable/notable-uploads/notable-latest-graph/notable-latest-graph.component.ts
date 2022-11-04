import { Component, Input, OnInit } from '@angular/core';
import { Notable } from 'src/app/shared/models/notable';

@Component({
  selector: 'app-notable-latest-graph',
  templateUrl: './notable-latest-graph.component.html',
  styleUrls: ['./notable-latest-graph.component.scss'],
})
export class NotableLatestGraphComponent implements OnInit {
  @Input() user: Notable;

  constructor() {}

  ngOnInit(): void {}
}
