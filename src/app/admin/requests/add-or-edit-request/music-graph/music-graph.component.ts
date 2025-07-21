import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { NotableAssetDisplayed } from 'src/app/shared/models/notable';
import { OrderFlowTab } from 'src/app/shared/models/request';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';

interface SetupGraphSoundtrackTab {
  tabName: string;
  soundtracks: NotableAssetDisplayed[];
}

@UntilDestroy()
@Component({
  selector: 'app-music-graph',
  templateUrl: './music-graph.component.html',
})
export class MusicGraphComponent implements OnInit {
  @Output() fieldChanged = new EventEmitter<void>();
  selectedSound: NotableAssetDisplayed | undefined;
  selectedCategory: SetupGraphSoundtrackTab;
  soundtrackTabs: SetupGraphSoundtrackTab[] = [];

  constructor(public addOrEditRequestService: AddOrEditRequestService) {}

  async ngOnInit() {
    this.soundtrackTabs = this.orderTabs();
    this.selectedCategory = this.soundtrackTabs[0];

    if (this.addOrEditRequestService.orderForm.setupGraphFormSoundtrack) {
      const savedSound = this.addOrEditRequestService.orderForm.setupGraphFormSoundtrack;

      // Check if the saved soundtrack actually exists in any of the tabs
      const foundCategory = this.soundtrackTabs.find((tab) =>
        tab.soundtracks.find((sound) => sound._id === savedSound._id)
      );

      // Only select if the soundtrack exists in the current tabs
      if (foundCategory) {
        this.selectedSound = savedSound;
        this.selectedCategory = foundCategory;
      } else {
        // Clear the saved soundtrack if it doesn't exist anymore
        this.addOrEditRequestService.updateForm({ setupGraphFormSoundtrack: undefined });
      }
    }
  }

  selectCategory(category: SetupGraphSoundtrackTab) {
    this.selectedCategory = category;
  }

  selectSound(sound: NotableAssetDisplayed) {
    this.fieldChanged.emit();
    this.selectedSound = sound;
    this.addOrEditRequestService.updateForm({ setupGraphFormSoundtrack: undefined });

    // We need to update by setTimeout, otherwise audio player does not re-render
    // It doesn't matter how much time, but 350ms is better for the eye to see the change
    setTimeout(() => {
      this.addOrEditRequestService.updateForm({ setupGraphFormSoundtrack: sound });
    }, 350);
  }

  deSelectSound() {
    this.selectedSound = undefined;
    this.addOrEditRequestService.updateForm({
      setupGraphFormSoundtrack: undefined,
      isMusicStepComplete: false,
      currentStep: OrderFlowTab.MUSIC,
    });
  }

  orderTabs() {
    const soundtracks = this.addOrEditRequestService.orderForm.notable?.soundtracks;
    const allTabs = soundtracks?.length
      ? [
          {
            tabName: StringUtils.getNotableSoundtrackTabName(this.addOrEditRequestService.orderForm.notable),
            soundtracks: soundtracks?.filter((item) => !item.soundtrackCategoryName),
          },
        ]
      : [];

    // if notable has no soundtracks assigned, hide Notable Picks tab
    if (allTabs[0]?.soundtracks?.length === 0) {
      allTabs.pop();
    }

    soundtracks?.forEach((generalItem) => {
      if (generalItem.soundtrackCategoryName) {
        const index = allTabs.findIndex((item) => item.tabName === generalItem.soundtrackCategoryName);
        if (index > -1) {
          // tab is already added, add only audios
          allTabs[index].soundtracks?.push(generalItem);
        } else {
          // add tab and audios
          allTabs.push({
            tabName: generalItem.soundtrackCategoryName,
            soundtracks: [generalItem],
          });
        }
      }
    });

    return allTabs;
  }
}
