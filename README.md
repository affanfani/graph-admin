# Neon Mango Admin

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files. For running with a different configuration (dev, staging, production) use the `-c` parameter (`ng serve -c staging`).

## Documentation

Project documentation is organized in the [`docs/`](./docs/) directory:
- [Features](./docs/features/) - Feature implementation plans
- [Architecture](./docs/architecture/) - Architecture decisions and designs
- [Guides](./docs/guides/) - How-to guides and tutorials
- [Workflows](./docs/workflows/) - Process documentation

See the [Documentation Index](./docs/README.md) for a complete overview.

## Modules and pages generation

To automatically generate lazy loaded modules / pages, use the command

`ng generate module <module_name> --route <module_route> --module <parent_module>`.

Example: `ng g m user --route users -m app`

## Components and styling

The app is configured to use [Angular material](https://material.angular.io/).

For styling use the css variables defined in the `:root` section of `styles.scss`, using `var(--variable-name)` (e.g. `var(--color-primary)`).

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

## Additional components

You can install and set up [Nebular](https://akveo.github.io/nebular/) for more pre-built components. Be careful at the supported angular version. Instructions are [here](https://akveo.github.io/nebular/docs/guides/install-nebular#using-angular-cli).

## Manipulating dates

[Day.js](https://day.js.org/) is the preffered library when working with dates and date manipulation. It's already installed and comes with a wide range of helper methods (e.g. add, substract, toSeconds, toMilliseconds, etc.). Import using the following syntax:

```ts
import * as dayjs from 'dayjs';
```
