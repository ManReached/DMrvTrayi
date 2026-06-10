import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-contact-information-card',
  templateUrl: './contact-information-card.component.html',
  styleUrls: ['./contact-information-card.component.scss']
})
export class ContactInformationCardComponent {
  @Input() parentForm!: FormGroup;
}
