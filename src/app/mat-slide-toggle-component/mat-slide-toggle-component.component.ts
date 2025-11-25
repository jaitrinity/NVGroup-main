import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-mat-slide-toggle-component',
  template: `
    <mat-slide-toggle [(ngModel)]="status" (change)="onStatusChange()">
      {{ status ? 'Active' : 'Inactive' }}
    </mat-slide-toggle>
  `,
})
export class MatSlideToggleComponent {
  @Input() rowData: any;
  @Output() statusChange: EventEmitter<any> = new EventEmitter();

  // Assuming 'active' is a property in your rowData
  status: boolean = this.rowData.active;

  onStatusChange() {
    // Emit the status change event to the parent component
    this.statusChange.emit({
      rowData: this.rowData,
      newStatus: this.status,
    });
  }
}
