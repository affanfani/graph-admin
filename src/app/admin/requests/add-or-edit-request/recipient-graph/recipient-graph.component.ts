import { Component, OnInit } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';

@UntilDestroy()
@Component({
  selector: 'app-recipient-graph',
  templateUrl: './recipient-graph.component.html',
})
export class RecipientGraphComponent implements OnInit {
  constructor(private addOrEditRequestService: AddOrEditRequestService) {}

  async ngOnInit() {}
}
