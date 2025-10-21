import { Injectable } from '@angular/core';
import {Observable} from "rxjs";
import {CategoriesType} from "../../../types/categories.type";
import {DefaultResponseType} from "../../../types/default-response.type";
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class CategoriesService {

  constructor(private http: HttpClient) { }

  getCategories(): Observable<CategoriesType[] | DefaultResponseType> {
    return this.http.get<CategoriesType[] | DefaultResponseType>(environment.apiUrl + 'categories');
  }
}
