import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { LINKS_OVERVIEW } from '../../../../app/admin/overview/overview.component';
import { RouterUtils } from '../../utils/router.utils';
import { StringUtils } from '../../utils/string.utils';

@UntilDestroy()
@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
})
export class SearchBarComponent implements OnInit {
  @Input() showClear = true;
  searchGenericText = 'Search ';
  searchEntityText: string;

  search = new FormControl('');

  public get value() {
    return this.search.value;
  }

  constructor(private route: ActivatedRoute, private router: Router) {
    router.events.subscribe(() => {
      this.updateSearchPlaceholder();
    });
  }

  ngOnInit() {
    this.search.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged(), untilDestroyed(this))
      .subscribe((value) => this.searchChanged(value));

    this.route.queryParamMap.pipe(untilDestroyed(this)).subscribe((params) => {
      const newValue = params.get('search') || '';
      if (newValue !== this.search.value) {
        this.search.setValue(newValue);
      }
    });
    this.updateSearchPlaceholder();
  }

  updateSearchPlaceholder() {
    this.searchEntityText = StringUtils.removePlural(
      this.searchGenericText.concat(RouterUtils.getUrlHash(this.router) || LINKS_OVERVIEW[0])
    );
  }

  clear() {
    this.search.setValue('');
  }

  searchChanged(value: string) {
    if (value === '') {
      value = null;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: value,
        start: 0,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
