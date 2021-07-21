import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, OnInit } from '@angular/core';
import { User } from 'src/app/shared/models/user';
import { UserService } from 'src/app/shared/services/user.service';

@Component({
  selector: 'app-demo-ordering',
  templateUrl: './demo-ordering.component.html',
  styleUrls: ['./demo-ordering.component.scss'],
})
export class DemoOrderingComponent implements OnInit {
  data: User[];
  order: any;

  error: any;
  isLoading = false;

  constructor(private userService: UserService) {}

  async ngOnInit() {
    try {
      this.isLoading = true;
      this.data = (await this.userService.getAll({ length: 10, start: 0 }))?.data ?? [];
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async saveOrder() {
    try {
      this.error = null;
      this.order = this.data.map((item, idx) => ({ _id: item._id, order: idx }));
      // save the order in db
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.data, event.previousIndex, event.currentIndex);
  }
}
