import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy } from '@ngneat/until-destroy';
import { SuccessScreenComponent } from 'src/app/core/success-screen/success-screen.component';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import {
  CreateGraphRequest,
  ORDER_TABS,
  OrderFlowTab,
  OrderFormMode,
  RequestGraphForPerson,
  RequestStatus,
} from 'src/app/shared/models/request';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';
import { AdminService } from 'src/app/shared/services/admin-user.service';
import { NotableService } from 'src/app/shared/services/notable.service';
import { RequestService } from 'src/app/shared/services/request.service';
import { CustomValidators } from 'src/app/shared/utils/custom-validators';
import { ErrorUtils } from 'src/app/shared/utils/error.utils';

@UntilDestroy()
@Component({
  selector: 'app-add-or-edit-request',
  templateUrl: './add-or-edit-request.component.html',
  styleUrls: ['./add-or-edit-request.component.scss'],
})
export class AddOrEditRequestComponent implements OnInit {
  currentStep: OrderFlowTab;
  OrderFormMode = OrderFormMode;
  HttpResultsScope = HttpResultsScope;
  OrderFlowTab = OrderFlowTab;
  isLoading = false;
  selectedNotableId: string;
  fieldError: any;
  error: any;
  steps = ORDER_TABS.slice(0, 6).map((item) => {
    return {
      name: item,
      isComplete: this.canGoToStep(item),
    };
  });

  constructor(
    public addOrEditRequestService: AddOrEditRequestService,
    private notableService: NotableService,
    public dialog: MatDialog,
    private adminService: AdminService,
    private requestService: RequestService
  ) {}

  async ngOnInit() {
    this.selectedNotableId = this.addOrEditRequestService.orderForm?.notableId;
    this.currentStep = this.addOrEditRequestService.orderForm?.currentStep || OrderFlowTab.DESIGN;
  }

  async selectNotable(notableId: string | undefined) {
    this.addOrEditRequestService.resetForm();

    this.steps = ORDER_TABS.slice(0, 6).map((item) => {
      return {
        name: item,
        isComplete: false,
      };
    });

    if (!notableId) {
      return;
    }

    const selectedNotable = await this.notableService.getOne(notableId);
    this.addOrEditRequestService.updateForm({
      notable: selectedNotable,
      notableId: selectedNotable._id,
      currentStep: OrderFlowTab.DESIGN,
    });
  }

  next() {
    let nextStep: OrderFlowTab;
    switch (this.currentStep) {
      case OrderFlowTab.DESIGN:
        if (!this.addOrEditRequestService.orderForm.setupGraphFormBackground) {
          this.fieldError = 'Choose Background field is required';
          this.steps[0].isComplete = false;
          this.addOrEditRequestService.updateForm({ isDesignStepComplete: false });
          return;
        }
        if (!this.addOrEditRequestService.orderForm.setupGraphFormBrushTexture) {
          this.fieldError = 'Choose Color field is required';
          this.steps[0].isComplete = false;
          this.addOrEditRequestService.updateForm({ isDesignStepComplete: false });
          return;
        }

        this.fieldError = undefined;
        nextStep = OrderFlowTab.MUSIC;
        this.steps[0].isComplete = true;
        this.addOrEditRequestService.updateForm({ isDesignStepComplete: true });
        break;
      case OrderFlowTab.MUSIC:
        if (!this.addOrEditRequestService.orderForm.setupGraphFormSoundtrack) {
          this.fieldError = 'Choose Soundtrack field is required';
          this.steps[1].isComplete = false;
          this.addOrEditRequestService.updateForm({ isMusicStepComplete: false });
          return;
        }

        this.fieldError = undefined;
        nextStep = OrderFlowTab.RECIPIENT;
        this.steps[1].isComplete = true;
        this.addOrEditRequestService.updateForm({ isMusicStepComplete: true });
        break;
      case OrderFlowTab.RECIPIENT:
        if (this.addOrEditRequestService.orderForm.requestGraphForFirstName?.length < 1) {
          this.fieldError = 'To (first name) field is required';
          this.steps[2].isComplete = false;
          this.addOrEditRequestService.updateForm({ isRecipientStepComplete: false });
          return;
        }
        if (!this.addOrEditRequestService.orderForm.requestGraphForToPronoun) {
          this.fieldError = 'To Pronoun field is required';
          this.steps[2].isComplete = false;
          this.addOrEditRequestService.updateForm({ isRecipientStepComplete: false });
          return;
        }

        if (this.addOrEditRequestService.orderForm.requestGraphForPerson === RequestGraphForPerson.SOMEONE_ELSE) {
          if (this.addOrEditRequestService.orderForm.requestGraphFromFirstName?.length < 1) {
            this.fieldError = 'From (first name) field is required';
            this.steps[2].isComplete = false;
            this.addOrEditRequestService.updateForm({ isRecipientStepComplete: false });
            return;
          }
          if (!this.addOrEditRequestService.orderForm.requestGraphFromToPronoun) {
            this.fieldError = 'From Pronoun field is required';
            this.steps[2].isComplete = false;
            this.addOrEditRequestService.updateForm({ isRecipientStepComplete: false });
            return;
          }
        }

        if (!CustomValidators.isEmailValid(this.addOrEditRequestService.orderForm.clientEmail)) {
          this.fieldError = 'Client email field is required';
          this.steps[2].isComplete = false;
          this.addOrEditRequestService.updateForm({ isRecipientStepComplete: false });
          return;
        }

        this.fieldError = undefined;
        nextStep = OrderFlowTab.INSTRUCTIONS;
        this.steps[2].isComplete = true;
        this.addOrEditRequestService.updateForm({ isRecipientStepComplete: true });
        break;
      case OrderFlowTab.INSTRUCTIONS:
        if (this.addOrEditRequestService.orderForm.requestGraphInstructions?.length < 1) {
          this.fieldError = 'Instructions field is required';
          this.steps[3].isComplete = false;
          this.addOrEditRequestService.updateForm({ isInstructionsStepComplete: false });
          return;
        }

        this.fieldError = undefined;
        nextStep = OrderFlowTab.REVIEW;
        this.steps[3].isComplete = true;
        this.addOrEditRequestService.updateForm({ isInstructionsStepComplete: true });
        break;
      default:
        nextStep = this.currentStep;
        break;
    }
    this.currentStep = nextStep;
    this.addOrEditRequestService.updateForm({ currentStep: nextStep });
  }

  back() {
    let backStep: OrderFlowTab;
    switch (this.currentStep) {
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
    this.addOrEditRequestService.updateForm({ currentStep: backStep });
  }

  canGoToStep(jumpStep: OrderFlowTab) {
    const orderForm = this.addOrEditRequestService.orderForm;

    switch (jumpStep) {
      case OrderFlowTab.DESIGN:
        return true;
      case OrderFlowTab.MUSIC:
        return orderForm.isDesignStepComplete;
      case OrderFlowTab.RECIPIENT:
        return orderForm.isMusicStepComplete;
      case OrderFlowTab.INSTRUCTIONS:
        return orderForm.isRecipientStepComplete && orderForm.isMusicStepComplete;
      case OrderFlowTab.REVIEW:
        return orderForm.isInstructionsStepComplete && orderForm.isMusicStepComplete;
      default:
        return false;
    }
  }

  goToStep(jumpStep: OrderFlowTab) {
    if (!!this.fieldError) return;
    if (!this.canGoToStep(jumpStep)) return;

    this.currentStep = jumpStep;
    this.addOrEditRequestService.updateForm({ currentStep: jumpStep });
  }

  createRequestForApi() {
    const orderForm = this.addOrEditRequestService.orderForm;

    return {
      notableId: orderForm.notable._id.toString(),
      clientEmail: orderForm.clientEmail,
      instructions: orderForm.requestGraphInstructions,
      isPrivate: !orderForm.requestGraphIsPublicGraph,
      for: {
        type: orderForm.requestGraphForPerson,
        name: orderForm.requestGraphForFirstName,
        pronoun: orderForm.requestGraphForToPronoun,
      },
      ...(orderForm.requestGraphForPerson === RequestGraphForPerson.SOMEONE_ELSE && {
        from: {
          name: orderForm.requestGraphFromFirstName,
          pronoun: orderForm.requestGraphFromToPronoun,
        },
      }),
      assets: {
        backgroundId: orderForm.setupGraphFormBackground?._id,
        soundtrackId: orderForm.setupGraphFormSoundtrack?._id,
        brushType: orderForm.setupGraphFormBrushTexture?.name,
      },
      graphType: orderForm.graphType,
      isGift: orderForm.isGift || false,
      ...(orderForm.isGift && { giftEmail: orderForm.giftEmail }),
    } as CreateGraphRequest;
  }

  async placeOrder() {
    if (this.addOrEditRequestService.orderForm.isGift) {
      if (!CustomValidators.isEmailValid(this.addOrEditRequestService.orderForm.giftEmail)) {
        this.fieldError = `Recipient's Email field is required`;
        this.steps[4].isComplete = false;
        this.addOrEditRequestService.updateForm({ isReviewStepComplete: false });
        return;
      }
      this.fieldError = undefined;
    }

    try {
      this.isLoading = true;
      this.error = '';

      const requestForApi = this.createRequestForApi();
      const createdRequest = await this.requestService.addOne(requestForApi);
      this.addOrEditRequestService.resetForm();

      this.dialog.open(SuccessScreenComponent, {
        width: '100vw',
        height: '100vh',
        maxWidth: '100vw',
        data: {
          orderId: createdRequest._id,
          mode: OrderFormMode.ADD,
        },
      });
    } catch (error) {
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }

  async editSaveChangesOrder() {
    if (this.addOrEditRequestService.orderForm.isGift) {
      if (!CustomValidators.isEmailValid(this.addOrEditRequestService.orderForm.giftEmail)) {
        this.fieldError = `Recipient's Email field is required`;
        this.steps[4].isComplete = false;
        this.addOrEditRequestService.updateForm({ isReviewStepComplete: false });
        return;
      }
      this.fieldError = undefined;
    }

    try {
      this.isLoading = true;
      this.error = '';

      const requestForApi = this.createRequestForApi();
      const updatedRequest = await this.requestService.updateOne(
        this.addOrEditRequestService.orderForm.orderId,
        requestForApi
      );
      this.addOrEditRequestService.resetForm();

      this.dialog.open(SuccessScreenComponent, {
        width: '100vw',
        height: '100vh',
        maxWidth: '100vw',
        data: {
          orderId: updatedRequest._id,
          mode: OrderFormMode.EDIT,
        },
      });
    } catch (error) {
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }

  async regenerateOrder() {
    if (this.addOrEditRequestService.orderForm.isGift) {
      if (!CustomValidators.isEmailValid(this.addOrEditRequestService.orderForm.giftEmail)) {
        this.fieldError = `Recipient's Email field is required`;
        this.steps[4].isComplete = false;
        this.addOrEditRequestService.updateForm({ isReviewStepComplete: false });
        return;
      }
      this.fieldError = undefined;
    }

    try {
      this.isLoading = true;
      this.error = '';

      const requestForApi = this.createRequestForApi();
      const createdRequest = await this.requestService.addOne(requestForApi);
      const hiddenPreviousRequest = await this.requestService.updateOne(
        this.addOrEditRequestService.orderForm.orderId,
        { status: RequestStatus.HIDDEN }
      );
      this.addOrEditRequestService.resetForm();

      this.dialog.open(SuccessScreenComponent, {
        width: '100vw',
        height: '100vh',
        maxWidth: '100vw',
        data: {
          orderId: createdRequest._id,
          mode: OrderFormMode.REGENERATE,
        },
      });
    } catch (error) {
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }
}
