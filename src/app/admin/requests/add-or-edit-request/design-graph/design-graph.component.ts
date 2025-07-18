import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { AssetType } from 'src/app/shared/models/asset';
import { NotableAssetDisplayed } from 'src/app/shared/models/notable';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';
import { BrushDefinition, Constants } from 'src/app/shared/utils/constants';

@UntilDestroy()
@Component({
  selector: 'app-design-graph',
  templateUrl: './design-graph.component.html',
})
export class DesignGraphComponent implements OnInit {
  @Output() fieldChanged = new EventEmitter<void>();
  brushes = Constants.brushes;

  constructor(public addOrEditRequestService: AddOrEditRequestService) {}

  async ngOnInit() {
    // Validate that the saved background actually exists in the notable's backgrounds
    if (this.addOrEditRequestService.orderForm.setupGraphFormBackground) {
      const savedBackground = this.addOrEditRequestService.orderForm.setupGraphFormBackground;
      const notableBackgrounds = this.addOrEditRequestService.orderForm.notable?.backgrounds || [];
      
      // Check if the saved background exists in the current notable's backgrounds
      const backgroundExists = notableBackgrounds.find(bg => bg._id === savedBackground._id);
      
      // If background doesn't exist, clear it but keep showing all backgrounds
      if (!backgroundExists) {
        this.addOrEditRequestService.updateForm({ setupGraphFormBackground: undefined });
      }
    }

    // Validate that the saved brush texture actually exists in the available brushes
    if (this.addOrEditRequestService.orderForm.setupGraphFormBrushTexture) {
      const savedBrush = this.addOrEditRequestService.orderForm.setupGraphFormBrushTexture;
      
      // Check if the saved brush exists in the current brushes
      const brushExists = this.brushes.find(brush => brush._id === savedBrush._id || brush.name === savedBrush.name);
      
      // If brush doesn't exist, clear it but keep showing all brushes
      if (!brushExists) {
        this.addOrEditRequestService.updateForm({ setupGraphFormBrushTexture: undefined });
      }
    }
  }

  selectBackground(bg: NotableAssetDisplayed) {
    this.fieldChanged.emit();
    this.addOrEditRequestService.updateForm({ setupGraphFormBackground: bg });
  }

  selectBrushTexture(brush: BrushDefinition) {
    this.fieldChanged.emit();
    this.addOrEditRequestService.updateForm({ setupGraphFormBrushTexture: brush });
  }
}
