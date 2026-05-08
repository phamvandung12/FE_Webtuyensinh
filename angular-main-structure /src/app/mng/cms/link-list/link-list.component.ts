import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, TemplateRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UrlConstant } from '@constants/url.constant';
import { BreadCrumb } from '@widget/breadcrumb/breadcrumb.model';
import { BreadcrumbComponent } from '@widget/breadcrumb/breadcumb.component';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzTableModule } from 'ng-zorro-antd/table';

type ApiResponse<T> = {
  data: T;
  success: boolean;
  totalItems: number;
  errorCode?: string | null;
};

type LinkRecord = {
  id?: number;
  facebook: string;
  youtube: string;
  googlePlus: string;
  introductionYoutube: string;
  createdDate?: string;
  updatedDate?: string;
};

type LinkForm = {
  facebook: string;
  youtube: string;
  googlePlus: string;
  introductionYoutube: string;
};

@Component({
  selector: 'app-link-list',
  imports: [
    CommonModule,
    FormsModule,
    NzGridModule,
    NzInputModule,
    NzTableModule,
    NzButtonModule,
    NzModalModule,
    BreadcrumbComponent,
  ],
  templateUrl: './link-list.component.html',
  styleUrl: './link-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkListComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private modalSvc = inject(NzModalService);

  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: 'Lien ket nhanh',
    listBreadcrumb: [
      {
        title: 'CMS tuyen sinh',
        link: UrlConstant.ROUTE.MANAGEMENT.CMS,
      },
    ],
  });

  searchValue = '';
  links: LinkRecord[] = [];
  formModel: LinkForm = this.createEmptyForm();
  editingLink: LinkRecord | null = null;

  ngOnInit(): void {
    this.loadLinks();
  }

  loadLinks(isSearch = false): void {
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
    this.http.get<ApiResponse<LinkRecord[]>>('/rest/link', { params }).subscribe({
      next: (res) => {
        this.links = res.data ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  openModal(template: TemplateRef<unknown>, link?: LinkRecord): void {
    if (link) {
      this.editingLink = link;
      this.formModel = {
        facebook: link.facebook,
        youtube: link.youtube,
        googlePlus: link.googlePlus,
        introductionYoutube: link.introductionYoutube,
      };
    } else {
      this.editingLink = null;
      this.formModel = this.createEmptyForm();
    }

    this.modalSvc.create({
      nzTitle: this.editingLink ? 'Chinh sua lien ket' : 'Tao lien ket moi',
      nzContent: template,
      nzFooter: null,
      nzWidth: 620,
      nzMaskClosable: false,
    });
  }

  closeModal(reload = false): void {
    this.modalSvc.closeAll();
    if (reload) {
      this.loadLinks();
    }
  }

  saveLink(): void {
    const now = new Date().toISOString();
    const basePayload: LinkRecord = {
      facebook: this.formModel.facebook,
      youtube: this.formModel.youtube,
      googlePlus: this.formModel.googlePlus,
      introductionYoutube: this.formModel.introductionYoutube,
    };

    const request = this.editingLink
      ? this.http.put<ApiResponse<LinkRecord>>('/rest/link', {
        ...this.editingLink,
        ...basePayload,
        updatedDate: now,
      })
      : this.http.post<ApiResponse<LinkRecord>>('/rest/link', {
        ...basePayload,
        createdDate: now,
        updatedDate: now,
      });

    request.subscribe({
      next: () => this.closeModal(true),
    });
  }

  deleteLink(link: LinkRecord): void {
    if (!link.id) {
      return;
    }
    this.modalSvc.confirm({
      nzTitle: 'Xoa lien ket?',
      nzOkDanger: true,
      nzOkText: 'Xoa',
      nzCancelText: 'Huy',
      nzOnOk: () => {
        this.http.delete(`/rest/link/${link.id}`).subscribe({
          next: () => this.loadLinks(),
        });
      },
    });
  }

  private createEmptyForm(): LinkForm {
    return {
      facebook: '',
      youtube: '',
      googlePlus: '',
      introductionYoutube: '',
    };
  }
}
