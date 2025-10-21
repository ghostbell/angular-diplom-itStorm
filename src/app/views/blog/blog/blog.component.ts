import {Component, OnInit} from '@angular/core';
import {ActiveParamsType} from "../../../../types/active-params.type";
import {ActivatedRoute, Router} from "@angular/router";
import {CategoriesType} from "../../../../types/categories.type";
import {CategoriesService} from "../../../shared/services/categories.service";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {AppliedFiltersType} from "../../../../types/applied-filters.type";
import {debounceTime} from "rxjs/operators";
import {ActiveParamsUtil} from "../../../shared/utils/active-params.util";
import {ArticleService} from "../../../shared/services/article.service";
import {GetArticlesResponseType} from "../../../../types/get-articles-response.type";
import {MatSnackBar} from "@angular/material/snack-bar";
import {ArticleType} from "../../../../types/article.type";
import {environment} from "../../../../environments/environment";

@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.scss']
})
export class BlogComponent implements OnInit {

  articles: ArticleType[] = [];
  activeParams: ActiveParamsType = {categories: []};
  categories: CategoriesType[] = [];
  appliedFilters: AppliedFiltersType[] = [];
  serverStaticPath: string = environment.serverStaticPath;

  showFilters: boolean = false;
  pages: number[] = [];

  constructor(private router: Router,
              private categoriesService: CategoriesService,
              private activatedRoute: ActivatedRoute,
              private _snackBar: MatSnackBar,
              private articleService: ArticleService
  ) {
  }

  ngOnInit(): void {
    this.categoriesService.getCategories()
      .subscribe((data: DefaultResponseType | CategoriesType[]) => {
          if ((data as DefaultResponseType).error !== undefined) {
            this._snackBar.open((data as DefaultResponseType).message);
            throw new Error((data as DefaultResponseType).message);
          }

          if (data && (data as CategoriesType[]).length !== 0) {
            this.categories = (data as CategoriesType[]);
          }
        }
      );

    this.activatedRoute.queryParams
      .pipe(
        debounceTime(500)
      )
      .subscribe(params => {
        this.activeParams = ActiveParamsUtil.processParams(params);

        if (params.hasOwnProperty('categories')) {
          this.activeParams.categories = Array.isArray(params['categories']) ? params['categories'] : [params['categories']];
        }

        this.activeParams.categories.forEach(url => {
          const foundType = this.categories.find(category => category.url === url);
          const exist = this.appliedFilters.find(item => item.url === foundType?.url)
          if (foundType && !exist) {
            this.appliedFilters.push({
              name: foundType.name,
              url: foundType.url
            });
          }
        });

        this.articleService.getArticles(this.activeParams)
          .subscribe((data: DefaultResponseType | GetArticlesResponseType) => {
            if ((data as DefaultResponseType).error !== undefined) {
              this._snackBar.open((data as DefaultResponseType).message);
              throw new Error((data as DefaultResponseType).message);
            }

            let getArticlesResponse = data as GetArticlesResponseType;

            this.articles = getArticlesResponse.items;
            this.pages = [];
            for (let i = 1; i <= getArticlesResponse.pages; i++) {
              this.pages.push(i);
            }
          });
      });
  }

  updateFilterParam(url: string, checked: boolean) {
    const exists = this.activeParams.categories.includes(url);

    if (exists && !checked) {
      this.activeParams.categories = this.activeParams.categories.filter(item => item !== url);
      this.appliedFilters = this.appliedFilters.filter(item => item.url !== url);
    } else if (!exists && checked) {
      this.activeParams.categories = [...this.activeParams.categories, url];
      const foundElement = this.categories.find(item => item.url === url);
      if (foundElement) {
        this.appliedFilters.push({name: foundElement.name, url: foundElement.url});
      }
    }

    this.activeParams.page = 1;
    this.router.navigate(['/blog'], {queryParams: this.activeParams});
  }

  removeAppliedFilter(url: string) {
    this.activeParams.categories = this.activeParams.categories.filter(item => item !== url);
    this.appliedFilters = this.appliedFilters.filter(item => item.url !== url);

    this.activeParams.page = 1;
    this.router.navigate(['/blog'], {
      queryParams: this.activeParams,
    });
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  openPage(page: number) {
    this.activeParams.page = page;
    this.router.navigate(['/blog'], {queryParams: this.activeParams});
  }

  openPrevPage(): void {
    if (this.activeParams.page && this.activeParams.page > 1) {
      this.activeParams.page--;
      this.router.navigate(['/blog'], {queryParams: this.activeParams,});
    }
  }

  openNextPage(): void {
    if (this.activeParams.page && this.activeParams.page < this.pages.length) {
      this.activeParams.page++;
      this.router.navigate(['/blog'], {queryParams: this.activeParams,});
    }
  }
}
