import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-view-verification-officer',
  templateUrl: './view-verification-officer.component.html',
  styleUrls: ['./view-verification-officer.component.scss']
})
export class ViewVerificationOfficerComponent implements OnInit {
  public data: any;

  constructor(private modalService: NgbActiveModal) { }

  ngOnInit(): void {
  }

  modalclose() {
    this.modalService.close();
  }
}
