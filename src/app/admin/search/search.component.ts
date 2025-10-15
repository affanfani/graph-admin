import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { User } from 'src/app/shared/models/user';
import { Request } from 'src/app/shared/models/request';
import { Graph } from 'src/app/shared/models/graph';
import { RequestService } from 'src/app/shared/services/request.service';
import { UserService } from 'src/app/shared/services/user.service';
import { environment } from 'src/environments/environment';

export interface SearchResult {
  user?: User | any; // Allow partial user data from requests
  userGroups?: UserGroup[]; // For account carousel
  requests?: Request[]; // For order carousel
  graphs?: Graph[];
}

export interface UserGroup {
  user: User | any;
  requests: Request[];
}

export interface SelectedOrder {
  request: Request;
  graphs: Graph[];
}

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit {
  searchForm: FormGroup;
  searchResults: SearchResult = {};
  isLoading = false;
  hasSearched = false;
  
  // Account carousel properties
  selectedUserGroup: UserGroup | null = null;
  currentUserIndex = 0;
  
  // Order carousel properties
  selectedOrder: SelectedOrder | null = null;
  currentOrderIndex = 0;

  constructor(
    private fb: FormBuilder,
    private requestService: RequestService,
    private userService: UserService
  ) {
    this.searchForm = this.fb.group({
      searchQuery: ['', [Validators.required, Validators.minLength(2)]],
    });
  }

  ngOnInit() {
    // Remove real-time search - we'll use submit button instead
  }

  onSearchSubmit() {
    const query = this.searchForm.get('searchQuery')?.value;
    if (!query || query.length < 2) {
      return;
    }

    this.isLoading = true;
    this.performSearch(query).subscribe((results) => {
      console.log('Search results received:', results);
      this.searchResults = results;
      this.isLoading = false;
      this.hasSearched = true;
      
      // Auto-select first user group if available
      if (results.userGroups && results.userGroups.length > 0) {
        console.log('Auto-selecting first user group:', results.userGroups[0]);
        this.selectUserGroup(results.userGroups[0], 0);
      } else {
        this.selectedUserGroup = null;
        this.currentUserIndex = 0;
        this.selectedOrder = null;
        this.currentOrderIndex = 0;
      }
    });
  }

  private performSearch(query: string): Observable<SearchResult> {
    if (!query || query.length < 2) {
      return of({});
    }

    console.log('performSearch - query:', query);
    console.log('performSearch - isEmail:', this.isEmail(query));
    console.log('performSearch - isNumericId:', this.isNumericId(query));

    // Always try to search for requests first with fuzzy matching
    // This will work for names, partial emails, order numbers, etc.
    console.log('performSearch - using fuzzy search for requests');
    return this.fuzzySearch(query);
  }

  private isEmail(query: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const result = emailRegex.test(query);
    console.log('isEmail check:', query, '->', result);
    return result;
  }

  private isNumericId(query: string): boolean {
    // NumericId format: typically alphanumeric with specific pattern
    return /^[A-Z0-9-]+$/i.test(query);
  }


  private searchByEmail(email: string): Observable<SearchResult> {
    return new Observable((observer) => {
      // Search for requests directly using the email - this will find all requests for that email
      this.requestService.search(email).then((requests) => {
        console.log('Email search - requests found:', requests.length, requests);
        if (requests.length > 0) {
          // Get the user from the first request (they should all be from the same user)
          const user = requests[0].user;
          console.log('Email search - returning all requests:', requests.length);
          observer.next({
            user,
            requests: requests, // Use ALL requests from the API
            graphs: this.extractGraphsFromRequests(requests),
          });
          observer.complete();
        } else {
          // If no requests found, try to find the user directly
          this.userService.search(email).then((users) => {
            console.log('Email search - users found:', users.length, users);
            if (users.length > 0) {
              observer.next({
                user: users[0],
                requests: [],
                graphs: [],
              });
            } else {
              observer.next({});
            }
            observer.complete();
          }).catch(() => {
            observer.next({});
            observer.complete();
          });
        }
      }).catch((error) => {
        console.error('Email search error:', error);
        observer.next({});
        observer.complete();
      });
    });
  }

  private searchByOrderNumber(numericId: string): Observable<SearchResult> {
    return new Observable((observer) => {
      // Use the existing search endpoint with numericId as search query
      this.requestService.search(numericId).then((requests) => {
        if (requests.length > 0) {
          const request = requests[0];
          // The request already contains user and notable data from the API
          observer.next({
            user: request.user,
            requests: [request],
            graphs: request.graphId ? [{ _id: request.graphId } as Graph] : [],
          });
          observer.complete();
        } else {
          observer.next({});
          observer.complete();
        }
      }).catch(() => {
        observer.next({});
        observer.complete();
      });
    });
  }


  private fuzzySearch(query: string): Observable<SearchResult> {
    return new Observable((observer) => {
      // Search for requests with fuzzy matching - this will find all orders
      this.requestService.search(query).then((requests) => {
        console.log('Fuzzy search - requests found:', requests.length, requests);
        // Debug the first request to see what data we're getting
        if (requests.length > 0) {
          console.log('First request data:', requests[0]);
          console.log('First request graphShortId:', requests[0].graphShortId);
          console.log('First request notable:', requests[0].notable);
          console.log('First request notable handle:', requests[0].notable?.handle);
        }
        if (requests.length > 0) {
          // Group requests by user to create account carousel
          const userGroups = this.groupRequestsByUser(requests);
          console.log('Fuzzy search - user groups:', userGroups.length);
          
          observer.next({
            userGroups: userGroups,
            requests: requests, // All requests for the selected user
            graphs: this.extractGraphsFromRequests(requests),
          });
          observer.complete();
        } else {
          // If no requests found, try to find users
          this.userService.search(query).then((users) => {
            console.log('Fuzzy search - users found:', users.length, users);
            if (users.length > 0) {
              observer.next({
                userGroups: users.map(user => ({ user, requests: [] })),
                requests: [],
                graphs: [],
              });
              observer.complete();
            } else {
              observer.next({});
              observer.complete();
            }
          }).catch(() => {
            observer.next({});
            observer.complete();
          });
        }
      }).catch((error) => {
        console.error('Fuzzy search error:', error);
        observer.next({});
        observer.complete();
      });
    });
  }

  private groupRequestsByUser(requests: Request[]): any[] {
    const userMap = new Map();
    
    requests.forEach(request => {
      const userId = request.user._id;
      if (!userMap.has(userId)) {
        userMap.set(userId, {
          user: request.user,
          requests: []
        });
      }
      userMap.get(userId).requests.push(request);
    });
    
    return Array.from(userMap.values());
  }

  private getUserRequests(userId: string): Promise<Request[]> {
    // Get all requests for a specific user by searching for the user's email or name
    // This is a workaround since we don't have a direct endpoint for user requests
    return this.requestService.search(userId);
  }


  private extractGraphsFromRequests(requests: Request[]): Graph[] {
    return requests
      .filter((request) => request.graphId)
      .map((request) => ({ _id: request.graphId } as Graph));
  }

  private async getGraphsForRequest(request: Request): Promise<Graph[]> {
    // Use the graph data that's already available in the request
    if (request.graph && request.graphId) {
      return [request.graph as Graph];
    }
    
    // If no graph data is available, return empty array
    return [];
  }

  onSearch() {
    const query = this.searchForm.get('searchQuery')?.value;
    if (query && query.length >= 2) {
      this.performSearch(query).subscribe((results) => {
        this.searchResults = results;
        this.hasSearched = true;
        
        // Auto-select first order if available
        if (results.requests && results.requests.length > 0) {
          this.selectOrder(results.requests[0], 0);
        } else {
          this.selectedOrder = null;
          this.currentOrderIndex = 0;
        }
      });
    }
  }

  clearSearch() {
    this.searchForm.get('searchQuery')?.setValue('');
    this.searchResults = {};
    this.hasSearched = false;
    this.selectedOrder = null;
    this.currentOrderIndex = 0;
  }

  // Account carousel methods
  selectUserGroup(userGroup: UserGroup, index: number) {
    this.currentUserIndex = index;
    this.selectedUserGroup = userGroup;
    
    // Auto-select first order of the selected user
    if (userGroup.requests && userGroup.requests.length > 0) {
      this.selectOrder(userGroup.requests[0], 0);
    } else {
      this.selectedOrder = null;
      this.currentOrderIndex = 0;
    }
  }

  nextUser() {
    if (this.searchResults.userGroups && this.currentUserIndex < this.searchResults.userGroups.length - 1) {
      this.currentUserIndex++;
      this.selectUserGroup(this.searchResults.userGroups[this.currentUserIndex], this.currentUserIndex);
    }
  }

  previousUser() {
    if (this.currentUserIndex > 0) {
      this.currentUserIndex--;
      this.selectUserGroup(this.searchResults.userGroups[this.currentUserIndex], this.currentUserIndex);
    }
  }

  get canGoToNextUser(): boolean {
    return this.searchResults.userGroups ? this.currentUserIndex < this.searchResults.userGroups.length - 1 : false;
  }

  get canGoToPreviousUser(): boolean {
    return this.currentUserIndex > 0;
  }

  // Order carousel methods
  async selectOrder(request: Request, index: number) {
    this.currentOrderIndex = index;
    const graphs = await this.getGraphsForRequest(request);
    this.selectedOrder = {
      request,
      graphs: graphs
    };
  }

  async nextOrder() {
    if (this.selectedUserGroup && this.selectedUserGroup.requests && this.currentOrderIndex < this.selectedUserGroup.requests.length - 1) {
      this.currentOrderIndex++;
      await this.selectOrder(this.selectedUserGroup.requests[this.currentOrderIndex], this.currentOrderIndex);
    }
  }

  async previousOrder() {
    if (this.currentOrderIndex > 0 && this.selectedUserGroup && this.selectedUserGroup.requests) {
      this.currentOrderIndex--;
      await this.selectOrder(this.selectedUserGroup.requests[this.currentOrderIndex], this.currentOrderIndex);
    }
  }

  get hasUserGroups(): boolean {
    return !!(this.searchResults.userGroups && this.searchResults.userGroups.length > 0);
  }

  get hasOrders(): boolean {
    return !!(this.selectedUserGroup && this.selectedUserGroup.requests && this.selectedUserGroup.requests.length > 0);
  }

  get canGoNext(): boolean {
    return !!(this.selectedUserGroup && this.selectedUserGroup.requests && this.currentOrderIndex < this.selectedUserGroup.requests.length - 1);
  }

  get canGoPrevious(): boolean {
    return this.currentOrderIndex > 0;
  }

  // Graph-related methods
  openGraphVideo(graph: Graph) {
    if (graph.videoUrl) {
      window.open(graph.videoUrl, '_blank');
    }
  }

  getRatingStars(rating: number): boolean[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= rating);
    }
    return stars;
  }

  getGraphShortUrl(graph: Graph, request: Request): string {
    console.log('getGraphShortUrl - request:', request);
    console.log('getGraphShortUrl - request.graphShortId:', request.graphShortId);
    console.log('getGraphShortUrl - request.notable:', request.notable);
    console.log('getGraphShortUrl - request.notable?.handle:', request.notable?.handle);
    
    if (!request.graphShortId || !request.notable?.handle) {
      console.log('getGraphShortUrl - missing data, returning empty string');
      return '';
    }
    
    // Get consumer URL from environment
    const consumerUrl = environment.consumerUrl || 'http://localhost:3000';
    const url = `${consumerUrl}/${request.notable.handle}/graphs/${request.graphShortId}`;
    console.log('getGraphShortUrl - generated URL:', url);
    return url;
  }
}
