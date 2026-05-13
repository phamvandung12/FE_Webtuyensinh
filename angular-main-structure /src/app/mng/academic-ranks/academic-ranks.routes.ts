import { Routes } from '@angular/router';

export const academicRanksRoutes: Routes = [
  {
    path: '',
    redirectTo: 'danh-sach',
    pathMatch: 'full',
  },
  {
    path: 'danh-sach',
    loadComponent: () => import('./list-academic-ranks/list-academic-ranks.component')
      .then(m => m.ListAcademicRanksComponent),
  },
];
