import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-transfer-status-card',
  templateUrl: './transfer-status-card.component.html',
  styleUrls: ['./transfer-status-card.component.scss']
})
export class TransferStatusCardComponent {
  @Input() parentForm!: FormGroup;
}
