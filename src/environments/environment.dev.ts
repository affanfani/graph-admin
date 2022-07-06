export const environment = {
  name: 'Dev',
  production: false,
  apiBaseUrl: 'http://localhost:8080/admin', // TODO: 'https://graph-nodejs.herokuapp.com/admin',
  googleRecaptcha: {
    enabled: false,
    siteKey: '6Lez8sEdAAAAAGuKecgHr6IHwHHDudHaBpEnR9MP', // Generate your application profile & (site + secret) keys at https://www.google.com/recaptcha/admin/create
  },
};
