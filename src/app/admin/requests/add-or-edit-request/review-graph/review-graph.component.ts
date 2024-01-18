import { Component, OnInit } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { OrderFlowTab } from 'src/app/shared/models/request';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';

@UntilDestroy()
@Component({
  selector: 'app-review-graph',
  templateUrl: './review-graph.component.html',
})
export class ReviewGraphComponent implements OnInit {
  isGift: boolean = false;
  giftEmail: string;

  constructor(public addOrEditRequestService: AddOrEditRequestService) {}

  ngOnInit() {
    const orderForm = this.addOrEditRequestService.orderForm;
    this.isGift = orderForm.isGift;
    this.giftEmail = orderForm.giftEmail;
  }

  sendToSomeoneElse(event: any) {
    event.preventDefault();
    event.stopPropagation();

    this.isGift = !this.isGift;
    this.addOrEditRequestService.updateForm({ isGift: this.isGift });
  }

  onBlurGiftEmail() {
    this.addOrEditRequestService.updateForm({ giftEmail: this.giftEmail });
  }
}
