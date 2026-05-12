import { SystemConstant } from '@constants/system.constant';
import { UrlConstant } from '@constants/url.constant';
import { ISiderMenu } from '@models/common/sider-menu.model';

export const academicRanksMngMenu: ISiderMenu[] = [
  {
    roles: [SystemConstant.MNG_ROLE.ADMIN],
    icon: 'file-text',
    title: 'Bậc đào tạo',
    routerLink: UrlConstant.ROUTE.MANAGEMENT.ACADEMIC_RANKS,
    listChild: [],
  },
];
