import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UrlConstant } from '@constants/url.constant';
import { BreadCrumb } from '@widget/breadcrumb/breadcrumb.model';
import { BreadcrumbComponent } from '@widget/breadcrumb/breadcumb.component';

@Component({
  selector: 'app-dashboard-cms',
  imports: [
    CommonModule,
    RouterOutlet,
    BreadcrumbComponent,
  ],
  templateUrl: './dashboard-cms.component.html',
  styleUrl: './dashboard-cms.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardCmsComponent {
  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: 'CMS',
    listBreadcrumb: [
      {
        title: 'Quản trị',
        link: UrlConstant.ROUTE.MANAGEMENT.DASHBOARD,
      },
    ],
  });
}
