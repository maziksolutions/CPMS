import { Pipe, PipeTransform } from "@angular/core";
import { DomSanitizer, SafeHtml } from "@angular/platform-browser";

@Pipe({
  name: 'highlight'
})
export class HighlightPipe implements PipeTransform {

  constructor(private sanitizer: DomSanitizer) { }

  transform(value: string, keyword: string): SafeHtml {
    if (!keyword || !value) return value;
    const pattern = keyword
      .replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')
      .split(' ')
      .filter(k => k)
      .join('|');
    const regex = new RegExp(`(${pattern})`, 'gi');
    const highlighted = value.replace(regex, `<span class="highlight-warning">$1</span>`);
    return this.sanitizer.bypassSecurityTrustHtml(highlighted);
  }
}