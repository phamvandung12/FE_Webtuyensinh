import { Routes } from '@angular/router';

export const danhMucRoutes: Routes = [
  {
    path: '',
    redirectTo: 'articles',
    pathMatch: 'full',
  },
  {
    path: 'articles',
    loadComponent: () => import('./article-list/article-list.component')
      .then(m => m.ArticleListComponent),
  },
  {
    path: 'categories',
    loadComponent: () => import('./category-list/category-list.component')
      .then(m => m.CategoryListComponent),
  },
  {
    path: 'videos',
    loadComponent: () => import('./video-list/video-list.component')
      .then(m => m.VideoListComponent),
  },
  {
    path: 'catalogues',
    loadComponent: () => import('./catalogue-list/catalogue-list.component')
      .then(m => m.CatalogueListComponent),
  },
];
