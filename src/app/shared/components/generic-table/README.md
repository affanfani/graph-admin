# Generic Table Component

A highly configurable, reusable table component that can handle different data types and unique actions across all overview tables through a configuration-driven approach.

## Features

- ✅ **Configuration-Driven**: Define table behavior through configuration objects
- ✅ **Type-Safe**: Full TypeScript support with generics
- ✅ **Custom Actions**: Each table can have unique actions via handlers
- ✅ **Custom Renderers**: Special column types via template switching
- ✅ **Consistent UX**: Same look and feel across all tables
- ✅ **Easy Maintenance**: Changes in one place affect all tables
- ✅ **Extensible**: Easy to add new table types or actions
- ✅ **Responsive**: Mobile-friendly design
- ✅ **Accessible**: Built with accessibility in mind

## Quick Start

### 1. Basic Usage

```typescript
import { createTableConfig } from './generic-table-configs';

@Component({
  template: `
    <app-generic-table
      [config]="tableConfig"
      [data]="data"
      [isLoading]="isLoading"
      (actionExecuted)="onActionExecuted($event)"
    ></app-generic-table>
  `
})
export class MyComponent {
  tableConfig = createTableConfig('concierges', this.adminService);
  
  onActionExecuted(event: TableActionEvent<Admin>) {
    console.log('Action executed:', event);
  }
}
```

### 2. Custom Configuration

```typescript
import { createCustomConfig } from './generic-table-configs';

const customConfig = createCustomConfig({
  columns: [
    { key: 'name', label: 'Name', type: 'text', sortable: true },
    { key: 'status', label: 'Status', type: 'badge', sortable: true }
  ],
  actions: [
    {
      type: 'single',
      label: 'Edit',
      icon: 'edit',
      handler: (items) => this.editItem(items[0])
    }
  ],
  features: {
    selection: true,
    pagination: true,
    sorting: true,
    filtering: false,
    addButton: true,
    search: true
  }
}, this.myService);
```

## Configuration Options

### Column Configuration

```typescript
interface ColumnConfig<T> {
  key: keyof T;                    // Property key from your data model
  label: string;                   // Display label
  type: 'text' | 'badge' | 'avatar' | 'date' | 'number' | 'custom';
  sortable?: boolean;              // Enable sorting
  filterable?: boolean;            // Enable filtering
  customRenderer?: string;         // Custom renderer type
  width?: string;                  // Column width
  align?: 'left' | 'center' | 'right';
  hidden?: boolean;                // Hide column
}
```

### Action Configuration

```typescript
interface ActionConfig<T> {
  type: 'single' | 'bulk' | 'both';  // When to show action
  label: string;                      // Button label
  icon?: string;                      // Material icon name
  color?: 'primary' | 'accent' | 'warn';
  condition?: (item: T) => boolean;   // Show condition
  handler: (items: T[], context?: ActionContext<T>) => void;
  requiresConfirmation?: boolean;     // Show confirmation dialog
  confirmationMessage?: string;       // Custom confirmation message
  disabled?: boolean;                 // Disable action
  tooltip?: string;                   // Tooltip text
}
```

### Features Configuration

```typescript
interface TableFeatures {
  selection: boolean;      // Enable row selection
  pagination: boolean;     // Enable pagination
  sorting: boolean;        // Enable column sorting
  filtering: boolean;      // Enable column filtering
  addButton: boolean;      // Show add button
  search: boolean;         // Enable search
  export?: boolean;        // Enable export (future)
  refresh?: boolean;       // Show refresh button
}
```

## Predefined Configurations

The component comes with predefined configurations for common table types:

- `createConciergesConfig()` - Concierges overview table
- `createBrokersConfig()` - Brokers overview table
- `createNotablesConfig()` - Notables overview table
- `createCustomersConfig()` - Customers overview table
- `createApplicantsConfig()` - Applicants overview table
- `createSuperadminsConfig()` - Superadmins overview table

## Custom Renderers

The component supports custom renderers for special column types:

### Available Renderers

- `trendingToggle` - Toggle switch for trending status
- `brokerBadge` - Badge showing broker assignment
- `comingFromRenderer` - Avatar with name for "coming from" data
- `statusBadge` - Status badge with color coding
- `avatarWithName` - Avatar with name display
- `dateWithTime` - Date with time formatting
- `numberWithCurrency` - Number with currency formatting
- `booleanToggle` - Generic boolean toggle

### Using Custom Renderers

```typescript
{
  key: 'isTrending',
  label: 'Trending',
  type: 'custom',
  customRenderer: 'trendingToggle'
}
```

## Events

The component emits the following events:

- `actionExecuted` - When an action is executed
- `selectionChanged` - When row selection changes
- `sortChanged` - When sorting changes
- `filterChanged` - When filtering changes
- `pageChanged` - When pagination changes
- `searchChanged` - When search term changes
- `refreshRequested` - When refresh is requested

## Styling

The component uses CSS classes that can be customized:

- `.table-wrapper` - Main table container
- `.table-selection` - Selection bar
- `.action-button` - Action buttons
- `.user-image` - Avatar with name display
- `.cell-right` - Right-aligned cells

## Migration Guide

### From Existing Tables

1. **Identify your table type** (concierges, brokers, notables, etc.)
2. **Use the predefined configuration** or create a custom one
3. **Override action handlers** with your existing logic
4. **Handle events** from the table component
5. **Test thoroughly** before removing old implementation

### Example Migration

**Before:**
```html
<!-- Custom table implementation -->
<table mat-table [dataSource]="data">
  <ng-container matColumnDef="firstName">
    <th mat-header-cell *matHeaderCellDef>Name</th>
    <td mat-cell *matCellDef="let row">{{ row.firstName }}</td>
  </ng-container>
  <!-- ... more columns ... -->
</table>
```

**After:**
```html
<!-- Generic table component -->
<app-generic-table
  [config]="tableConfig"
  [data]="data"
  (actionExecuted)="onActionExecuted($event)"
></app-generic-table>
```

```typescript
// In component
tableConfig = createTableConfig('concierges', this.adminService);
```

## Best Practices

1. **Use predefined configurations** when possible
2. **Override action handlers** with your business logic
3. **Handle all events** appropriately
4. **Test thoroughly** after migration
5. **Keep configurations simple** and focused
6. **Use custom renderers** for special column types
7. **Leverage TypeScript** for type safety

## Troubleshooting

### Common Issues

1. **Actions not working**: Make sure you're overriding the action handlers
2. **Columns not displaying**: Check your column configuration
3. **Styling issues**: Verify CSS classes are available
4. **Type errors**: Ensure your data model matches the configuration

### Debug Tips

1. **Check console logs** for action execution
2. **Verify configuration** is properly set
3. **Test with simple data** first
4. **Use browser dev tools** to inspect the DOM

## Future Enhancements

- [ ] Export functionality
- [ ] Advanced filtering
- [ ] Column resizing
- [ ] Drag and drop
- [ ] Virtual scrolling
- [ ] More custom renderers
- [ ] Theme customization
- [ ] Accessibility improvements

## Contributing

When adding new features:

1. **Update interfaces** in `generic-table-config.interface.ts`
2. **Add new renderers** to the template
3. **Update documentation** in this README
4. **Add examples** to `generic-table-usage-examples.ts`
5. **Test thoroughly** across different table types
