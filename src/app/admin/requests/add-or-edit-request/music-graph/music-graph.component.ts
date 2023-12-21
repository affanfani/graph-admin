import { Component, OnInit } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { NotableAssetDisplayed } from 'src/app/shared/models/notable';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';

@UntilDestroy()
@Component({
  selector: 'app-music-graph',
  templateUrl: './music-graph.component.html',
})
export class MusicGraphComponent implements OnInit {
  selectedSound: NotableAssetDisplayed;

  constructor(public addOrEditRequestService: AddOrEditRequestService) {}

  async ngOnInit() {
    this.selectedSound = this.addOrEditRequestService.orderForm?.setupGraphFormSoundtrack || this.addOrEditRequestService.orderForm.notable?.soundtracks[0];
  }

  selectCategory(sound: NotableAssetDisplayed) {
    this.selectedSound = sound;
  }
}
