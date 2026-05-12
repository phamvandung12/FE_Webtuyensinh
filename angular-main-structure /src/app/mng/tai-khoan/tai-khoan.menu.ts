import { SystemConstant } from '@constants/system.constant';
import { UrlConstant } from '@constants/url.constant';
import { ISiderMenu } from '@models/common/sider-menu.model';

export const taiKhoanMngMenu: ISiderMenu[] = [
  {
    roles: [SystemConstant.MNG_ROLE.ADMIN],
    icon: 'idcard',
    title: 'Tài khoản',
    routerLink: '',
    listChild: [
      {
        icon: 'team',
        title: 'Quản lý tài khoản',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.ACCOUNTS,
        roles: [SystemConstant.MNG_ROLE.ADMIN],
      },
    ],
  },
];
