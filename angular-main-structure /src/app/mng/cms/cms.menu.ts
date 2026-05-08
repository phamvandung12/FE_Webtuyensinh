import { SystemConstant } from '@constants/system.constant';
import { UrlConstant } from '@constants/url.constant';
import { ISiderMenu } from '@models/common/sider-menu.model';

export const cmsMngMenu: ISiderMenu[] = [
  {
    roles: [SystemConstant.MNG_ROLE.ADMIN],
    icon: 'database',
    title: 'CMS',
    routerLink: UrlConstant.ROUTE.MANAGEMENT.CMS,
    listChild: [
      {
        roles: [SystemConstant.MNG_ROLE.ADMIN],
        icon: 'file-text',
        title: 'Bài viết',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.CMS + '/articles',
      },
      {
        roles: [SystemConstant.MNG_ROLE.ADMIN],
        icon: 'appstore',
        title: 'Chuyên mục',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.CMS + '/categories',
      },
      {
        roles: [SystemConstant.MNG_ROLE.ADMIN],
        icon: 'picture',
        title: 'Banner',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.CMS + '/banners',
      },
      {
        roles: [SystemConstant.MNG_ROLE.ADMIN],
        icon: 'link',
        title: 'Liên kết nhanh',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.CMS + '/links',
      },
      {
        roles: [SystemConstant.MNG_ROLE.ADMIN],
        icon: 'video-camera',
        title: 'Video',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.CMS + '/videos',
      },
      {
        roles: [SystemConstant.MNG_ROLE.ADMIN],
        icon: 'book',
        title: 'Catalogue',
        routerLink: UrlConstant.ROUTE.MANAGEMENT.CMS + '/catalogues',
      },
    ],
  },
];
