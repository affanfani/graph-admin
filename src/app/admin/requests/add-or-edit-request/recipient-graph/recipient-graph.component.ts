import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { Pronoun,RequestForType as RequestGraphForPerson } from 'src/app/shared/models/request';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';

@UntilDestroy()
@Component({
  selector: 'app-recipient-graph',
  templateUrl: './recipient-graph.component.html',
})
export class RecipientGraphComponent implements OnInit {
  @Output() fieldChanged = new EventEmitter<void>();
  RequestGraphForPerson = RequestGraphForPerson;
  requestGraphForPersonValues = Object.values(RequestGraphForPerson);
  Pronoun = Pronoun;
  requestGraphForPronounValues = Object.values(Pronoun);
  requestGraphForPerson = RequestGraphForPerson.SOMEONE_ELSE;
  requestGraphForFirstName = undefined;
  requestGraphForToPronoun = undefined;
  requestGraphFromFirstName = undefined;
  requestGraphFromToPronoun = undefined;
  clientEmail = undefined;

  constructor(private addOrEditRequestService: AddOrEditRequestService) {}

  ngOnInit() {
    const orderForm = this.addOrEditRequestService.orderForm;
    this.requestGraphForPerson = orderForm.requestGraphForPerson;
    this.requestGraphForFirstName = orderForm.requestGraphForFirstName;
    this.requestGraphForToPronoun = orderForm.requestGraphForToPronoun;
    this.requestGraphFromFirstName = orderForm.requestGraphFromFirstName;
    this.requestGraphFromToPronoun = orderForm.requestGraphFromToPronoun;
    this.clientEmail = orderForm.userEmail;
  }

  selectTab(person: RequestGraphForPerson) {
    this.requestGraphForPerson = person;
    this.addOrEditRequestService.updateForm({ requestGraphForPerson: person });
  }

  selectGraphForToPronoun(pronoun: Pronoun) {
    this.fieldChanged.emit();
    this.requestGraphForToPronoun = pronoun;
    this.addOrEditRequestService.updateForm({ requestGraphForToPronoun: pronoun });
  }

  selectGraphFromToPronoun(pronoun: Pronoun) {
    this.fieldChanged.emit();
    this.requestGraphFromToPronoun = pronoun;
    this.addOrEditRequestService.updateForm({ requestGraphFromToPronoun: pronoun });
  }

  onBlurForFirstName() {
    // if (!this.requestGraphForFirstName || this.requestGraphForFirstName.length === 0) return;

    this.addOrEditRequestService.updateForm({ requestGraphForFirstName: this.requestGraphForFirstName });
  }

  onBlurFromFirstName() {
    // if (!this.requestGraphFromFirstName || this.requestGraphFromFirstName.length === 0) return;

    this.addOrEditRequestService.updateForm({ requestGraphFromFirstName: this.requestGraphFromFirstName });
  }

  onBlurUserEmail() {
    // if (!this.clientEmail || this.clientEmail.length === 0) return;

    this.addOrEditRequestService.updateForm({ userEmail: this.clientEmail });
  }
}
