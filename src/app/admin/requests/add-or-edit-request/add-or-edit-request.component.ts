import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy } from '@ngneat/until-destroy';
import { SuccessScreenComponent } from 'src/app/core/success-screen/success-screen.component';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { ORDER_TABS, OrderFlowTab } from 'src/app/shared/models/request';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';
import { NotableService } from 'src/app/shared/services/notable.service';

@UntilDestroy()
@Component({
  selector: 'app-add-or-edit-request',
  templateUrl: './add-or-edit-request.component.html',
  styleUrls: ['./add-or-edit-request.component.scss'],
})
export class AddOrEditRequestComponent implements OnInit {
  currentStep: OrderFlowTab = OrderFlowTab.DESIGN;
  HttpResultsScope = HttpResultsScope;
  OrderFlowTab = OrderFlowTab;
  steps = ORDER_TABS.slice(0, 6).map((item) => {
    return {
      name: item,
      isComplete: this.canGoToStep(item),
    };
  });
  selectedNotableId: string;

  constructor(public addOrEditRequestService: AddOrEditRequestService, private notableService: NotableService, public dialog: MatDialog) {}

  async ngOnInit() {}

  async selectNotable(notableId: string | undefined) {
    this.addOrEditRequestService.resetForm();

    if (!notableId) {
      return;
    }

    const selectedNotable = await this.notableService.getOne(notableId);
    this.addOrEditRequestService.updateForm({ notable: selectedNotable });
  }

  next() {
    // TODO: trigger change for step.isComplete

    let nextStep: OrderFlowTab;
    switch (this.currentStep) {
      case OrderFlowTab.DESIGN:
        nextStep = OrderFlowTab.MUSIC;
        break;
      case OrderFlowTab.MUSIC:
        nextStep = OrderFlowTab.RECIPIENT;
        break;
      case OrderFlowTab.RECIPIENT:
        nextStep = OrderFlowTab.INSTRUCTIONS;
        break;
      case OrderFlowTab.INSTRUCTIONS:
        nextStep = OrderFlowTab.REVIEW;
        break;
      default:
        nextStep = this.currentStep;
        break;
    }
    this.currentStep = nextStep;
  }

  back() {
    // TODO: trigger change for step.isComplete

    let backStep: OrderFlowTab;
    switch (this.currentStep) {
      case OrderFlowTab.PAY:
        backStep = OrderFlowTab.REVIEW;
        break;
      case OrderFlowTab.REVIEW:
        backStep = OrderFlowTab.INSTRUCTIONS;
        break;
      case OrderFlowTab.INSTRUCTIONS:
        backStep = OrderFlowTab.RECIPIENT;
        break;
      case OrderFlowTab.RECIPIENT:
        backStep = OrderFlowTab.MUSIC;
        break;
      case OrderFlowTab.MUSIC:
        backStep = OrderFlowTab.DESIGN;
        break;
      default:
        backStep = this.currentStep;
        break;
    }
    this.currentStep = backStep;
  }

  canGoToStep(jumpStep: OrderFlowTab) {
    switch (jumpStep) {
      case OrderFlowTab.DESIGN:
        return true;
      // case OrderFlowTab.MUSIC:
      //   return orderForm.isDesignStepComplete;
      // case OrderFlowTab.RECIPIENT:
      //   return orderForm.isMusicStepComplete;
      // case OrderFlowTab.INSTRUCTIONS:
      //   return orderForm.isRecipientStepComplete && orderForm.isMusicStepComplete;
      // case OrderFlowTab.REVIEW:
      //   return orderForm.isInstructionsStepComplete && orderForm.isMusicStepComplete;
      default:
        return false;
    }
  }

  placeOrder() {
    this.dialog.open(SuccessScreenComponent, {
      width: '100vw',
      height: '100vh',
      maxWidth: '100vw',
      data: {
        // TODO: set order id
        orderId: '112',
      },
    });
  }
}
