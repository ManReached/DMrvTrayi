import { Component, EventEmitter, Input, Output } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-advanced-filter-panel',
  templateUrl: './advanced-filter-panel.component.html',
  styleUrls: ['./advanced-filter-panel.component.scss'],
  animations: [
    trigger('expandCollapse', [
      state('collapsed', style({
        height: '0',
        opacity: '0',
        paddingTop: '0',
        paddingBottom: '0',
        marginTop: '0',
        overflow: 'hidden'
      })),
      state('expanded', style({
        height: '*',
        opacity: '1',
        paddingTop: '24px',
        paddingBottom: '24px',
        marginTop: '16px',
        overflow: 'visible'
      })),
      transition('collapsed <=> expanded', [
        animate('300ms cubic-bezier(0.4, 0, 0.2, 1)')
      ])
    ])
  ]
})
export class AdvancedFilterPanelComponent {
  @Input() isExpanded: boolean = false;
  @Input() hasAdvancedFilters: boolean = true;
  @Input() isAdvancedExpanded: boolean = false;

  @Output() apply = new EventEmitter<void>();
  @Output() reset = new EventEmitter<void>();
  @Output() toggleAdvanced = new EventEmitter<void>();
}
