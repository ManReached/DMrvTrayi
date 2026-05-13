import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-export-menu',
  templateUrl: './export-menu.component.html',
  styleUrls: ['./export-menu.component.scss']
})
export class ExportMenuComponent {
  @Input() label: string = 'Export';
  @Input() disabled: boolean = false;
  
  @Output() export = new EventEmitter<string>();

  onExport(type: string) {
    if (!this.disabled) {
      this.export.emit(type);
    }
  }
}
