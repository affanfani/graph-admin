import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-logo',
  templateUrl: './logo.component.html',
  styleUrls: ['./logo.component.scss'],
})
export class LogoComponent implements OnInit {
  @Input() color: 'orange' | 'black' | 'white' = 'orange';
  logoSrc = '/assets/images/logo_orange.png';

  constructor() {
    this.logoSrc = '/assets/images/logo_' + this.color + '.png';
  }

  ngOnInit(): void {}
}
