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

type Category = {
  id: number;
  code: string;
  name: string;
  status: number;
};

type Video = {
  id?: number;
  title: string;
  link: string;
  priority: number;
  status: number;
  createdDate?: string;
  updatedDate?: string;
  category?: {
    code: string;
    name: string;
  };
};

type VideoForm = {
  title: string;
  link: string;
  priority: number;
  status: number;
  categoryCode: string;
};

@Component({
  selector: 'app-video-list',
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
  templateUrl: './video-list.component.html',
  styleUrl: './video-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoListComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private modalSvc = inject(NzModalService);

  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: 'Video',
    listBreadcrumb: [
      {
        title: 'Danh mục',
        link: UrlConstant.ROUTE.MANAGEMENT.DANH_MUC,
      },
    ],
  });

  searchValue = '';
  videos: Video[] = [];
  categories: Category[] = [];
  formModel: VideoForm = this.createEmptyForm();
  editingVideo: Video | null = null;

  ngOnInit(): void {
    this.loadCategories();
    this.loadVideos();
  }

  loadCategories(): void {
    this.http.get<ApiResponse<Category[]>>('/rest/category').subscribe({
      next: (res) => {
        this.categories = (res.data ?? []).filter((item) => item.status === 1);
        this.cdr.detectChanges();
      },
    });
  }

  loadVideos(isSearch = false): void {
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
    this.http.get<ApiResponse<Video[]>>('/rest/video', { params }).subscribe({
      next: (res) => {
        this.videos = res.data ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  openModal(template: TemplateRef<unknown>, video?: Video): void {
    if (video) {
      this.editingVideo = video;
      this.formModel = {
        title: video.title,
        link: video.link,
        priority: video.priority ?? 1,
        status: video.status ?? 1,
        categoryCode: video.category?.code ?? '',
      };
    } else {
      this.editingVideo = null;
      this.formModel = this.createEmptyForm();
    }

    this.modalSvc.create({
      nzTitle: this.editingVideo ? 'Chinh sua video' : 'Tao video moi',
      nzContent: template,
      nzFooter: null,
      nzWidth: 640,
      nzMaskClosable: false,
    });
  }

  closeModal(reload = false): void {
    this.modalSvc.closeAll();
    if (reload) {
      this.loadVideos();
    }
  }

  saveVideo(): void {
    if (!this.formModel.title || !this.formModel.link) {
      return;
    }

    const now = new Date().toISOString();
    const selectedCategory = this.categories.find((item) => item.code === this.formModel.categoryCode);
    const basePayload: Video = {
      title: this.formModel.title,
      link: this.formModel.link,
      priority: this.formModel.priority,
      status: this.formModel.status,
      category: selectedCategory ? { code: selectedCategory.code, name: selectedCategory.name } : undefined,
    };

    const request = this.editingVideo
      ? this.http.put<ApiResponse<Video>>('/rest/video', {
        ...this.editingVideo,
        ...basePayload,
        updatedDate: now,
      })
      : this.http.post<ApiResponse<Video>>('/rest/video', {
        ...basePayload,
        createdDate: now,
        updatedDate: now,
      });

    request.subscribe({
      next: () => this.closeModal(true),
    });
  }

  deleteVideo(video: Video): void {
    if (!video.id) {
      return;
    }
    this.modalSvc.confirm({
      nzTitle: 'Xoa video?',
      nzOkDanger: true,
      nzOkText: 'Xoa',
      nzCancelText: 'Huy',
      nzOnOk: () => {
        this.http.delete(`/rest/video/${video.id}`).subscribe({
          next: () => this.loadVideos(),
        });
      },
    });
  }

  changeStatus(video: Video, isChecked: boolean): void {
    const newStatus = isChecked ? 1 : 0;
    const now = new Date().toISOString();
    this.http.put<ApiResponse<Video>>('/rest/video', {
      ...video,
      status: newStatus,
      updatedDate: now,
    }).subscribe({
      next: () => {
        video.status = newStatus;
        this.cdr.detectChanges();
      },
    });
  }

  private createEmptyForm(): VideoForm {
    return {
      title: '',
      link: '',
      priority: 1,
      status: 1,
      categoryCode: '',
    };
  }
}
