export const environment = {
  name: 'Local',
  production: false,
  apiBaseUrl: 'http://localhost:8080/admin',
  googleRecaptcha: {
    enabled: false,
    siteKey: '6Lez8sEdAAAAAGuKecgHr6IHwHHDudHaBpEnR9MP', // Generate your application profile & (site + secret) keys at https://www.google.com/recaptcha/admin/create
  },
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
import 'zone.js/plugins/zone-error'; // Included with Angular CLI.
