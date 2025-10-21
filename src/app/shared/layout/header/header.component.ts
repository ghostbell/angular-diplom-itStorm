import {Component, OnInit} from '@angular/core';
import {AuthService} from "../../../core/auth/auth.service";
import {UserInfoType} from "../../../../types/user-info.type";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {MatSnackBar} from "@angular/material/snack-bar";
import {Router} from "@angular/router";

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  isLogged = false;
  userInfo: UserInfoType | null = null;

  constructor(private authService: AuthService,
              private _snackBar: MatSnackBar,
              private router: Router,
              ) {
    this.isLogged = this.authService.getIsLoggedIn();
  }

  ngOnInit(): void {
    this.authService.isLogged$.subscribe((isLogged: boolean) => {
      this.isLogged = isLogged;

      if (this.isLogged) {
        this.authService.getUserInfo()
          .subscribe((data: DefaultResponseType | UserInfoType) => {
            let error = null;
            if ((data as DefaultResponseType).error !== undefined) {
              error = (data as DefaultResponseType).message;
            }

            const userInfoResponse = data as UserInfoType;
            if (!userInfoResponse.id || !userInfoResponse.name || !userInfoResponse.email) {
              error = 'Ошибка получения данных пользователя';
            }

            if (error) {
              this._snackBar.open(error);
              throw new Error(error);
            }

            this.userInfo = data as UserInfoType;
          })
      }
    })

    if (this.isLogged) {
      this.authService.getUserInfo()
        .subscribe((data: DefaultResponseType | UserInfoType) => {
          let error = null;
          if ((data as DefaultResponseType).error !== undefined) {
            error = (data as DefaultResponseType).message;
          }

          const userInfoResponse = data as UserInfoType;
          if (!userInfoResponse.id || !userInfoResponse.name || !userInfoResponse.email) {
            error = 'Ошибка получения данных пользователя';
          }

          if (error) {
            this._snackBar.open(error);
            throw new Error(error);
          }

          this.userInfo = data as UserInfoType;
        })
    }
  }

  logout() {
    this.authService.logout()
      .subscribe((data: DefaultResponseType) => {
        this.authService.removeTokens();
        this.authService.userId = null;
        this._snackBar.open('Вы успешно вышли из системы');
        this.router.navigate(['/']);
      })
  }
}
