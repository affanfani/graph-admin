import { Component, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { SelectOption } from 'src/app/shared/models/select-option';

@Component({
  selector: 'app-select-input',
  templateUrl: './select-input.component.html',
  styleUrls: ['./select-input.component.scss'],
})
export class SelectInputComponent implements OnInit {
  control = new FormControl('');

  @Input() items: SelectOption<any>[];
  @Input() value;
  @Input() placeholder = '';
  @Input() requiredMessage = '';
  @Input() appendTo;

  @Output() valueChange = this.control.valueChanges.pipe(
    map((item) => item?.value),
    distinctUntilChanged()
  );

  constructor() {}

  ngOnInit() {}

  ngOnChanges(changes: SimpleChanges) {
    this.control.setValue(this.items.find((i) => i.value === this.value));
  }
}
