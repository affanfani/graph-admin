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

  async ngOnInit() {}

  selectBackground(bg: NotableAssetDisplayed) {
    this.fieldChanged.emit();
    this.addOrEditRequestService.updateForm({ setupGraphFormBackground: bg });
  }

  selectBrushTexture(brush: BrushDefinition) {
    this.fieldChanged.emit();
    this.addOrEditRequestService.updateForm({ setupGraphFormBrushTexture: brush });
  }
}
