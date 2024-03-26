import { NgModule } from '@angular/core';
import { UppercaseDirective } from './uppercase.directive';
import { NoWhitespaceDirective } from './no-whitespace.directive';
import { charOnlyDirective } from './charOnlyDirective';
@NgModule({
  imports: [],
  declarations: [UppercaseDirective,NoWhitespaceDirective,charOnlyDirective],
  exports: [UppercaseDirective,NoWhitespaceDirective,charOnlyDirective]
})
export class DirectivesModule { }