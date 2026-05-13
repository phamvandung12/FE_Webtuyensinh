import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, TemplateRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UrlConstant } from '@constants/url.constant';
import { BreadCrumb } from '@widget/breadcrumb/breadcrumb.model';
import { BreadcrumbComponent } from '@widget/breadcrumb/breadcumb.component';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzTableModule } from 'ng-zorro-antd/table';

type ApiResponse<T> = {
  data: T;
  success: boolean;
  totalItems: number;
  errorCode?: string | null;
};

type Banner = {
  id?: number;
  title: string;
  imageLink: string;
  link: string;
  priority: number;
  status: number;
  createdDate?: string;
  updatedDate?: string;
};

type BannerForm = {
  title: string;
  imageLink: string;
  link: string;
  priority: number;
  status: number;
};

@Component({
  selector: 'app-banner-list',
  imports: [
    CommonModule,
    FormsModule,
    NzGridModule,
    NzInputModule,
    NzTableModule,
    NzButtonModule,
    NzModalModule,
    NzSelectModule,
    NzSwitchModule,
    NzIconModule,
    BreadcrumbComponent,
  ],
  templateUrl: './banner-list.component.html',
  styleUrl: './banner-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannerListComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private modalSvc = inject(NzModalService);

  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: 'Banner',
    listBreadcrumb: [
      {
        title: 'Cấu hình',
        link: UrlConstant.ROUTE.MANAGEMENT.CAU_HINH,
      },
    ],
  });

  searchValue = '';
  banners: Banner[] = [];
  formModel: BannerForm = this.createEmptyForm();
  editingBanner: Banner | null = null;

  ngOnInit(): void {
    this.loadBanners();
  }

  loadBanners(isSearch = false): void {
    if (isSearch) {
      this.searchValue = this.searchValue.trim();
    }
    let params = new HttpParams({
      fromObject: {
        start: '0',
        limit: '50',
      },
    });
    if (this.searchValue) {
      params = params.set('keyword', this.searchValue);
    }
    this.http.get<ApiResponse<Banner[]>>('/rest/banner', { params }).subscribe({
      next: (res) => {
        this.banners = res.data ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  openModal(template: TemplateRef<unknown>, banner?: Banner): void {
    if (banner) {
      this.editingBanner = banner;
      this.formModel = {
        title: banner.title,
        imageLink: banner.imageLink,
        link: banner.link,
        priority: banner.priority ?? 1,
        status: banner.status ?? 1,
      };
    } else {
      this.editingBanner = null;
      this.formModel = this.createEmptyForm();
    }

    this.modalSvc.create({
      nzTitle: this.editingBanner ? 'Chỉnh sửa banner' : 'Tạo banner mới',
      nzContent: template,
      nzFooter: null,
      nzWidth: 640,
      nzMaskClosable: false,
    });
  }

  closeModal(reload = false): void {
    this.modalSvc.closeAll();
    if (reload) {
      this.loadBanners();
    }
  }

  saveBanner(): void {
    if (!this.formModel.title || !this.formModel.imageLink) {
      return;
    }

    const now = new Date().toISOString();
    const basePayload: Banner = {
      title: this.formModel.title,
      imageLink: this.formModel.imageLink,
      link: this.formModel.link || '#',
      priority: this.formModel.priority,
      status: this.formModel.status,
    };

    const request = this.editingBanner
      ? this.http.put<ApiResponse<Banner>>('/rest/banner', {
        ...this.editingBanner,
        ...basePayload,
        updatedDate: now,
      })
      : this.http.post<ApiResponse<Banner>>('/rest/banner', {
        ...basePayload,
        createdDate: now,
        updatedDate: now,
      });

    request.subscribe({
      next: () => this.closeModal(true),
    });
  }

  deleteBanner(banner: Banner): void {
    if (!banner.id) {
      return;
    }
    this.modalSvc.confirm({
      nzTitle: 'Xoa banner?',
      nzOkDanger: true,
      nzOkText: 'Xoa',
      nzCancelText: 'Huy',
      nzOnOk: () => {
        this.http.delete(`/rest/banner/${banner.id}`).subscribe({
          next: () => this.loadBanners(),
        });
      },
    });
  }

  changeStatus(banner: Banner, isChecked: boolean): void {
    const newStatus = isChecked ? 1 : 0;
    const now = new Date().toISOString();
    this.http.put<ApiResponse<Banner>>('/rest/banner', {
      ...banner,
      status: newStatus,
      updatedDate: now,
    }).subscribe({
      next: () => {
        banner.status = newStatus;
        this.cdr.detectChanges();
      },
    });
  }

  private createEmptyForm(): BannerForm {
    return {
      title: '',
      imageLink: '',
      link: '',
      priority: 1,
      status: 1,
    };
  }
}
