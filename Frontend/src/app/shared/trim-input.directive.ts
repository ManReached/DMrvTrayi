// import { Directive, EventEmitter, HostListener, Output, Self } from '@angular/core';

// @Directive({
//   selector: '[ngModel][trim]'
// })
// export class TrimInputDirective {
//   @Output() ngModelChange = new EventEmitter<any>();

//   @HostListener('input', ['$event']) onInputChange($event: KeyboardEvent) {
//     const currentValue = ($event.target as HTMLInputElement)?.value;
//     const trimmedValue = currentValue?.trim();
//     console.log('TRIM!', { currentValue, name: trimmedValue });
//     this.ngModelChange.emit(trimmedValue);
//   }
// }

import {
    Directive,
    ElementRef,
    HostListener,
    Renderer2,
    Self,
  } from '@angular/core';
  import { NgControl } from '@angular/forms';
  
  @Directive({
    selector: '[trim]',
  })
  export class TrimInputDirective {
    constructor(
      private renderer: Renderer2,
      private elementRef: ElementRef,
      @Self() private ngControl: NgControl
    ) {}
  
    @HostListener('blur')
    onBlur() {
      let value = this.elementRef.nativeElement.value;
  
      if (value) {
        value = value.trim();
        this.renderer.setProperty(this.elementRef.nativeElement, 'value', value);
        this.renderer.setAttribute(this.elementRef.nativeElement, 'value', value);
        this.ngControl.control?.patchValue(value);
      } else {
        this.renderer.setProperty(this.elementRef.nativeElement, 'value', null);
        this.ngControl.control?.patchValue(value);
      }
    }
  }
  