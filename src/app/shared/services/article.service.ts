import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../environments/environment";
import {ArticleType} from "../../../types/article.type";
import {Observable} from "rxjs";
import {DefaultResponseType} from "../../../types/default-response.type";
import {GetArticlesResponseType} from "../../../types/get-articles-response.type";
import {ActiveParamsType} from "../../../types/active-params.type";
import {FullArticleType} from "../../../types/full-article.type";

@Injectable({
  providedIn: 'root'
})
export class ArticleService {

  constructor(private http: HttpClient) {
  }

  getPopularArticles(): Observable<ArticleType[] | DefaultResponseType> {
    return this.http.get<ArticleType[] | DefaultResponseType>(environment.apiUrl + 'articles/top');
  }

  getArticles(params: ActiveParamsType): Observable<GetArticlesResponseType | DefaultResponseType> {
    return this.http.get<GetArticlesResponseType | DefaultResponseType>(environment.apiUrl + 'articles',
      {params: params});
  }

  getArticle(url: string): Observable<FullArticleType> {
    return this.http.get<FullArticleType>(environment.apiUrl + 'articles/' + url);
  }

  getRelatedArticles(url: string): Observable<ArticleType[]> {
    return this.http.get<ArticleType[]>(environment.apiUrl + 'articles/related/' + url)
  }
}
