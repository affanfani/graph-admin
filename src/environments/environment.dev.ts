export const environment = {
  name: 'Dev',
  production: false,
  apiBaseUrl: 'http://graph-api-dev.eba-m3vnewcb.us-east-1.elasticbeanstalk.com/admin', // API url
  sentryUrl: 'https://90fe768c6fda40dcb3156b096fe04428@o4504445942759424.ingest.sentry.io/4504445952851968',
  googleRecaptcha: {
    enabled: false,
    siteKey: '', // Generate your application profile & (site + secret) keys at https://www.google.com/recaptcha/admin/create
  },
};
