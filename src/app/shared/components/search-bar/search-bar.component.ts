import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@UntilDestroy()
@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
})
export class SearchBarComponent implements OnInit {
  @Input() border = false;
  @Input() showClear = true;

  search = new FormControl('');
  start: string;

  public get value() {
    return this.search.value;
  }

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.search.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged(), untilDestroyed(this))
      .subscribe((value) => this.searchChanged(value));

    this.route.queryParamMap.pipe(untilDestroyed(this)).subscribe((params) => {
      this.search.setValue(params.get('search'));
      this.start = params.get('start');
    });
  }

  clear() {
    this.search.setValue('');
  }

  async searchChanged(value: string) {
    if (value === '') {
      value = null;
    }
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: value,
        start: this.start && this.start !== '0' ? 0 : null,
      },
      queryParamsHandling: 'merge',
    });
  }
}
