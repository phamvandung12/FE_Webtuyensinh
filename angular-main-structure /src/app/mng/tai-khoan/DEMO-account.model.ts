export interface IAccount {
  id?: string;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
  status: number;
  createdDate?: string;
  updatedDate?: string;
}

export interface IAccountResponse {
  data: IAccount[];
  success: boolean;
  totalItems: number;
  errorCode?: string | null;
  pageable?: {
    pageNumber: number;
    pageSize: number;
  };
  totalPages?: number;
  totalElements?: number;
}
