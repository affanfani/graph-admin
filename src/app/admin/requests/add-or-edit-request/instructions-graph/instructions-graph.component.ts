import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { GraphType } from 'src/app/shared/models/request';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';

@UntilDestroy()
@Component({
  selector: 'app-instructions-graph',
  templateUrl: './instructions-graph.component.html',
})
export class InstructionsGraphComponent implements OnInit {
  @Output() fieldChanged = new EventEmitter<void>();
  GraphType = GraphType;
  selectedGraphType: GraphType = GraphType.STANDARD;
  requestGraphInstructions: string;
  requestGraphIsPublicGraph: boolean = true;

  constructor(public addOrEditRequestService: AddOrEditRequestService) {}

  ngOnInit() {
    const orderForm = this.addOrEditRequestService.orderForm;
    this.requestGraphInstructions = orderForm.requestGraphInstructions;
    this.requestGraphIsPublicGraph = orderForm.requestGraphIsPublicGraph;
    this.selectedGraphType = orderForm.graphType;
  }

  selectGraphType(graphType: GraphType) {
    this.selectedGraphType = graphType;
    this.addOrEditRequestService.updateForm({ graphType });
  }

  onBlurRequestGraphInstructions() {
    this.addOrEditRequestService.updateForm({ requestGraphInstructions: this.requestGraphInstructions });
  }

  makeGraphPublic(event: any) {
    event.preventDefault();
    event.stopPropagation();

    this.requestGraphIsPublicGraph = !this.requestGraphIsPublicGraph;
    this.addOrEditRequestService.updateForm({ requestGraphIsPublicGraph: this.requestGraphIsPublicGraph });
  }
}
