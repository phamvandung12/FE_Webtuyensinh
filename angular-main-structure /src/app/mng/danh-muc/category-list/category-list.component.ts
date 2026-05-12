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
  id?: number;
  code: string;
  name: string;
  selected: boolean;
  status: number;
  createdDate?: string;
  updatedDate?: string;
};

type CategoryForm = {
  code: string;
  name: string;
  selected: number;
  status: number;
};

@Component({
  selector: 'app-category-list',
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
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryListComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private modalSvc = inject(NzModalService);

  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: 'Chuyen muc',
    listBreadcrumb: [
      {
        title: 'Danh mục',
        link: UrlConstant.ROUTE.MANAGEMENT.DANH_MUC,
      },
    ],
  });

  searchValue = '';
  categories: Category[] = [];
  formModel: CategoryForm = this.createEmptyForm();
  editingCategory: Category | null = null;

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(isSearch = false): void {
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
    this.http.get<ApiResponse<Category[]>>('/rest/category', { params }).subscribe({
      next: (res) => {
        this.categories = res.data ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  openModal(template: TemplateRef<unknown>, category?: Category): void {
    if (category) {
      this.editingCategory = category;
      this.formModel = {
        code: category.code,
        name: category.name,
        selected: category.selected ? 1 : 0,
        status: category.status ?? 1,
      };
    } else {
      this.editingCategory = null;
      this.formModel = this.createEmptyForm();
    }

    this.modalSvc.create({
      nzTitle: this.editingCategory ? 'Chinh sua chuyen muc' : 'Tao chuyen muc moi',
      nzContent: template,
      nzFooter: null,
      nzWidth: 560,
      nzMaskClosable: false,
    });
  }

  closeModal(reload = false): void {
    this.modalSvc.closeAll();
    if (reload) {
      this.loadCategories();
    }
  }

  saveCategory(): void {
    if (!this.formModel.code || !this.formModel.name) {
      return;
    }

    const now = new Date().toISOString();
    const basePayload: Category = {
      code: this.formModel.code,
      name: this.formModel.name,
      selected: this.formModel.selected === 1,
      status: this.formModel.status,
    };

    const request = this.editingCategory
      ? this.http.put<ApiResponse<Category>>('/rest/category', {
        ...this.editingCategory,
        ...basePayload,
        updatedDate: now,
      })
      : this.http.post<ApiResponse<Category>>('/rest/category', {
        ...basePayload,
        createdDate: now,
        updatedDate: now,
      });

    request.subscribe({
      next: () => this.closeModal(true),
    });
  }

  deleteCategory(category: Category): void {
    if (!category.code) {
      return;
    }
    this.modalSvc.confirm({
      nzTitle: 'Xoa chuyen muc?',
      nzOkDanger: true,
      nzOkText: 'Xoa',
      nzCancelText: 'Huy',
      nzOnOk: () => {
        this.http.delete(`/rest/category/${category.code}`).subscribe({
          next: () => this.loadCategories(),
        });
      },
    });
  }

    changeStatus(category: Category, isChecked: boolean): void {
      const newStatus = isChecked ? 1 : 0;
      const now = new Date().toISOString();
      this.http.put<ApiResponse<Category>>('/rest/category', {
        ...category,
        status: newStatus,
        updatedDate: now,
      }).subscribe({
        next: () => {
          category.status = newStatus;
          this.cdr.detectChanges();
        },
      });
    }

  private createEmptyForm(): CategoryForm {
    return {
      code: '',
      name: '',
      selected: 1,
      status: 1,
    };
  }
}
