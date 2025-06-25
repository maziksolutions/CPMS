import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidenaviRightComponent } from './sidenavi-right/sidenavi-right.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TooltipModule } from 'primeng/tooltip';
import { StrictNumberOnlyDirective } from './StrictNumberOnlyDirective';
import { TruncateWordsPipe } from './truncate-words.pipe';
import { StrictDecimalNumberDirective } from './strict-decimal-number-directive';
import { DirectivesModule } from 'src/app/directives.module';



@NgModule({
  declarations: [
    SidenaviRightComponent,
    StrictNumberOnlyDirective,
    StrictDecimalNumberDirective,
    TruncateWordsPipe,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,   
    TooltipModule,
    FormsModule, DirectivesModule, HttpClientModule
  ],
  exports: [
    SidenaviRightComponent,
    StrictNumberOnlyDirective,
    StrictDecimalNumberDirective,
    TruncateWordsPipe
  ]
})
export class CustomSharedModule { }
