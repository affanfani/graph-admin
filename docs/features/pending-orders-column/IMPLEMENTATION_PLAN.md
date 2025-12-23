# Plan: Add Sortable "Pending Orders" Column to Notables Table

## Overview
Add a sortable column to the notables table that displays the count of pending orders for each notable. This column should only appear in the main notables overview tab (not in broker profiles, group profiles, or concierge views).

## Current State Analysis

### Existing Implementation

**Good News**: The pending orders data is already calculated and exposed in another endpoint!

- **Endpoint**: `GET /admin/notables/:id` 
- **Service Method**: `AdminNotableService.getByIdExtended(id)` (lines 149-436)
- **Frontend Usage**: Used by the notable detail page (`overview-user-profile-notable.component.ts`)
  - Component calls `notableService.getOne(id)` which hits `GET /admin/notables/:id`
  - The response includes `stats.activeRequests` which is displayed in `notable-stats.component.html`
- **Stats Calculation**: The method already:
  1. Performs a `$lookup` to the `requests` collection (lines 211-239)
  2. Groups requests by status
  3. Sets `stats.activeRequests` = count of requests with `RequestStatus.PENDING` (line 371)
  4. Also calculates `fulfilledRequests`, `declinedRequests`, `expiredRequests`

**The Problem**: The `list()` method (used by the notables table) does NOT include this stats calculation, so we need to add it there.

### Frontend
- **Component**: `notable-table.component.ts` and `notable-table.component.html`
- **Location**: `/graph-admin/src/app/shared/components/notable-table/`
- **Usage**: Used in multiple contexts:
  - Main notables overview: `overview-notable.component.html`
  - Broker profiles: `overview-user-profile-broker.component.html`
  - Group profiles: (franchise groups)
  - Concierge views: `overview-user-profile-concierge.component.html`
- **Current columns**: select, trending, firstName, email, phone, status, onboardingStatus, stripe, lastActivity, graphPrice, brokerTake, managedBy
- **Sorting mechanism**: Uses Angular Material `matSort` with `mat-sort-header` directive
- **Data source**: Notable objects from API, currently includes `stats.activeRequests` for individual notable details but NOT in list endpoint

### Backend
- **Service**: `admin-notable.service.ts` 
- **List endpoint**: `list()` method at line 34
- **Current behavior**: The `list()` method does NOT include stats in the response
- **Stats calculation**: Stats ARE already calculated in `getByIdExtended()` method (lines 149-436) which:
  - Performs a lookup to the `requests` collection (lines 211-239)
  - Groups by status to count pending, delivered, canceled, expired requests
  - Sets `stats.activeRequests` = count of requests with `RequestStatus.PENDING` (line 371)
  - **This logic already exists and works!** We should reuse it in the `list()` method
- **Existing endpoint**: `GET /admin/notables/:id` already returns `stats.activeRequests` via `getByIdExtended()`
- **Frontend usage**: The notable detail page (`overview-user-profile-notable.component.ts`) uses `notableService.getOne(id)` which calls `getByIdExtended()` and displays `notable.stats.activeRequests` in the stats component
- **Sorting**: Uses `MongoUtils.buildPaginationStages(query)` which handles `sortField` and `sortDirection` from query params

## Requirements
1. Column should only appear in the main notables overview tab
2. Column must be sortable (ascending/descending)
3. Display the count of pending orders (requests with `RequestStatus.PENDING`)
4. Show "0" or "-" when there are no pending orders
5. Column should be positioned after "Status" and before "Onboarding" for logical grouping

## Implementation Plan

### Phase 1: Backend Changes (graph-api project)

**Backend Project**: `graph-api` - This is the NestJS backend API that serves the admin panel.

**API Endpoint**: `GET /admin/notables` (handled by `AdminNotablesController.list()`)

**Service**: `AdminNotableService.list()` method processes the request and returns paginated notable data.

#### 1.1 Modify `admin-notable.service.ts` - `list()` method
**File**: `/graph-api/src/shared/services/admin/admin-notable.service.ts`

**Changes needed**:
1. Add a `$lookup` stage to aggregate pending requests count for each notable
2. Add a `$addFields` stage to include `stats.activeRequests` in the response
3. Handle sorting by `pendingOrders` or `stats.activeRequests` field

**Details**:
- **Reuse existing logic**: The `getByIdExtended()` method already has the exact lookup we need (lines 211-239). We should extract this into a reusable helper or duplicate the logic in `list()`.
- The lookup from `getByIdExtended()`:
  ```typescript
  {
    $lookup: {
      from: 'requests',
      let: { notableId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ['$notableId', '$$notableId'] },
            paymentStatus: {
              $in: [
                RequestPaymentStatus.PAID,
                RequestPaymentStatus.PARTIALLY_REFUNDED,
                RequestPaymentStatus.REFUNDED,
                RequestPaymentStatus.EXPIRED,
                RequestPaymentStatus.WAITING_FOR_QUEUE,
              ],
            },
          },
        },
        { $project: { status: 1 } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ],
      as: 'requestsStatuses',
    },
  }
  ```
- Then add `$addFields` to set `stats.activeRequests` from the grouped results (similar to lines 360-385 in `getByIdExtended()`)
- **Optimization for list**: Since we only need pending count (not all statuses), we could optimize the lookup to only count PENDING status, but for consistency with `getByIdExtended()`, we might want to include all stats

2. **Handle sorting**: Before calling `MongoUtils.buildPaginationStages()`, check if `query.sortField === 'pendingOrders'` and map it to `'stats.activeRequests'` for sorting. The sort stage needs to happen after the `$addFields` stage that creates `stats.activeRequests`.

**Considerations**:
- **Reuse existing logic**: The lookup pattern already exists in `getByIdExtended()` - we should reuse it to ensure consistency
- **Performance**: This lookup will run for all notables in the list. The same lookup is already used in `getByIdExtended()` for individual notables, so performance characteristics are known
- **Consistency**: Using the same lookup logic ensures that the count shown in the list matches what's shown on the individual notable detail page
- **Indexing**: Ensure indexes exist on `requests.notableId`, `requests.status`, and `requests.paymentStatus` for optimal performance
- **Alternative approach**: Could extract the stats calculation into a shared helper method used by both `list()` and `getByIdExtended()`

#### 1.2 Update sorting logic
**File**: `/graph-api/src/shared/services/admin/admin-notable.service.ts`

**Changes needed**:
- Before calling `MongoUtils.buildPaginationStages(query)`, check if `query.sortField === 'pendingOrders'` and map it to `'stats.activeRequests'`
- Ensure the sort field is available in the aggregation pipeline before the sort stage

### Phase 2: Frontend Changes

#### 2.1 Update Notable Model (if needed)
**File**: `/graph-admin/src/app/shared/models/notable.ts`

**Check**: Verify that `stats.activeRequests` is already defined in the Notable interface (line 104 shows `stats` object exists)

**Action**: No changes needed if `stats.activeRequests` is already part of the interface

#### 2.2 Update Notable Table Component TypeScript
**File**: `/graph-admin/src/app/shared/components/notable-table/notable-table.component.ts`

**Changes needed**:
1. Add `'pendingOrders'` to the `displayedColumns` array (after `'status'`, before `'onboardingStatus'`)
2. **IMPORTANT**: Only include this column when NOT in broker/group/concierge contexts
3. Update `getDisplayedColumnsForContext()` method to conditionally include `'pendingOrders'` only for the default notables view

**Implementation approach**:
- Check if `tableConfig` is provided and what context it's in
- Check if `showBrokerActions` or `showGroupActions` are true
- Only add `'pendingOrders'` to the columns array when in the default notables overview context

**Code location**: 
- Add to `displayedColumns` array around line 56-71
- Modify `getDisplayedColumnsForContext()` method around line 73-89

#### 2.3 Update Notable Table Component HTML Template
**File**: `/graph-admin/src/app/shared/components/notable-table/notable-table.component.html`

**Changes needed**:
1. Add a new `ng-container` with `matColumnDef="pendingOrders"` after the "status" column (around line 250)
2. Add `mat-sort-header` directive to the header cell
3. Display `row.stats?.activeRequests || 0` in the cell
4. Style appropriately (right-align numbers, handle null/undefined cases)

**Template structure**:
```html
<ng-container matColumnDef="pendingOrders">
  <th mat-header-cell *matHeaderCellDef mat-sort-header>Pending Orders</th>
  <td mat-cell *matCellDef="let row" class="cell-right">
    {{ row.stats?.activeRequests || 0 }}
  </td>
</ng-container>
```

**Position**: Insert after the "status" column definition (after line 250) and before "onboardingStatus" (before line 252)

### Phase 3: Testing Considerations

#### 3.1 Backend Testing
- Verify that the list endpoint returns `stats.activeRequests` for all notables
- Test sorting by `pendingOrders` column (ascending and descending)
- Test with notables that have 0, 1, and multiple pending orders
- Verify performance with large datasets (100+ notables)
- Ensure the count matches what's shown in individual notable detail pages

#### 3.2 Frontend Testing
- Verify column appears only in notables overview tab
- Verify column does NOT appear in:
  - Broker profile notable tables
  - Group profile notable tables  
  - Concierge views
- Test sorting functionality (click header to sort)
- Verify correct count display (including 0 values)
- Test with empty/null stats objects
- Verify column positioning (after Status, before Onboarding)

#### 3.3 Integration Testing
- Test end-to-end: load notables list, verify pending orders count, sort by column
- Verify sorting persists across pagination
- Test with filtered/searched results

## Alternative Approaches Considered

### Option A: Client-side calculation
- **Pros**: No backend changes needed
- **Cons**: Would require fetching all requests for all notables, very inefficient

### Option B: Add to all contexts
- **Pros**: Simpler implementation
- **Cons**: Doesn't meet requirement to only show in notables tab

### Option C: Use existing stats from individual notable fetches
- **Pros**: No backend changes
- **Cons**: Would require N+1 queries, very inefficient

## Decision: Backend aggregation approach
The chosen approach (Phase 1) is the most efficient and scalable solution, even though it requires backend changes.

## Files to Modify

### Backend (graph-api project)
1. `/graph-api/src/shared/services/admin/admin-notable.service.ts`
   - Modify `list()` method (around line 34)
   - Add lookup and addFields stages for pending requests count
   - Handle sorting by pendingOrders field

### Frontend (graph-admin project)
1. `/graph-admin/src/app/shared/components/notable-table/notable-table.component.ts`
   - Add `'pendingOrders'` to `displayedColumns` array
   - Update `getDisplayedColumnsForContext()` to conditionally include column

2. `/graph-admin/src/app/shared/components/notable-table/notable-table.component.html`
   - Add column definition with mat-sort-header
   - Display pending orders count

## Estimated Impact

### Performance
- **Backend**: Additional aggregation lookup per notable in list (O(n) where n = number of notables)
- **Frontend**: Minimal impact, just displaying an additional field
- **Recommendation**: Monitor performance, consider adding index on `requests.notableId` and `requests.status` if not already present

### User Experience
- **Positive**: Admins can quickly identify notables with pending orders
- **Positive**: Sortable column allows prioritizing notables with most pending orders
- **Neutral**: Additional column may require horizontal scrolling on smaller screens (mitigate with responsive design if needed)

## Next Steps
1. Review and approve this plan
2. Implement backend changes (Phase 1)
3. Test backend changes
4. Implement frontend changes (Phase 2)
5. Integration testing (Phase 3)
6. Deploy and monitor

