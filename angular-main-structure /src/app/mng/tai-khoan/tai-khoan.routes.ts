import { Routes } from '@angular/router';

export const taiKhoanRoutes: Routes = [
  {
    path: '',
    redirectTo: 'quan-ly',
    pathMatch: 'full',
  },
  {
    path: 'quan-ly',
    loadComponent: () => import('./list-tai-khoan/list-tai-khoan.component')
      .then(m => m.ListTaiKhoanComponent),
  },
];
