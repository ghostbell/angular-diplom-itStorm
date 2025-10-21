import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {LayoutComponent} from "./layout/layout.component";
import {HeaderComponent} from "./layout/header/header.component";
import {FooterComponent} from "./layout/footer/footer.component";
import {RouterModule} from "@angular/router";
import {MatMenuModule} from "@angular/material/menu";
import { LoaderComponent } from './components/loader/loader.component';
import {ReactiveFormsModule} from "@angular/forms";



@NgModule({
  declarations: [
    LayoutComponent,
    HeaderComponent,
    FooterComponent,
    LoaderComponent
  ],
  imports: [
    CommonModule,
    MatMenuModule,
    ReactiveFormsModule,
    RouterModule
  ],
  exports: [
    LayoutComponent,
    HeaderComponent,
    FooterComponent,
    LoaderComponent
  ]
})
export class SharedModule { }
