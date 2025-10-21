import {Component, ElementRef, TemplateRef, ViewChild} from '@angular/core';
import {MatDialog, MatDialogRef} from "@angular/material/dialog";
import {RequestService} from "../../services/request.service";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {FormBuilder, Validators} from "@angular/forms";
import {MatSnackBar} from "@angular/material/snack-bar";

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {

  dialogRef: MatDialogRef<any> | null = null;
  @ViewChild('freeConsultationPopup') freeConsultationPopup!: TemplateRef<ElementRef>;
  @ViewChild('thankYouPopup') thankYouPopup!: TemplateRef<ElementRef>;

  requestForm = this.fb.group({
    name: ['', Validators.required],
    phone: ['', Validators.required]
  });

  constructor(private dialog: MatDialog,
              private requestService: RequestService,
              private fb: FormBuilder,
              private _snackBar: MatSnackBar,
              ) {
  }

  openPopup(): void {
    this.dialogRef = this.dialog.open(this.freeConsultationPopup);
    this.dialogRef.backdropClick()
      .subscribe(() => {
        this.dialog.closeAll();
      });
  }

  closeModal(): void {
    this.dialogRef?.close();
  }

  sendRequest(type: string) {
    if (this.requestForm.valid && this.requestForm.value.name && this.requestForm.value.phone) {
      this.requestService.sendRequest(this.requestForm.value.name, this.requestForm.value.phone,
        type)
        .subscribe((data: DefaultResponseType) => {
          if (data.error) {
            this._snackBar.open(data.message);
            // this.showError = true;
            throw new Error(data.message);
          }

          this.requestForm.reset();
          this.dialogRef?.close();
          this.dialogRef = this.dialog.open(this.thankYouPopup);
          this.dialogRef.backdropClick()
            .subscribe(() => {
              this.dialog.closeAll();
            });
        })
    }
  }
}
