import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-rows-per-page-selector',
  templateUrl: './rows-per-page-selector.component.html',
  styleUrls: ['./rows-per-page-selector.component.scss']
})
export class RowsPerPageSelectorComponent {
  @Input() value: number = 10;
  @Input() options: number[] = [10, 20, 30, 40, 50];
  @Output() onChange = new EventEmitter<number>();

  onSelectChange(event: any) {
    const newValue = Number(event.target.value);
    this.onChange.emit(newValue);
  }
}
