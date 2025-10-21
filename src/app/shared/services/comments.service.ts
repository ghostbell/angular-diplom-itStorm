import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {GetCommentsResponseType} from "../../../types/get-comments-response.type";
import {environment} from "../../../environments/environment";
import {CommentsParamsType} from "../../../types/comments-params.type";
import {DefaultResponseType} from "../../../types/default-response.type";
import {CommentBodyType} from "../../../types/comment-body.type";
import {CommentActionsResponseType} from "../../../types/comment-actions-response.type";

@Injectable({
  providedIn: 'root'
})
export class CommentsService {

  constructor(private http: HttpClient) { }

  getComments(params: CommentsParamsType): Observable<GetCommentsResponseType> {
    return this.http.get<GetCommentsResponseType>(environment.apiUrl + 'comments', {params: params});
  }

  createComment(commentBody: CommentBodyType): Observable<DefaultResponseType> {
    return this.http.post<DefaultResponseType>(environment.apiUrl + 'comments', commentBody);
  }

  applyAction(id: string, action: string): Observable<DefaultResponseType> {
    return this.http.post<DefaultResponseType>(environment.apiUrl + 'comments/' + id + '/apply-action', {action: action});
  }

  getCommentsActionForUser(id: string): Observable<DefaultResponseType | CommentActionsResponseType[]> {
    return this.http.get<DefaultResponseType | CommentActionsResponseType[]>(environment.apiUrl + 'comments/article-comment-actions?articleId=' + id);
  }

  getActionsForComment(id: string): Observable<DefaultResponseType | CommentActionsResponseType[]> {
    return this.http.get<DefaultResponseType | CommentActionsResponseType[]>(environment.apiUrl + 'comments/' + id + '/actions');
  }
}
