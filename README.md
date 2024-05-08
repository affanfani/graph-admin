# Neon Mango Admin

## Description

This project contains the frontend and functionality for the Neon Mango Admin panel. It is built using Angular 13 and Angular Material and Tailwind CSS and it is designed to be used with the Neon Mango API.

## First time setup

1. Install [Node.js](https://nodejs.org/en/download/)
2. Install Angular CLI by running `npm install -g @angular/cli`
3. Install dependencies by running `npm install`
4. Run the app by running `npm run dev` for a dev server. The app will automatically navigate to `http://localhost:4200/` and reload if you change any of the source files. For running with a different configuration (dev, staging, production) you can run the commands `npm run staging`, `npm run production` or use the `-c` parameter (`ng serve -c staging` or `ng serve -c production`).

## Project structure

The project is structured in modules and pages. Each module contains a set of pages and components. The modules are lazy loaded and the pages are loaded inside the modules.

Below is the project structure:

```
.
├── scripts
└── src
    ├── app
    │   ├── admin
    │   │   ├── assets
    │   │   │   ├── assets-backgrounds
    │   │   │   ├── assets-intro-outro-videos
    │   │   │   ├── assets-soundtracks
    │   │   │   └── video-upload-dialog
    │   │   ├── consumer-homepage
    │   │   ├── coupons
    │   │   ├── dashboard
    │   │   │   ├── dashboard-broker
    │   │   │   ├── dashboard-concierge
    │   │   │   └── dashboard-super-admin
    │   │   ├── overview
    │   │   │   ├── overview-applicants
    │   │   │   ├── overview-broker
    │   │   │   │   └── overview-user-profile-broker
    │   │   │   ├── overview-concierge
    │   │   │   │   └── overview-user-profile-concierge
    │   │   │   ├── overview-customers
    │   │   │   └── overview-notable
    │   │   │       ├── add-or-edit-notable
    │   │   │       ├── overview-user-profile-notable
    │   │   │       │   ├── notable-assets
    │   │   │       │   ├── notable-brushes
    │   │   │       │   ├── notable-details
    │   │   │       │   │   └── device-verification-dialog
    │   │   │       │   ├── notable-intro-video-assets
    │   │   │       │   ├── notable-latest-graph
    │   │   │       │   ├── notable-select-asset-dialog
    │   │   │       │   ├── notable-stats
    │   │   │       │   └── notable-verification-pictures
    │   │   │       └── register-notable
    │   │   ├── requests
    │   │   │   └── add-or-edit-request
    │   │   │       ├── design-graph
    │   │   │       ├── instructions-graph
    │   │   │       ├── music-graph
    │   │   │       ├── preview-graph
    │   │   │       ├── recipient-graph
    │   │   │       └── review-graph
    │   │   └── users
    │   ├── core
    │   │   ├── change-email
    │   │   ├── forgot-password
    │   │   ├── join-business
    │   │   ├── login
    │   │   ├── reset-password
    │   │   ├── sidenav
    │   │   ├── success-screen
    │   │   └── toolbar
    │   └── shared
    │       ├── components
    │       │   ├── add-admin-dialog
    │       │   ├── add-or-edit-coupon-dialog
    │       │   ├── asset
    │       │   ├── asset-preview
    │       │   ├── avatar
    │       │   ├── back
    │       │   ├── background-intro-outro-picker
    │       │   ├── background-intro-outro-picker-dialog
    │       │   ├── background-upload-dialog
    │       │   ├── badge
    │       │   ├── confirmation-dialog
    │       │   ├── custom-tooltip
    │       │   ├── date-filter
    │       │   ├── date-input
    │       │   ├── date-range-filter
    │       │   ├── decline-report-dialog
    │       │   ├── edit-admin-dialog
    │       │   ├── edit-soundtracks-categories-dialog
    │       │   ├── emoji-input
    │       │   ├── error
    │       │   ├── filter-by-applicant-role
    │       │   ├── filter-by-applicant-type
    │       │   ├── filter-by-applicant-work-before
    │       │   ├── filter-by-platform
    │       │   ├── filters
    │       │   ├── image-preview
    │       │   ├── image-video-overlay
    │       │   ├── input-error
    │       │   ├── item-selection-text
    │       │   ├── logo
    │       │   ├── more-actions
    │       │   ├── more-actions-applicants
    │       │   ├── more-actions-assets
    │       │   ├── notable-table
    │       │   ├── password-constraints
    │       │   ├── picture-overlay
    │       │   ├── profile-dialog
    │       │   ├── query-filters
    │       │   ├── search-bar
    │       │   ├── select-filter
    │       │   ├── select-http-filter
    │       │   ├── select-http-input
    │       │   ├── select-soundtrack-category-header
    │       │   ├── sort-by-boolean-field
    │       │   ├── sort-by-column-name
    │       │   ├── sort-by-soundtrack-category
    │       │   ├── sort-by-status
    │       │   ├── track-record
    │       │   ├── upload
    │       │   ├── upload-asset
    │       │   ├── upload-assets-dialog
    │       │   ├── video-preview
    │       │   └── view-as-banner
    │       ├── directives
    │       ├── guards
    │       ├── models
    │       ├── pipes
    │       ├── services
    │       └── utils
    ├── assets
    │   ├── fonts
    │   │   └── fontello
    │   └── images
    │       ├── brushes
    │       ├── icons
    │       └── textures
    ├── environments
    └── styles
        └── components
```

The main logic of the application is found inside app folder. Here we will find the admin module, the core module and the shared module.

- The admin module contains all the pages and components of the app.
- The core module contains the login, register, forgot password, reset password and other core pages.
- The shared module contains all the shared components, directives, guards, models, pipes, services and utils.

Below you will find a brief explanation of each directory:

- `scripts`: This directory contains scripts that are used for tasks like database migrations, seeding, etc.

- `src`: This is the source directory where the main application code resides. It includes:
  - `app`: Contains the main application logic, divided into different modules.
    - `admin`: Contains the logic for the admin part of the application.
      - `assets`: Contains the logic for handling assets in the admin part.
    - `consumer-homepage`: Contains the logic for the consumer homepage.
    - `coupons`: Contains the logic for handling coupons.
    - `dashboard`: Contains the logic for the dashboard, divided into different roles.
    - `overview`: Contains the logic for the overview, divided into different roles.
    - `requests`: Contains the logic for handling requests.
    - `users`: Contains the logic for handling users.
  - `core`: Contains the core functionality of the application, such as login, password reset, etc.
  - `shared`: Contains shared components, directives, guards, models, pipes, services, and utilities.
- `assets`: Contains static assets like fonts and images.
- `environments`: Contains configuration files for different environments (e.g., development, production).
- `styles`: Contains global CSS styles, including component-specific styles.

## Modules and pages generation

To automatically generate lazy loaded modules / pages, use the command

`ng generate module <module_name> --route <module_route> --module <parent_module>`.

Example: `ng g m user --route users -m app`

## Components and styling

The design of the application is based on the design system provided in the [Figma file](https://www.figma.com/file/VvKWkUiOt1RIk3YS2qCUEd/Graph-W.---Admin?type=design&node-id=8488-25575&mode=design&t=fdf6FofAskp4aPWE-0). The design system includes colors, typography, spacing, and other design elements that are used consistently throughout the application.

After October 2023, we are using Tailwind class names for styling and responsive styling and this is the recommended way to do it now. Use tailwind.config.js file to add custom styles and colors.

Below you will find information on how to use Angular material and the old styling system that should be used only for legacy code.

Until October 2023, the app mainly was configured to use [Angular material](https://material.angular.io/).

For styling with Angular material use the css variables defined in the `:root` section of `styles.scss`, using `var(--variable-name)` (e.g. `var(--color-primary)`).

For writing responsive css use the [include-media](https://github.com/eduardoboucas/include-media) package by importing it:

```scss
@import 'include-media';
```

and using it as

```scss
@include media('<tablet') {
  // Your scss
}
```

You need to import it in every file you want to use `@include media()`. Read more about the options [here](https://github.com/eduardoboucas/include-media).

On the dashbord there are also included a few example of common css layouts using [grid layout](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Grid_Layout).

Useful css helpers:

- `.hidden` - hides the element using display: none
- `.bg-primary, .bg-warn, .bg-info, .bg-success` - background color helpers
- `.cell-center, .cell-right` - table cell alignment
- `.columns-1, ..., .columns-12` - column layout using grid

## General code guidelines

- Do not use promises `.then`, `.catch`, use `async` and `await` for better code readability.
- If you need to use `.subscribe` and the observable emits only one value (for example a HTTP call), use `.pipe(take(1))` before `.subscribe()` to automatically unsubscribe the subscription after it emits the first value.
- If using a subscription with multiple values emitted use the `@UntilDestroy()` decorator on the component and `.pipe(untilDestroyed(this))` to handle unsubscribe without manually unsubscribing in ngOnDestroy.

## Custom components

You can customize most custom components. Check the dashboard for a list of custom components.

The upload component supports any file extension and has a number of parameters for customization. It can resize photos up to a maximum dimension in pixels (if you don't want this, just modify the `@Input() resize = true` parameter to `false` or pass the value directly such as `<app-upload [resize]="false"></app-upload>`)

The input components work with `[(ngModel)]` and have a set of default inputs: `required`, `readonly`, `disabled`. For writing more custom inputs extend the `AbstractInputComponent` and use the property `value` (check for example `DateInputComponent`).

For table filters use `<app-filters>`. If you don't use any filters just leave the content empty (`<app-filters></app-filters>`). If you don't want a search bar pass `[includeSearch]="false"`. Check more options in each component file.

The `[appLoading]` directive works on most html elements, including buttons.

## Manipulating dates

[Day.js](https://day.js.org/) is the preffered library when working with dates and date manipulation. It's already installed and comes with a wide range of helper methods (e.g. add, substract, toSeconds, toMilliseconds, etc.). Import using the following syntax:

```ts
import * as dayjs from 'dayjs';
```

## Deploy steps

We are using Bitbucket pipelines. Note the `bitbucket-pipelines.yml` file in the root of the project. This file contains the configuration for the pipeline.

### Deploy for dev environment

In order to deploy the application for dev environment, follow these steps:

- `merge` dev pull requests
- go to Bitbucket dashboard, open the Pipelines tab, run the pipeline for `dev` environment
- check everything is good on dev.domain.com

### Deploy for staging environment

In order to deploy the application for staging environment, follow these steps:

- `merge` staging pull requests
- go to Bitbucket dashboard, open the Pipelines tab, run the pipeline for `staging` environment
- check everything is good on staging.domain.com
- `git checkout staging`
- `git pull origin staging`
- `npm run release -- --release-as 0.0.0` (note: desired version)
- `push` changes with `git push --follow-tags origin staging`

Then, on `dev` branch

- `git checkout dev`
- `git pull origin staging`
- `git push origin dev`

### Deploy for production environment

In order to deploy the application for production environment, follow these steps:

- `merge` staging branch into production
- go to Bitbucket dashboard, open the Pipelines tab, run the pipeline for `production` environment
- check everything is good on domain.com

## Improving readme file

If you have any suggestions on how to improve this readme file, please open a pull request with your changes.
