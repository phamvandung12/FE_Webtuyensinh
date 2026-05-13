import { SystemConstant } from '@constants/system.constant';
import { UrlConstant } from '@constants/url.constant';
import { ISiderMenu } from '@models/common/sider-menu.model';

export const cauHinhMngMenu: ISiderMenu[] = [
  {
    roles: [SystemConstant.MNG_ROLE.ADMIN],
    icon: 'setting', // If have child, this icon must using from zorro
    title: 'Cấu hình',
    routerLink: '',
    listChild: [
      {
        icon: 'picture',
        title: 'Banner',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.BANNERS,
        roles: [SystemConstant.MNG_ROLE.ADMIN],
      },
      {
        icon: 'link',
        title: 'Liên kết nhanh',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.LINKS,
        roles: [SystemConstant.MNG_ROLE.ADMIN],
      },
      // {
      //   icon: 'fa-solid fa-circle',
      //   title: 'Banner trang chủ',
      //   routerLink: UrlConstant.ROUTE.MANAGEMENT.BANNER,
      //  roles: []
      // },
    ],
  },
];
