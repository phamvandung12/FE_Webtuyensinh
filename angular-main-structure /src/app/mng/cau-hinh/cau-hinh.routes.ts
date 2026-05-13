import { Routes } from '@angular/router';

export const cauHinhRoutes: Routes = [
  {
    path: '',
    redirectTo: 'banners',
    pathMatch: 'full',
  },
  {
    path: 'banners',
    loadComponent: () => import('./banner-list/banner-list.component')
      .then(m => m.BannerListComponent),
  },
  {
    path: 'links',
    loadComponent: () => import('./link-list/link-list.component')
      .then(m => m.LinkListComponent),
  },
];
