import { Component, OnInit } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { Pronoun, RequestGraphForPerson } from 'src/app/shared/models/request';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';

@UntilDestroy()
@Component({
  selector: 'app-recipient-graph',
  templateUrl: './recipient-graph.component.html',
})
export class RecipientGraphComponent implements OnInit {
  RequestGraphForPerson = RequestGraphForPerson;
  requestGraphForPersonValues = Object.values(RequestGraphForPerson);
  Pronoun = Pronoun;
  requestGraphForPronounValues = Object.values(Pronoun);
  selectedTab = RequestGraphForPerson.SOMEONE_ELSE;
  requestGraphForFirstName = undefined;
  requestGraphForToPronoun = undefined;
  requestGraphFromFirstName = undefined;
  requestGraphFromToPronoun = undefined;

  constructor(private addOrEditRequestService: AddOrEditRequestService) {}

  async ngOnInit() {}

  selectTab(person: RequestGraphForPerson) {
    this.selectedTab = person;
    this.addOrEditRequestService.updateForm({ requestGraphForPerson: person });
  }

  selectGraphForToPronoun(pronoun: Pronoun) {
    this.requestGraphForToPronoun = pronoun;
    this.addOrEditRequestService.updateForm({ requestGraphForToPronoun: pronoun });
  }

  selectGraphFromToPronoun(pronoun: Pronoun) {
    this.requestGraphFromToPronoun = pronoun;
    this.addOrEditRequestService.updateForm({ requestGraphFromToPronoun: pronoun });
  }

  onBlurForFirstName() {
    this.addOrEditRequestService.updateForm({ requestGraphForFirstName: this.requestGraphForFirstName });
  }

  onBlurFromFirstName() {
    this.addOrEditRequestService.updateForm({ requestGraphFromFirstName: this.requestGraphFromFirstName });
  }
}
