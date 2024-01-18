import { Component, OnInit } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { BackgroundTextPosition } from 'src/app/shared/models/asset';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';

@UntilDestroy()
@Component({
  selector: 'app-preview-graph',
  templateUrl: './preview-graph.component.html',
})
export class PreviewGraphComponent implements OnInit {
  BackgroundTextPosition = BackgroundTextPosition;

  constructor(public addOrEditRequestService: AddOrEditRequestService) {}

  async ngOnInit() {}
}
