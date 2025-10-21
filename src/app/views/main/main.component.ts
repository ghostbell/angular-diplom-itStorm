import {AfterViewInit, Component, ElementRef, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {OwlOptions} from "ngx-owl-carousel-o";
import {MatDialog, MatDialogRef} from "@angular/material/dialog";
import {ServicesType} from "../../../types/services.type";
import {ServicesEnum} from "../../../types/services.enum";
import {FormBuilder, Validators} from "@angular/forms";
import {RequestService} from "../../shared/services/request.service";
import {DefaultResponseType} from "../../../types/default-response.type";
import {MatSnackBar} from "@angular/material/snack-bar";
import {ArticleType} from "../../../types/article.type";
import {ArticleService} from "../../shared/services/article.service";
import {LoginResponseType} from "../../../types/login-response.type";
import {HttpErrorResponse} from "@angular/common/http";
import {environment} from "../../../environments/environment";

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit, AfterViewInit {

  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    margin: 12,
    dots: true,
    navSpeed: 700,
    navText: ['', ''],
    items: 1,
    nav: false
  }

  customReviewsOptions: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    margin: 25,
    dots: false,
    navSpeed: 700,
    navText: ['', ''],
    items: 3,
    nav: false
  }

  dialogRef: MatDialogRef<any> | null = null;
  // dialogSuccessRef: MatDialogRef<any> | null = null;
  // dialogRequestServiceRef: MatDialogRef<any> | null = null;
  // dialogConsultationRef: MatDialogRef<any> | null = null;
  @ViewChild('thankYouPopup') thankYouPopup!: TemplateRef<ElementRef>;
  @ViewChild('serviceRequestPopup') serviceRequestPopup!: TemplateRef<ElementRef>;
  @ViewChild('consultationPopup') consultationPopup!: TemplateRef<ElementRef>;

  chosenService: string = '';
  servicesEnum = ServicesEnum;
  services: ServicesType[] = [
    {
      serviceName: this.servicesEnum.createSite,
      serviceNameRus: 'Создание сайтов',
    },
    {
      serviceName: this.servicesEnum.promotion,
      serviceNameRus: 'Продвижение',
    },
    {
      serviceName: this.servicesEnum.advertising,
      serviceNameRus: 'Реклама',
    },
    {
      serviceName: this.servicesEnum.copywriting,
      serviceNameRus: 'Копирайтинг',
    },
  ];
  otherServices: ServicesType[] = [];
  showServicesList: boolean = false;

  requestForm = this.fb.group({
    name: ['', Validators.required],
    phone: ['', Validators.required]
  });
  showError: boolean = false;

  popularArticles: ArticleType[] = [];
  serverStaticPath: string = environment.serverStaticPath;

  constructor(private dialog: MatDialog,
              private fb: FormBuilder,
              private requestService: RequestService,
              private _snackBar: MatSnackBar,
              private articleService: ArticleService
              ) {
  }

  ngOnInit() {
    this.articleService.getPopularArticles()
      .subscribe({
        next: (data: DefaultResponseType | ArticleType[]) => {
          let error = null;
          if ((data as DefaultResponseType).error !== undefined) {
            error = (data as DefaultResponseType).message;
          }

          const popularArticlesResponse = data as ArticleType[];
          if (!popularArticlesResponse || popularArticlesResponse.length === 0) {
            error = 'Ошибка при получении популярных статей';
          }

          if (error) {
            this._snackBar.open(error);
            throw new Error(error);
          }

          this.popularArticles = popularArticlesResponse;
        },
        error: (errorResponse: HttpErrorResponse) => {
          if (errorResponse.error && errorResponse.error.message) {
            this._snackBar.open(errorResponse.error.message);
          } else {
            this._snackBar.open('Ошибка регистрации');
          }
        }
      });
  }

  closeModal(): void {
    this.showServicesList = false;
    this.dialogRef?.close();
  }

  ngAfterViewInit(): void {
    // this.dialogRef = this.dialog.open(this.thankYouPopup);
    // this.dialogRef.backdropClick()
    //   .subscribe(() => {
    //     this.dialog.closeAll();
    //   });

    // this.dialogRef = this.dialog.open(this.consultationPopup);
    // this.dialogRef.backdropClick()
    //   .subscribe(() => {
    //     this.dialog.closeAll();
    //   });
  }

  changeService(service: string): void {
    let chosenService = this.services.find(item => item.serviceName === service);
    if (chosenService) {
      this.chosenService = chosenService.serviceNameRus;
      this.otherServices = this.services.filter(item => item.serviceName !== chosenService?.serviceName);
    }
    this.showServicesList = false;
  }

  orderService(service: string): void {
    this.changeService(service);

    this.dialogRef = this.dialog.open(this.serviceRequestPopup);
    this.dialogRef.backdropClick()
      .subscribe(() => {
        this.showServicesList = false;
        this.dialog.closeAll();
      });
  }

  toggleShowServicesList(): void {
    this.showServicesList = !this.showServicesList;
  }

  sendRequest(type: string) {
    if (this.requestForm.valid && this.requestForm.value.name && this.requestForm.value.phone) {
      this.requestService.sendRequest(this.requestForm.value.name, this.requestForm.value.phone,
        type, this.chosenService)
        .subscribe((data: DefaultResponseType) => {
          if (data.error) {
            // this._snackBar.open(data.message);
            this.showError = true;
            throw new Error(data.message);
          }

          this.requestForm.reset();
          this.showServicesList = false;
          this.dialogRef?.close();
          this.dialogRef = this.dialog.open(this.thankYouPopup);
          this.dialogRef.backdropClick()
            .subscribe(() => {
              this.showServicesList = false;
              this.dialog.closeAll();
            });
        })
    }
  }


}
