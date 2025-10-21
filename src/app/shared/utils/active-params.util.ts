import {ActiveParamsType} from "../../../types/active-params.type";
import {Params} from "@angular/router";
import {CommentsParamsType} from "../../../types/comments-params.type";

export class ActiveParamsUtil {
  static processParams(params: Params): ActiveParamsType {
    const activeParams: ActiveParamsType = {categories: []};

    if (params.hasOwnProperty('categories')) {
      activeParams.categories = Array.isArray(params['categories']) ? params['categories'] : [params['categories']];
    }

    if (params.hasOwnProperty('page')) {
      activeParams.page = +params['page'];
    }

    return activeParams;
  }

  // static processParamsForComments(params: Params): CommentsParamsType {
  //   const activeParams: CommentsParamsType = {offset: '', articleId: ''};
  //
  // }
}
