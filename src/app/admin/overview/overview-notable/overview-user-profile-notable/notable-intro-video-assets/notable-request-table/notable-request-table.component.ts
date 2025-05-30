import { Component, Injectable, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import {
  GraphType,
  Request,
  RequestForType,
  RequestPaymentStatus,
  RequestStatus,
} from 'src/app/shared/models/request';
import { RequestService } from 'src/app/shared/services/request.service';
import { AssetStatus, AssetType } from 'src/app/shared/models/asset';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { OverlayPictureService } from 'src/app/shared/services/overlay-picture.service';
import { MatDialogRef } from '@angular/material/dialog';
import { NotableService } from 'src/app/shared/services/notable.service';
import { Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { AssetResponseDto } from 'src/app/shared/services/assets.service';
import { Notable } from 'src/app/shared/models/notable';


@UntilDestroy()
@Component({
  selector: 'app-requests',
  templateUrl: './notable-request-table.component.html',
  styleUrls: ['./notable-request-table.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
@Injectable({
  providedIn: 'root',
})
export class NotableRequestComponent extends DataTableComponent<Request> implements OnInit {
  exportLoading = false;
  error: any;
  statusEntity = StatusEntity;
  sortColumnType = SortColumnType;
  displayedColumns = [
    'select',
    'orderId',
    'clientName',
    'orderDate',
    'preview',
  ];
  AssetType = AssetType;
  RequestForType = RequestForType;
  RequestPaymentStatus = RequestPaymentStatus;
  GraphType = GraphType;
  RequestStatus = RequestStatus;
  isFirstVideo:boolean;
  selectedRow: any = null;

  topAsset: AssetResponseDto;

  constructor(
    private requestService: RequestService,
    private overlayPictureService: OverlayPictureService,
    private dialogRef: MatDialogRef<NotableRequestComponent>,
    private notableService:NotableService,
    @Inject(MAT_DIALOG_DATA) public dialogData: any 
  ) {
    super(requestService);
    
  }

  override async ngOnInit(): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParamsHandling: 'merge',
    });
  
    super.ngOnInit();
    await this.reloadData();

    const introVideoKey = this.dialogData?.notable?.introVideoKey;
    const key = this.dialogData.notable?.introVideoAssets?.firstIntroVideoUrl
    const thumbnailUrl =
      this.dialogData.notable?.introVideoAssets?.firstIntroVideoThumbnailUrl

    if (key && thumbnailUrl) {
      this.topAsset = {
        key,
        thumbnailUrl,
        status: AssetStatus.SHOWING,
        type: AssetType.backgroundVideo,
      };
    }

    if (this.data && this.data.length > 0) {
      // Try to find the one with matching graph.videoKey
      
      const matchIndex = this.data.findIndex(
        req => req.graph?.videoKey && req.graph.videoKey === introVideoKey
      );
  
      
      
      if (matchIndex > -1) {
        const [matchingRequest] = this.data.splice(matchIndex, 1);
        if(matchingRequest.graph.videoKey===this.dialogData.notable.introVideoAssets.firstIntroVideoKey)
        {
          this.isFirstVideo=true;
          return;
        }
        this.data.unshift(matchingRequest);
        this.selectedRow = matchingRequest;
        this.setExpandedRow(matchingRequest);
      } else {
        // Fallback to selecting the first item if no match found
        this.selectedRow = this.data[0];
      }
    }
  }
  
  public override async fetchData(params: TableQueryParams): Promise<PagedResponse<Request>> {
    
    const notableId = this.dialogData?.notable?._id;
    
    if (!notableId) {
      throw new Error('Missing notableId in dialog data');
    }
    const result = await this.requestService.getNotableRequests(notableId,params);
    return result;
  }


  onSelectRow(row: Request): void {
    this.selectedRow = {
      notableId: row.notableId,
      assets:{
        introVideoKey: row.graph.videoKey,
        introVideoThumbnailKey:row.graph.thumbnailKey,
        graphId:row.graph._id
      }
    };
  }

  resetToOriginal() {
    this.selectedRow = {
      notableId: this.dialogData.notable._id,
      assets:{
        introVideoKey: this.dialogData.notable.introVideoAssets.firstIntroVideoKey,
        introVideoThumbnailKey: this.dialogData.notable.introVideoAssets.firstIntroVideoThumbnailKey,
        introVideoMuxPlaybackId: this.dialogData.notable.introVideoMuxPlaybackId,
        introVideoMuxPlaybackPolicy: this.dialogData.notable.introVideoMuxPlaybackPolicy,
        introVideoMuxPlaybackStatus: this.dialogData.notable.introVideoMuxPlaybackStatus,
      }
    };
    this.notableService.updateOne(this.selectedRow.notableId,{...this.selectedRow.assets})
    this.dialogRef.close();

  }

  assignSelected() {
    this.notableService.updateOne(this.selectedRow.notableId, { ...this.selectedRow.assets});
    this.isFirstVideo=false;
    this.dialogRef.close();
  }
  
  openPictureOverlay(imageUrl: string): void {
    this.overlayPictureService.openPictureOverlay(imageUrl);
  }

  setExpandedRow(row: Request): void {
    if (this.expandedRow?._id === row._id) {
      this.expandedRow = undefined;
      this.expandedElement = undefined;
    } else {
      this.expandedRow = row;
    }
  }
  onClose(): void {
    this.dialogRef.close();
  }
}
