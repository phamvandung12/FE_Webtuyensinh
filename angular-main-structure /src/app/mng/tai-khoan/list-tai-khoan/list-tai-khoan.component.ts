import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, TemplateRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BreadCrumb } from '@widget/breadcrumb/breadcrumb.model';
import { BreadcrumbComponent } from '@widget/breadcrumb/breadcumb.component';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';

type ApiResponse<T> = {
  data: T;
  success: boolean;
  totalItems: number;
  errorCode?: string | null;
};

type Account = {
  id?: string;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
  status: number;
  createdDate?: string;
  updatedDate?: string;
};

type AccountForm = {
  username: string;
  email: string;
  fullName: string;
  roles: string[];
  status: number;
};

@Component({
  selector: 'app-list-tai-khoan',
  imports: [
    CommonModule,
    FormsModule,
    NzGridModule,
    NzInputModule,
    NzTableModule,
    NzButtonModule,
    NzModalModule,
    NzBadgeModule,
    NzTagModule,
    BreadcrumbComponent,
  ],
  templateUrl: './list-tai-khoan.component.html',
  styleUrl: './list-tai-khoan.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListTaiKhoanComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private modalSvc = inject(NzModalService);

  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: 'Quản lý tài khoản',
    listBreadcrumb: [],
  });

  searchValue = '';
  accounts: Account[] = [];
  formModel: AccountForm = this.createEmptyForm();
  editingAccount: Account | null = null;
  loading = false;

  ngOnInit(): void {
    this.loadAccounts();
  }

  loadAccounts(isSearch = false): void {
    if (isSearch) {
      this.searchValue = this.searchValue.trim();
    }
    this.loading = true;
    let params = new HttpParams({
      fromObject: {
        start: '0',
        limit: '50',
      },
    });
    if (this.searchValue) {
      params = params.set('keyword', this.searchValue);
    }
    this.http.get<ApiResponse<Account[]>>('/rest/account', { params }).subscribe({
      next: (res) => {
        this.accounts = res.data ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  openModal(template: TemplateRef<unknown>, account?: Account): void {
    if (account) {
      this.editingAccount = account;
      this.formModel = {
        username: account.username,
        email: account.email,
        fullName: account.fullName,
        roles: account.roles,
        status: account.status,
      };
    } else {
      this.editingAccount = null;
      this.formModel = this.createEmptyForm();
    }
    this.modalSvc.create({
      nzStyle: { top: '20px' },
      nzWidth: 600,
      nzTitle: `${this.editingAccount ? 'Chỉnh sửa' : 'Thêm mới'} Tài khoản`,
      nzContent: template,
      nzFooter: null,
      nzMaskClosable: false,
    });
  }

  closeModal(reload?: boolean): void {
    if (reload) {
      this.loadAccounts();
    }
    this.modalSvc.closeAll();
  }

  saveAccount(): void {
    if (!this.validateForm()) {
      return;
    }

    const payload: Account = {
      ...this.formModel,
      id: this.editingAccount?.id,
    };

    if (this.editingAccount) {
      this.http.put(`/rest/account/${this.editingAccount.id}`, payload).subscribe({
        next: () => {
          this.closeModal(true);
        },
      });
    } else {
      this.http.post('/rest/account', payload).subscribe({
        next: () => {
          this.closeModal(true);
        },
      });
    }
  }

  deleteAccount(account: Account): void {
    if (!account.id) return;
    this.modalSvc.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: `Bạn có chắc chắn muốn xóa tài khoản "${account.fullName}"?`,
      nzOkText: 'Xóa',
      nzCancelText: 'Hủy',
      nzOkDanger: true,
      nzOnOk: () => {
        this.http.delete(`/rest/account/${account.id}`).subscribe({
          next: () => {
            this.loadAccounts();
          },
        });
      },
    });
  }

  changeStatus(account: Account): void {
    if (!account.id) return;
    const newStatus = account.status === 1 ? 0 : 1;
    this.http.patch(`/rest/account/${account.id}/status`, { status: newStatus }).subscribe({
      next: () => {
        account.status = newStatus;
        this.cdr.detectChanges();
      },
    });
  }

  validateForm(): boolean {
    if (!this.formModel.username || !this.formModel.email || !this.formModel.fullName) {
      return false;
    }
    return true;
  }

  private createEmptyForm(): AccountForm {
    return {
      username: '',
      email: '',
      fullName: '',
      roles: [],
      status: 1,
    };
  }
}
