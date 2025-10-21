import {Component, OnInit} from '@angular/core';
import {ArticleService} from "../../../shared/services/article.service";
import {FullArticleType} from "../../../../types/full-article.type";
import {ActivatedRoute} from "@angular/router";
import {environment} from "../../../../environments/environment";
import {ArticleType} from "../../../../types/article.type";
import {CommentsService} from "../../../shared/services/comments.service";
import {GetCommentsResponseType} from "../../../../types/get-comments-response.type";
import {CommentType} from "../../../../types/comment.type";
import {AuthService} from "../../../core/auth/auth.service";
import {FormBuilder, Validators} from "@angular/forms";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {MatSnackBar} from "@angular/material/snack-bar";
import {CommentActionsResponseType} from "../../../../types/comment-actions-response.type";

@Component({
  selector: 'app-article',
  templateUrl: './article.component.html',
  styleUrls: ['./article.component.scss']
})
export class ArticleComponent implements OnInit {

  article!: FullArticleType;
  serverStaticPath: string = environment.serverStaticPath;
  relatedArticles: ArticleType[] = [];
  comments: CommentType[] = [];
  offset: number = 3;
  totalCommentsAmount: number = 0;
  isLoggedIn: boolean = false;

  commentForm = this.fb.group({
    text: ['', Validators.required],
  });

  constructor(private articleService: ArticleService,
              private activatedRoute: ActivatedRoute,
              private commentsService: CommentsService,
              private authService: AuthService,
              private _snackBar: MatSnackBar,
              private fb: FormBuilder
  ) {
  }

  ngOnInit(): void {
    this.isLoggedIn = this.authService.getIsLoggedIn();

    this.activatedRoute.params.subscribe(params => {
      this.articleService.getArticle(params['url'])
        .subscribe((data: FullArticleType) => {
          this.article = data;
          this.comments = data.comments;
          this.totalCommentsAmount = data.commentsCount;

          if (this.isLoggedIn) {
            this.commentsService.getCommentsActionForUser(this.article.id)
              .subscribe((data: DefaultResponseType | CommentActionsResponseType[]) => {
                if ((data as DefaultResponseType).error) {
                  this._snackBar.open((data as DefaultResponseType).message);
                  throw new Error((data as DefaultResponseType).message);
                }

                let commentActions = data as CommentActionsResponseType[];
                if (commentActions && commentActions.length !== 0) {
                  this.comments.forEach(comment => {
                    let foundItem = commentActions.find(item => item.comment === comment.id);
                    if (foundItem) {
                      if (foundItem.action === 'like') {
                        comment.isLiked = true;
                        comment.isDisliked = false;
                      } else {
                        comment.isDisliked = true;
                        comment.isLiked = false;
                      }
                    }
                  });
                  console.log(this.comments);

                }
              });
          }
        });

      this.articleService.getRelatedArticles(params['url'])
        .subscribe((data: ArticleType[]) => {
          this.relatedArticles = data;
        });
    });
  }

  loadMoreComments(): void {
    // this.offset += this.comments.length;
    this.getComments();
  }

  createComment(): void {
    let comment = {
      text: '',
      article: ''
    }
    if (this.commentForm.valid && this.commentForm.value.text) {
      comment.text = this.commentForm.value.text;
      comment.article = this.article.id;

      this.commentsService.createComment(comment)
        .subscribe((data: DefaultResponseType) => {
          if (data.error) {
            this._snackBar.open('Произошла ошибка, попробуйте еще раз');
            throw new Error(data.message);
          }

          this.commentForm.reset();
          this._snackBar.open('Комментарий успешно добавлен!');
          this.offset = 0;
          this.getComments();
          // this.articleService.getArticle(this.article.url)
          //   .subscribe((data: FullArticleType) => {
          //     this.comments = data.comments;
          //     this.totalCommentsAmount = data.commentsCount;
          //   });
        })
    }
  }

  // getComments(): void {
  //   let tempOffset = 0;
  //   if (this.offset !== 0) {
  //     if (this.totalCommentsAmount < this.offset) {
  //       tempOffset = 3;
  //     } else {
  //       tempOffset = this.offset;
  //     }
  //   }
  //
  //   this.commentsService.getComments({offset: tempOffset.toString(), article: this.article.id})
  //     .subscribe((data: GetCommentsResponseType) => {
  //       // if (this.offset === 0) this.offset += 3;
  //       // if (this.offset > data.comments.length) {
  //       //   this.comments = data.comments;
  //       // } else {
  //       //   this.comments = data.comments.slice(0, this.offset);
  //       // }
  //       if (this.offset === 0) {
  //         this.comments = data.comments.slice(0, 3);
  //       } else {
  //         this.comments = [...this.comments, ...data.comments];
  //       }
  //       this.totalCommentsAmount = data.allCount;
  //     });
  // }

  getComments(): void {
    this.commentsService.getComments({offset: this.offset.toString(), article: this.article.id})
      .subscribe((data: GetCommentsResponseType) => {
        if (this.offset === 0) {
          this.comments = data.comments.slice(0, 3);
          this.offset = 3;
        } else if (this.offset >= 3 && this.offset < this.totalCommentsAmount) {
          this.comments = [...this.comments, ...data.comments.slice(0, 10)];
          this.offset += 10;
        } else {
          this.comments = [...this.comments, ...data.comments];
        }
        this.totalCommentsAmount = data.allCount;
      });
  }

  applyAction(id: string, action: string): void {
    if (!this.isLoggedIn) {
      this._snackBar.open('Оставлять реакцию к комментарию может только авторизованный пользователь');
      return;
    }

    const comment = this.comments.find(comment => comment.id === id);
    if (!comment) return;

    this.commentsService.applyAction(id, action)
      .subscribe({
        next: (data: DefaultResponseType) => {
          if (data.error) {
            this._snackBar.open(data.message);
            return;
          }

          if (action === 'violate') {
            this._snackBar.open('Жалоба отправлена');
            return;
          }

          if (action === 'like') {
            if (comment.isLiked) {
              comment.isLiked = false;
              if (comment.likesCount > 0) comment.likesCount--;
            } else {
              comment.isLiked = true;
              comment.likesCount++;
              if (comment.isDisliked) {
                comment.isDisliked = false;
                if (comment.dislikesCount > 0) comment.dislikesCount--;
              }
            }
          } else if (action === 'dislike') {
            if (comment.isDisliked) {
              comment.isDisliked = false;
              if (comment.dislikesCount > 0) comment.dislikesCount--;
            } else {
              comment.isDisliked = true;
              comment.dislikesCount++;
              if (comment.isLiked) {
                comment.isLiked = false;
                if (comment.likesCount > 0) comment.likesCount--;
              }
            }
          }

          this._snackBar.open('Ваш голос учтен');
        },
        error: (err) => {
          if (action === 'violate') {
            this._snackBar.open('Жалоба уже отправлена');
          } else {
            this._snackBar.open(err.error?.message || 'Ошибка при выполнении действия');
          }
        }
      });
  }

}
