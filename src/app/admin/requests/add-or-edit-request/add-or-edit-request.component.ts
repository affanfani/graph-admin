import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy } from '@ngneat/until-destroy';
import { SuccessScreenComponent } from 'src/app/core/success-screen/success-screen.component';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { UpdateSummaryDialogComponent } from 'src/app/shared/components/update-summary-dialog/update-summary-dialog.component';
import { ORDER_TABS, OrderFlowTab, OrderFormMode, RequestStatus } from 'src/app/shared/models/request';
import { CreateGraphRequest, RequestForType } from 'src/app/shared/models/request';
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
  error: any;
  fieldError:any;
  fieldErrors: { [key: string]: string } = {};

  steps = ORDER_TABS.slice(0, 6).map((item) => {
    return {
      name: item,
      isComplete: this.canGoToStep(item),
    };
  });
  constructor(public addOrEditRequestService: AddOrEditRequestService, private notableService: NotableService, public dialog: MatDialog, private adminService: AdminService, private requestService: RequestService) {}
  async ngOnInit() {
    console.log(this.addOrEditRequestService.orderForm)
    this.selectedNotableId = this.addOrEditRequestService.orderForm?.notableId;
    this.currentStep = this.addOrEditRequestService.orderForm?.currentStep || OrderFlowTab.DESIGN;
    console.log("IsLoading",this.isLoading)
    console.log("orderForm",this.addOrEditRequestService.orderForm)
    console.log("notableId",this.selectedNotableId)
    if (!this.selectedNotableId) {
      await this.selectNotable(this.selectedNotableId);
    }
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
    this.addOrEditRequestService.updateForm({ notable: selectedNotable, notableId: selectedNotable._id });
  }
  next() {

    if (!this.validateFieldsForCurrentStep()) {
      console.log("fieldErrors",Object.keys(this.fieldErrors) || {})
      const errorFiled = Object.keys(this.fieldErrors)?.map((key)=> key)
      this.error = this.fieldErrors[errorFiled[0]]
      return;
    }
    // TODO: trigger change for step.isComplete
    let nextStep: OrderFlowTab;
    switch (this.currentStep) {
      case OrderFlowTab.DESIGN:
        nextStep = OrderFlowTab.MUSIC;
        this.steps[0].isComplete = true;
        this.addOrEditRequestService.updateForm({ isDesignStepComplete: true });
        break;
      case OrderFlowTab.MUSIC:
        nextStep = OrderFlowTab.RECIPIENT;
        this.steps[1].isComplete = true;
        this.addOrEditRequestService.updateForm({ isMusicStepComplete: true });
        break;
      case OrderFlowTab.RECIPIENT:
        nextStep = OrderFlowTab.INSTRUCTIONS;
        this.steps[2].isComplete = true;
        this.addOrEditRequestService.updateForm({ isRecipientStepComplete: true });
        break;
      case OrderFlowTab.INSTRUCTIONS:
        nextStep = OrderFlowTab.REVIEW;
        this.steps[3].isComplete = true;
        this.addOrEditRequestService.updateForm({ isInstructionsStepComplete: true });
        break;
      default:
        nextStep = this.currentStep;
        break;
    }
    this.fieldErrors = {}
    this.error =""
    this.currentStep = nextStep;
    this.addOrEditRequestService.updateForm({ currentStep: nextStep });
  }
  back() {
    // TODO: trigger change for step.isComplete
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

  validateFieldsForCurrentStep(): boolean {
    this.fieldErrors = {};
    const form = this.addOrEditRequestService.orderForm;
  
    switch (this.currentStep) {
      case OrderFlowTab.DESIGN: {
        if (!form.setupGraphFormBackground) {
          this.fieldErrors['setupGraphFormBackground'] = 'Please select a background.';
        }
        if (!form.setupGraphFormBrushTexture) {
          this.fieldErrors['setupGraphFormBrushTexture'] = 'Please select a brush texture.';
        }
        break;
      }
  
      case OrderFlowTab.MUSIC: {
        if (!form.setupGraphFormSoundtrack) {
          this.fieldErrors['setupGraphFormSoundtrack'] = 'Please select a soundtrack.';
        }
        break;
      }
  
      case OrderFlowTab.RECIPIENT: {
        console.log(form)
        if (!form.requestGraphForFirstName) {
          this.fieldErrors['requestGraphForFirstName'] = 'Recipient first name is required.';
        }
        if (!form.requestGraphForToPronoun) {
          this.fieldErrors['requestGraphForToPronoun'] = 'Recipient pronoun is required.';
        }
        if (!form.requestGraphFromFirstName && form.requestGraphForPerson === RequestForType.SOMEONE_ELSE ) {
          this.fieldErrors['requestGraphFromFirstName'] = 'Sender first name is required.';
        }
        if (!form.requestGraphFromToPronoun && form.requestGraphForPerson === RequestForType.SOMEONE_ELSE) {
          this.fieldErrors['requestGraphFromToPronoun'] = 'Sender pronoun is required.';
        }
        if (!form.userEmail) {
          this.fieldErrors['userEmail'] = 'Your email is required.';
        }
        break;
      }
  
      case OrderFlowTab.INSTRUCTIONS: {
        if (!form.requestGraphInstructions || form.requestGraphInstructions.trim().length < 4) {
          this.fieldErrors['requestGraphInstructions'] = 'Instructions must be at least 4 characters long.';
        }
        break;
      }
    }
  
    return Object.keys(this.fieldErrors).length === 0;
  }

  clearFieldError() {
    console.log("here")
    this.fieldErrors = {}
    this.error =""
  }
  

  
  goToStep(jumpStep: OrderFlowTab) {
    if (!this.canGoToStep(jumpStep)) return;
    this.currentStep = jumpStep;
    this.addOrEditRequestService.updateForm({ currentStep: jumpStep });
  }
  createRequestForApi() {
    const orderForm = this.addOrEditRequestService.orderForm;
    return {
      notableId: orderForm.notable._id.toString(),
      userEmail: orderForm.userEmail,
      instructions: orderForm.requestGraphInstructions,
      isPrivate: !orderForm.requestGraphIsPublicGraph,
      for: {
        type: orderForm.requestGraphForPerson,
        name: orderForm.requestGraphForFirstName,
        pronoun: orderForm.requestGraphForToPronoun,
      },
      ...(orderForm.requestGraphForPerson === RequestForType.SOMEONE_ELSE && {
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
    try {
      this.isLoading = true;
      this.error = '';
      const requestForApi = this.createRequestForApi();
      const createdRequest = await this.requestService.addOne(requestForApi);
      this.dialog.open(UpdateSummaryDialogComponent, {
        data: {
          message: 'Order Created Successfully!'
        }
      });    
    } catch (error) {
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }

  getChangedFields(original: any, updated: any): any {
    const changes: any = {};
    for (const key in updated) {
      const originalValue = original?.[key];
      const updatedValue = updated[key];
  
      if (typeof updatedValue === 'object' && updatedValue !== null && !Array.isArray(updatedValue)) {
        const nestedChanges = this.getChangedFields(originalValue || {}, updatedValue);
        if (Object.keys(nestedChanges).length > 0) {
          changes[key] = nestedChanges;
        }
      } else if (updatedValue !== originalValue) {
        changes[key] = updatedValue;
      }
    }
    return changes;
  }
  
  async editSaveChangesOrder() {
    try {
      this.isLoading = true;
      this.error = '';
      const requestForApi = this.createRequestForApi();
      
      const updatedRequest = await this.requestService.updateOne(this.addOrEditRequestService.orderForm.orderId, requestForApi);
      const updatedFields = requestForApi; // You can customize this to only show changed fields
      this.dialog.open(UpdateSummaryDialogComponent, {
        data: { updatedFields }
      });
      // this.dialog.open(SuccessScreenComponent, {
      //   width: '100vw',
      //   height: '100vh',
      //   maxWidth: '100vw',
      //   data: {
      //     orderId: updatedRequest._id,
      //     mode: OrderFormMode.EDIT,
      //   },
      // });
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
        this.error = `Recipient's Email field is required`;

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
        { status: RequestStatus.EXPIRED }
      );
      this.addOrEditRequestService.resetForm();

      this.dialog.open(UpdateSummaryDialogComponent, {
        data: {
          message: 'Order Regenrated Successfully!'
        }
      });      
    } catch (error) {
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }
  
}