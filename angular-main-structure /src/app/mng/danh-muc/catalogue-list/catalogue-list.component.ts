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

type Catalogue = {
  id?: number;
  code: string;
  name: string;
  selected: boolean;
  status: number;
  createdDate?: string;
  updatedDate?: string;
  educationType?: {
    code: string;
    name: string;
  };
};

type CatalogueForm = {
  code: string;
  name: string;
  selected: number;
  status: number;
  educationTypeCode: string;
  educationTypeName: string;
};

@Component({
  selector: 'app-catalogue-list',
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
  templateUrl: './catalogue-list.component.html',
  styleUrl: './catalogue-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogueListComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private modalSvc = inject(NzModalService);

  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: 'Catalogue',
    listBreadcrumb: [
      {
        title: 'Danh mục',
        link: UrlConstant.ROUTE.MANAGEMENT.DANH_MUC,
      },
    ],
  });

  searchValue = '';
  catalogues: Catalogue[] = [];
  formModel: CatalogueForm = this.createEmptyForm();
  editingCatalogue: Catalogue | null = null;

  ngOnInit(): void {
    this.loadCatalogues();
  }

  loadCatalogues(isSearch = false): void {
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
    this.http.get<ApiResponse<Catalogue[]>>('/rest/catalogue', { params }).subscribe({
      next: (res) => {
        this.catalogues = res.data ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  openModal(template: TemplateRef<unknown>, catalogue?: Catalogue): void {
    if (catalogue) {
      this.editingCatalogue = catalogue;
      this.formModel = {
        code: catalogue.code,
        name: catalogue.name,
        selected: catalogue.selected ? 1 : 0,
        status: catalogue.status ?? 1,
        educationTypeCode: catalogue.educationType?.code ?? '',
        educationTypeName: catalogue.educationType?.name ?? '',
      };
    } else {
      this.editingCatalogue = null;
      this.formModel = this.createEmptyForm();
    }

    this.modalSvc.create({
      nzTitle: this.editingCatalogue ? 'Chinh sua catalogue' : 'Tao catalogue moi',
      nzContent: template,
      nzFooter: null,
      nzWidth: 640,
      nzMaskClosable: false,
    });
  }

  closeModal(reload = false): void {
    this.modalSvc.closeAll();
    if (reload) {
      this.loadCatalogues();
    }
  }

  saveCatalogue(): void {
    if (!this.formModel.code || !this.formModel.name) {
      return;
    }

    const now = new Date().toISOString();
    const basePayload: Catalogue = {
      code: this.formModel.code,
      name: this.formModel.name,
      selected: this.formModel.selected === 1,
      status: this.formModel.status,
      educationType: this.formModel.educationTypeName
        ? {
          code: this.formModel.educationTypeCode || this.formModel.educationTypeName.toUpperCase().replace(/\s+/g, '-'),
          name: this.formModel.educationTypeName,
        }
        : undefined,
    };

    const request = this.editingCatalogue
      ? this.http.put<ApiResponse<Catalogue>>('/rest/catalogue', {
        ...this.editingCatalogue,
        ...basePayload,
        updatedDate: now,
      })
      : this.http.post<ApiResponse<Catalogue>>('/rest/catalogue', {
        ...basePayload,
        createdDate: now,
        updatedDate: now,
      });

    request.subscribe({
      next: () => this.closeModal(true),
    });
  }

  deleteCatalogue(catalogue: Catalogue): void {
    if (!catalogue.code) {
      return;
    }
    this.modalSvc.confirm({
      nzTitle: 'Xoa catalogue?',
      nzOkDanger: true,
      nzOkText: 'Xoa',
      nzCancelText: 'Huy',
      nzOnOk: () => {
        this.http.delete(`/rest/catalogue/${catalogue.code}`).subscribe({
          next: () => this.loadCatalogues(),
        });
      },
    });
  }

  changeStatus(catalogue: Catalogue, isChecked: boolean): void {
    const newStatus = isChecked ? 1 : 0;
    const now = new Date().toISOString();
    this.http.put<ApiResponse<Catalogue>>('/rest/catalogue', {
      ...catalogue,
      status: newStatus,
      updatedDate: now,
    }).subscribe({
      next: () => {
        catalogue.status = newStatus;
        this.cdr.detectChanges();
      },
    });
  }

  private createEmptyForm(): CatalogueForm {
    return {
      code: '',
      name: '',
      selected: 1,
      status: 1,
      educationTypeCode: '',
      educationTypeName: '',
    };
  }
}
