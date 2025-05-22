import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[DecimalNumber]'
})

export class StrictDecimalNumberDirective {

  // Updated regex to support decimals
  private regex: RegExp = new RegExp('^[0-9]*([.][0-9]{0,2})?$');
  private specialKeys: Array<string> = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab', 'Delete'];

  constructor(private elementRef: ElementRef) { }

  /**
   * Keyboard action - restricts the input to numbers and only one decimal point
   * @param event 
   */
  @HostListener('keydown', ['$event']) onKeyDown(event: KeyboardEvent) {
    // Allow special keys (Backspace, Arrow keys, etc.)
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }

    const inputValue: string = this.elementRef.nativeElement.value.concat(event.key);

    // Check if input matches the regex for valid decimal or number
    if (inputValue && !String(inputValue).match(this.regex)) {
      event.preventDefault();
    }

    return;
  }

  /**
   * Copy-Paste action - ensures pasted value is also valid decimal or number
   * @param event 
   */
  @HostListener('paste', ['$event']) onPaste(event: { originalEvent: any; preventDefault: () => void; }) {
    const clipboardData = (event.originalEvent || event).clipboardData.getData('text/plain');
    if (clipboardData) {
      const regEx = new RegExp('^[0-9]*([.][0-9]{0,2})?$');
      if (!regEx.test(clipboardData)) {
        event.preventDefault();
      }
    }
    return;
  }
}
