import { Component, ViewEncapsulation } from '@angular/core';
import { VerificationService } from '../../services/verification.service';

@Component({
  selector: 'app-comments-modal',
  templateUrl: './comments-modal.component.html',
  encapsulation: ViewEncapsulation.None
})
export class CommentsModalComponent {
  constructor(public verificationService: VerificationService) {}
}
