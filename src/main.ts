import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

import * as Sentry from '@sentry/angular';
import * as dayjs from 'dayjs';
import 'dayjs/locale/en-gb';
import { RewriteFrames } from '@sentry/integrations';
import { RELEASE_ID } from './environments/release';

dayjs.locale('en-gb');

if (environment.name !== 'Local') {
  Sentry.init({
    dsn: environment.sentryUrl,
    environment: environment.name,
    integrations: [new RewriteFrames()],
    tracesSampleRate: 0,
    release: RELEASE_ID,
  });
}

if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));
