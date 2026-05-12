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

type Article = {
  id?: number;
  code: string;
  title: string;
  description: string;
  articleContent?: string;
  imageLink: string;
  keyWord?: string;
  priority?: number;
  status: number;
  views?: number;
  createdDate?: string;
  updatedDate?: string;
  category?: {
    code: string;
    name: string;
  };
};

type ArticleForm = {
  code: string;
  title: string;
  description: string;
  imageLink: string;
  categoryCode: string;
  status: number;
  priority: number;
};

@Component({
  selector: 'app-article-list',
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
  templateUrl: './article-list.component.html',
  styleUrl: './article-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleListComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private modalSvc = inject(NzModalService);

  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: 'Bai viet',
    listBreadcrumb: [
      {
        title: 'Danh mục',
        link: UrlConstant.ROUTE.MANAGEMENT.DANH_MUC,
      },
    ],
  });

  searchValue = '';
  articles: Article[] = [];
  categories: Category[] = [];
  formModel: ArticleForm = this.createEmptyForm();
  editingArticle: Article | null = null;

  ngOnInit(): void {
    this.loadCategories();
    this.loadArticles();
  }

  loadCategories(): void {
    this.http.get<ApiResponse<Category[]>>('/rest/category').subscribe({
      next: (res) => {
        this.categories = (res.data ?? []).filter((item) => item.status === 1);
        this.cdr.detectChanges();
      },
    });
  }

  loadArticles(isSearch = false): void {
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
    this.http.get<ApiResponse<Article[]>>('/rest/article', { params }).subscribe({
      next: (res) => {
        this.articles = res.data ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  openModal(template: TemplateRef<unknown>, article?: Article): void {
    if (article) {
      this.editingArticle = article;
      this.formModel = {
        code: article.code,
        title: article.title,
        description: article.description,
        imageLink: article.imageLink,
        categoryCode: article.category?.code ?? '',
        status: article.status ?? 1,
        priority: article.priority ?? 1,
      };
    } else {
      this.editingArticle = null;
      this.formModel = this.createEmptyForm();
    }

    this.modalSvc.create({
      nzTitle: this.editingArticle ? 'Chinh sua bai viet' : 'Tao bai viet moi',
      nzContent: template,
      nzFooter: null,
      nzWidth: 720,
      nzMaskClosable: false,
    });
  }

  closeModal(reload = false): void {
    this.modalSvc.closeAll();
    if (reload) {
      this.loadArticles();
    }
  }

  saveArticle(): void {
    if (!this.formModel.title || !this.formModel.description) {
      return;
    }

    const selectedCategory = this.categories.find((item) => item.code === this.formModel.categoryCode);
    const now = new Date().toISOString();
    const basePayload: Article = {
      code: this.formModel.code || this.generateCode(this.formModel.title),
      title: this.formModel.title,
      description: this.formModel.description,
      imageLink: this.formModel.imageLink || 'https://picsum.photos/seed/article-auto/1200/630',
      status: this.formModel.status,
      priority: this.formModel.priority,
      views: this.editingArticle?.views ?? 0,
      category: selectedCategory ? { code: selectedCategory.code, name: selectedCategory.name } : undefined,
    };

    const request = this.editingArticle
      ? this.http.put<ApiResponse<Article>>('/rest/article', {
        ...this.editingArticle,
        ...basePayload,
        updatedDate: now,
      })
      : this.http.post<ApiResponse<Article>>('/rest/article', {
        ...basePayload,
        createdDate: now,
        updatedDate: now,
      });

    request.subscribe({
      next: () => {
        this.closeModal(true);
      },
    });
  }

  deleteArticle(article: Article): void {
    this.modalSvc.confirm({
      nzTitle: 'Xoa bai viet?',
      nzOkDanger: true,
      nzOkText: 'Xoa',
      nzCancelText: 'Huy',
      nzOnOk: () => {
        this.http.delete(`/rest/article/${article.code}`).subscribe({
          next: () => this.loadArticles(),
        });
      },
    });
  }

  changeStatus(article: Article, isChecked: boolean): void {
    const newStatus = isChecked ? 1 : 0;
    const now = new Date().toISOString();
    this.http.put<ApiResponse<Article>>('/rest/article', {
      ...article,
      status: newStatus,
      updatedDate: now,
    }).subscribe({
      next: () => {
        article.status = newStatus;
        this.cdr.detectChanges();
      },
    });
  }

  private createEmptyForm(): ArticleForm {
    return {
      code: '',
      title: '',
      description: '',
      imageLink: '',
      categoryCode: '',
      status: 1,
      priority: 1,
    };
  }

  private generateCode(title: string): string {
    const slug = title
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 20);
    return `TS-${slug}-${Date.now().toString().slice(-6)}`;
  }
}
