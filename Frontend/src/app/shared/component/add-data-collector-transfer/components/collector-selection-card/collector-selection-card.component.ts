import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-collector-selection-card',
  templateUrl: './collector-selection-card.component.html',
  styleUrls: ['./collector-selection-card.component.scss']
})
export class CollectorSelectionCardComponent {
  @Input() parentForm!: FormGroup;
  @Input() dataCollectors: any[] = [];
  @Output() sourceChange = new EventEmitter<any>();
  @Output() targetChange = new EventEmitter<any>();

  onSourceChange(event: any): void {
    this.sourceChange.emit(event);
  }

  onTargetChange(event: any): void {
    this.targetChange.emit(event);
  }
}
