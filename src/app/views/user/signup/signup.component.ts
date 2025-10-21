import {Component} from '@angular/core';
import {FormBuilder, Validators} from "@angular/forms";
import {AuthService} from "../../../core/auth/auth.service";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {LoginResponseType} from "../../../../types/login-response.type";
import {MatSnackBar} from "@angular/material/snack-bar";
import {Router} from "@angular/router";
import {HttpErrorResponse} from "@angular/common/http";

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent {

  signUpForm = this.fb.group({
    name: ['', [Validators.required, Validators.pattern(/^(?:[А-ЯЁ][а-яё]*)(?:\s[А-ЯЁ][а-яё]*)*$/)]],
    email: ['', [Validators.email, Validators.required]],
    password: ['', [Validators.required, Validators.pattern(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$/)]],
    agree: [false, Validators.requiredTrue],
  });

  constructor(private fb: FormBuilder,
              private authService: AuthService,
              private _snackBar: MatSnackBar,
              private router: Router
  ) {
  }

  signup() {
    if (this.signUpForm.valid && this.signUpForm.value.name && this.signUpForm.value.email
      && this.signUpForm.value.password && this.signUpForm.value.agree) {
      this.authService.signup(this.signUpForm.value.name, this.signUpForm.value.email, this.signUpForm.value.password)
        .subscribe({
            next: (data: DefaultResponseType | LoginResponseType) => {
              let error = null;
              if ((data as DefaultResponseType).error !== undefined) {
                error = (data as DefaultResponseType).message;
              }

              const signupResponse = data as LoginResponseType;
              if (!signupResponse.accessToken || !signupResponse.refreshToken || !signupResponse.userId) {
                error = 'Ошибка регистрации';
              }

              if (error) {
                this._snackBar.open(error);
                throw new Error(error);
              }

              this.authService.setTokens(signupResponse.accessToken, signupResponse.refreshToken);
              this.authService.userId = signupResponse.userId;
              this._snackBar.open('Регистрация прошла успешно');
              this.router.navigate(['/']);
            },
            error: (errorResponse: HttpErrorResponse) => {
              if (errorResponse.error && errorResponse.error.message) {
                this._snackBar.open(errorResponse.error.message);
              } else {
                this._snackBar.open('Ошибка регистрации');
              }
            }
          })
    }
  }
}
