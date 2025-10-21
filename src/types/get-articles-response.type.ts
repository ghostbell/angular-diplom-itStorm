import {ArticleType} from "./article.type";

export type GetArticlesResponseType = {
  count: number,
  pages: number,
  items: ArticleType[]
}
