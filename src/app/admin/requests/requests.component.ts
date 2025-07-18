import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { GraphType, OrderFlowTab, OrderFormMode, Request, RequestForType, RequestPaymentStatus, RequestStatus } from 'src/app/shared/models/request';
import { ExportService } from 'src/app/shared/services/export.service';
import { RequestService } from 'src/app/shared/services/request.service';
import { TableUtils } from 'src/app/shared/utils/table.utils';
import { AssetType } from '../../shared/models/asset';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { OverlayPictureService } from 'src/app/shared/services/overlay-picture.service';
import { DeclineReportDialogComponent } from 'src/app/shared/components/decline-report-dialog/decline-report-dialog.component';
import * as JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ErrorUtils } from 'src/app/shared/utils/error.utils';
import { BrushDefinition, Constants } from 'src/app/shared/utils/constants';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';

@UntilDestroy()
@Component({
  selector: 'app-requests',
  templateUrl: './requests.component.html',
  styleUrls: ['./requests.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class RequestsComponent extends DataTableComponent<Request> implements OnInit {
  exportLoading = false;
  downloadLoading = false;
  error: any;
  statusEntity = StatusEntity;
  sortColumnType = SortColumnType;
  displayedColumns = [
    'select',
    'orderId',
    'clientName',
    'notableName',
    'status',
    'paymentStatus',
    'isNotablePaid',
    'isPlatformPaid',
    'totalCost',
    'hasFeedback',
    'orderDate',
    'preview',
  ];
  
  // Tab configuration
  tabs = [Constants.requestTabs.finished, Constants.requestTabs.unfinished];
  activeTab = Constants.requestTabs.finished;
  
  AssetType = AssetType;
  RequestForType = RequestForType;
  RequestPaymentStatus = RequestPaymentStatus;
  GraphType = GraphType;
  RequestStatus = RequestStatus;

  paymentStatusColors = {
    [RequestPaymentStatus.REFUNDED]: 'warn',
    [RequestPaymentStatus.PENDING]: 'basic',
    [RequestPaymentStatus.PAID]: 'success',
    [RequestPaymentStatus.EXPIRED]: 'expired',
    [RequestPaymentStatus.PARTIALLY_REFUNDED]: 'info',
    [RequestPaymentStatus.WAITING_FOR_QUEUE]: 'waiting-for-queue',
    [RequestPaymentStatus.ON_HOLD]: 'on-hold',
  };

  constructor(
    private requestService: RequestService,
    private exportService: ExportService,
    private confirmationService: ConfirmationService,
    private overlayPictureService: OverlayPictureService,
    public router: Router,
    private addOrEditRequestService: AddOrEditRequestService,
    private notableService: NotableService
  ) {
    super(requestService);
  }

  async ngOnInit() {
    super.ngOnInit();

    // Initialize tab based on URL query parameter
    this.route.queryParamMap.pipe(untilDestroyed(this)).subscribe((params) => {
      const tabParam = params.get('tab');
      if (tabParam && this.tabs.includes(tabParam)) {
        this.activeTab = tabParam;
      } else {
        // Set default tab if no valid tab parameter
        this.activeTab = Constants.requestTabs.finished;
      }
    });

    this.requestService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  changeTab(tab: string) {
    this.activeTab = tab;
    
    // Clear selection when switching tabs
    this.clearSelection();
    
    // Clear expanded elements
    this.expandedElement = undefined;
    this.expandedRow = undefined;
    
    // Navigate with tab parameter and clean query params
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        tab: tab,
        start: 0,
        length: this.activeLength
      },
      queryParamsHandling: 'merge',
    });

    // Reload data for finished requests tab (unfinished requests are handled by their own component)
    if (tab === Constants.requestTabs.finished) {
      this.reloadData();
    }
  }

  isActiveTab(tab: string): boolean {
    return this.activeTab === tab;
  }

  async exportCsv() {
    try {
      this.exportLoading = true;

      const batchSize = 1000;
      const queryParams = {
        ...TableUtils.parseParams(
          this.queryParams,
          this.activePage,
          this.activeLength,
          this.activeSort,
          this.activeSortDirection
        ),
        length: batchSize,
      };

      const columns = [
        'user.fullName',
        'user.email',
        'numericId',
        'notable.fullName',
        'status',
        'price',
        'paymentStatus',
        'isNotablePaid',
        'isPlatformPaid',
        'brokerTake',
        'stripeTake',
        'platformTake',
        'notableTake',
        'createdAt',
      ];
      const headers = [
        'Client name',
        'Client email',
        'Order ID',
        'Notable Name',
        'Status',
        'Total Cost',
        'Payment Status',
        'Notable Paid',
        'Platform Paid',
        "Broker's Cut",
        "Stripe's Cut",
        "Neon Mango's Cut",
        "Notable's Cut",
        'Order date',
      ];

      await this.exportService.exportCsv<Request, RequestService>(
        this.requestService,
        { ...queryParams, start: 0 },
        'finished-orders.csv',
        {
          headers,
          columns,
          ids: this.selection?.selected || [],
        }
      );
    } catch (error) {
      this.error = error;
    } finally {
      this.exportLoading = false;
    }
  }

  async regenerateOrder() {
    const requestToRegenerate = this.selectedItems[0] || this.expandedElement;
    this.confirmationService.confirm({
      title: `Regenerate order for $0?`,
      message: `Are you sure you want to regenerate the order ${requestToRegenerate.numericId} for $0? After completing all the steps, this order will be hidden from user orders.`,
      actionMessage: 'Regenerate',
      onSuccess: async () => {
        try {
          this.isLoading = true;
          this.error = null;

          this.addOrEditRequestService.resetForm();

          const brush: BrushDefinition = Constants.brushes.find(
            (brush) => brush.name === requestToRegenerate.assets.brushType
          );

          const selectedNotable = await this.notableService.getOne(requestToRegenerate.notable._id);
          
          // Validate that the saved background still exists in the notable's backgrounds
          let validatedBackground = requestToRegenerate.background;
          if (validatedBackground && selectedNotable?.backgrounds) {
            const backgroundExists = selectedNotable.backgrounds.find(bg => bg._id === validatedBackground._id);
            if (!backgroundExists) {
              validatedBackground = undefined; // Clear invalid background
            }
          }
          
          // Validate that the saved soundtrack still exists in the notable's soundtracks
          let validatedSoundtrack = requestToRegenerate.soundtrack;
          if (validatedSoundtrack && selectedNotable?.soundtracks) {
            const soundtrackExists = selectedNotable.soundtracks.find(st => st._id === validatedSoundtrack._id);
            if (!soundtrackExists) {
              validatedSoundtrack = undefined; // Clear invalid soundtrack
            }
          }

          this.addOrEditRequestService.updateForm({
            isDesignStepComplete: true,
            isMusicStepComplete: true,
            isRecipientStepComplete: true,
            isInstructionsStepComplete: true,
            isReviewStepComplete: true,
            currentStep: OrderFlowTab.DESIGN,
            requestGraphForPerson: requestToRegenerate.for.type,
            requestGraphForFirstName: requestToRegenerate.for.name,
            requestGraphForToPronoun: requestToRegenerate.for.pronoun,
            requestGraphFromFirstName: requestToRegenerate.from?.name,
            requestGraphFromToPronoun: requestToRegenerate.from?.pronoun,
            requestGraphInstructions: requestToRegenerate.instructions,
            requestGraphIsPublicGraph: !requestToRegenerate.isPrivate,
            requestGraphFormErrors: undefined,
            setupGraphFormBackground: validatedBackground,
            setupGraphFormBrushTexture: brush,
            setupGraphFormSoundtrack: validatedSoundtrack,
            setupGraphFormSoundtrackTab: undefined,
            graphType: requestToRegenerate.graphType,
            isGift: requestToRegenerate.isGift,
            giftEmail: requestToRegenerate.giftEmail,
            createdAt: requestToRegenerate.createdAt,
            orderId: requestToRegenerate._id,
            notable: selectedNotable,
            notableId: selectedNotable._id,
            numericId: requestToRegenerate.numericId,
            userEmail: requestToRegenerate.user.email,
            mode: OrderFormMode.REGENERATE,
          });
          await this.router.navigate(['/admin/orders/add-or-edit']);
        } catch (error) {
          this.error = error;
        } finally {
          this.isLoading = false;
        }
      },
    });
  }

  async edit() {
    try {
      this.isLoading = true;
      this.addOrEditRequestService.resetForm();
      const requestToEdit = this.selectedItems[0] || this.expandedElement;
      const brush: BrushDefinition = Constants.brushes.find((brush) => brush.name === requestToEdit.assets.brushType);
      console.log('requestToEdit', requestToEdit);
      const selectedNotable = await this.notableService.getOne(requestToEdit.notable._id);
      
      // Validate that the saved background still exists in the notable's backgrounds
      let validatedBackground = requestToEdit.background;
      if (validatedBackground && selectedNotable?.backgrounds) {
        const backgroundExists = selectedNotable.backgrounds.find(bg => bg._id === validatedBackground._id);
        if (!backgroundExists) {
          validatedBackground = undefined; // Clear invalid background
        }
      }
      
      // Validate that the saved soundtrack still exists in the notable's soundtracks
      let validatedSoundtrack = requestToEdit.soundtrack;
      if (validatedSoundtrack && selectedNotable?.soundtracks) {
        const soundtrackExists = selectedNotable.soundtracks.find(st => st._id === validatedSoundtrack._id);
        if (!soundtrackExists) {
          validatedSoundtrack = undefined; // Clear invalid soundtrack
        }
      }
      
      this.addOrEditRequestService.updateForm({
        isDesignStepComplete: true,
        isMusicStepComplete: true,
        isRecipientStepComplete: true,
        isInstructionsStepComplete: true,
        isReviewStepComplete: true,
        currentStep: OrderFlowTab.DESIGN,
        requestGraphForPerson: requestToEdit.for.type,
        requestGraphForFirstName: requestToEdit.for.name,
        requestGraphForToPronoun: requestToEdit.for.pronoun,
        requestGraphFromFirstName: requestToEdit.from?.name,
        requestGraphFromToPronoun: requestToEdit.from?.pronoun,
        requestGraphInstructions: requestToEdit.instructions,
        requestGraphIsPublicGraph: !requestToEdit.isPrivate,
        requestGraphFormErrors: undefined,
        setupGraphFormBackground: validatedBackground,
        setupGraphFormBrushTexture: brush,
        setupGraphFormSoundtrack: validatedSoundtrack,
        setupGraphFormSoundtrackTab: undefined,
        setupGraphFormDataErrors: undefined,
        graphType: requestToEdit.graphType,
        hasUnsavedChanges: true,
        hasAcceptedTerms: true,
        isGift: requestToEdit.isGift,
        giftEmail: requestToEdit.giftEmail,
        createdAt: requestToEdit.createdAt,
        coupon: requestToEdit.coupon,
        orderId: requestToEdit._id,
        notable: selectedNotable,
        notableId: selectedNotable._id,
        numericId: requestToEdit.numericId,
        userEmail: requestToEdit.user.email,
        mode: OrderFormMode.EDIT,
      });
      await this.router.navigate(['/admin/orders/add-or-edit']);
    } catch (error) {
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }


  async downloadGraphs() {
    try {
      this.downloadLoading = true;
  
      const files: { blob: Blob; filename: string }[] = [];
  
      for (const item of this.selectedItems) {
        const videoUrl = item.graph?.videoUrl;
  
        if (videoUrl) {
          const response = await fetch(videoUrl);
          const blob = await response.blob();
          const filename = item.background?.name || 'video.mp4';
          files.push({ blob, filename });
        }
      }
  
      if (files.length === 1) {
        const { blob, filename } = files[0];
        saveAs(blob, filename);
      } else if (files.length > 1) {
        const zip = new JSZip();
        for (const file of files) {
          zip.file(file.filename, file.blob);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        saveAs(zipBlob, 'videos.zip');
      } else {
        this.error = 'No downloadable video files found.';
      }
    } catch (error) {
      this.error = error;
    } finally {
      this.downloadLoading = false;
    }
  }

  async refund() {
    const requestToRefund = this.selectedItems[0] || this.expandedElement;
    this.confirmationService.confirm({
      message: `Are you sure you want to refund ${requestToRefund.for.name} for ${requestToRefund.price}?`,
      actionMessage: 'Refund',
      onSuccess: async () => {
        try {
          this.isLoading = true;
          this.error = null;
          await this.requestService.refund(requestToRefund._id);
          await this.reloadData();
          this.clearSelection();
          this.expandedRow = undefined;
          this.expandedElement = undefined;
        } catch (error) {
          this.error = error;
        }
        finally{
          this.isLoading = false;
        }
      },
    });
  }

  async declineReport() {
    const requestToDecline = this.selectedItems[0] || this.expandedElement;
    this.confirmationService.confirm({
      title: 'Enter decline reason',
      message: `This will be sent to the Notable.`,
      actionMessage: 'Send',
      dialogComponent: DeclineReportDialogComponent,
      onSuccess: async (resp: string) => {
        try {
          this.isLoading = true;
          this.error = null;
          await this.requestService.updateOne(requestToDecline._id, {
            status: RequestStatus.PENDING,
            reportDeclineDescription: resp,
          });
          await this.reloadData();
          this.clearSelection();
          this.expandedRow = undefined;
          this.expandedElement = undefined;
        } catch (error) {
          this.isLoading = false;
          this.error = error;
        }
      },
    });
  }

  openPictureOverlay(imageUrl: string) {
    this.overlayPictureService.openPictureOverlay(imageUrl);
  }

  async createOrder() {
    this.addOrEditRequestService.resetForm();
    await this.router.navigate(['/admin/orders/add-or-edit']);
  }
}
