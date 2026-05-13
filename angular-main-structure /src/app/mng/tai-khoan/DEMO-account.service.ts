import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IAccount, IAccountResponse } from './DEMO-account.model';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  private http = inject(HttpClient);

  getAllPaging(pageNumber: number, pageSize: number, keyword?: string): Observable<any> {
    let params = new HttpParams({
      fromObject: {
        start: pageNumber.toString(),
        limit: pageSize.toString(),
      },
    });
    if (keyword) {
      params = params.set('keyword', keyword);
    }
    return this.http.get<IAccountResponse>('/rest/account', { params });
  }

  getById(id: string): Observable<IAccount> {
    return this.http.get<IAccount>(`/rest/account/${id}`);
  }

  create(data: IAccount): Observable<IAccount> {
    return this.http.post<IAccount>('/rest/account', data);
  }

  update(id: string, data: IAccount): Observable<IAccount> {
    return this.http.put<IAccount>(`/rest/account/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`/rest/account/${id}`);
  }

  changeStatus(id: string, status: number): Observable<any> {
    return this.http.patch(`/rest/account/${id}/status`, { status });
  }
}
