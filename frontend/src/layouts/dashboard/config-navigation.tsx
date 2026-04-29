import { useMemo } from 'react';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';

import Iconify from 'src/components/iconify';

// import Label from "src/components/label";
// import Iconify from "src/components/iconify";
/* import SvgColor from 'src/components/svg-color';
 */
// ----------------------------------------------------------------------

/* const icon = (name: string) => (
  <SvgColor src={`/assets/icons/navbar/${name}.svg`} sx={{ width: 1, height: 1 }} />
  // OR
  // <Iconify icon="fluent:mail-24-filled" />
  // https://icon-sets.iconify.design/solar/
  // https://www.streamlinehq.com/icons
); */
/* 
const ICONS = {
  home: icon('ic_home'),
  job: icon('ic_job'),
  blog: icon('ic_blog'),
  chat: icon('ic_chat'),
  mail: icon('ic_mail'),
  user: icon('ic_user'),
  file: icon('ic_file'),
  lock: icon('ic_lock'),
  tour: icon('ic_tour'),
  order: icon('ic_order'),
  label: icon('ic_label'),
  blank: icon('ic_blank'),
  kanban: icon('ic_kanban'),
  folder: icon('ic_folder'),
  banking: icon('ic_banking'),
  booking: icon('ic_booking'),
  invoice: icon('ic_invoice'),
  product: icon('ic_product'),
  calendar: icon('ic_calendar'),
  disabled: icon('ic_disabled'),
  external: icon('ic_external'),
  menuItem: icon('ic_menu_item'),
  ecommerce: icon('ic_ecommerce'),
  analytics: icon('ic_analytics'),
  dashboard: icon('ic_dashboard'),
  gravestone: icon('ic_gravestone'),
  graveyard: icon('ic_graveyard'),
}; */

// ----------------------------------------------------------------------

export function useNavData() {
  const { t } = useTranslate();

  const data = useMemo(
    () => [
      // Admin Dashboard Section - ONLY for admins
      {
        subheader: t('dashboard'),
        roles: ['ADMIN', 'admin'],
        items: [
          {
            title: t('user_management'),
            path: paths.dashboard.userManagement,
            icon: <Iconify icon="solar:users-group-rounded-bold" />,
            roles: ['ADMIN', 'admin'],
          },
          {
            title: t('course_management'),
            path: paths.dashboard.courseManagement,
            icon: <Iconify icon="solar:book-2-bold" />,
            roles: ['ADMIN', 'admin'],
          },
          {
            title: t('lesson_management'),
            path: paths.dashboard.lessonManagement,
            icon: <Iconify icon="solar:document-text-bold" />,
            roles: ['ADMIN', 'admin'],
          },
          {
            title: t('test_management'),
            path: paths.dashboard.testManagement,
            icon: <Iconify icon="solar:clipboard-text-bold" />,
            roles: ['ADMIN', 'admin'],
          },
          {
            title: t('results'),
            path: paths.dashboard.results,
            icon: <Iconify icon="solar:chart-2-bold" />,
            roles: ['ADMIN', 'admin'],
          },
        ],
      },
      // Knowledge Base Management Section - ONLY for admins
      {
        subheader: t('knowledge_base_management'),
        roles: ['ADMIN', 'admin'],
        items: [
          {
            title: t('menu_management'),
            path: paths.dashboard.menuManagement,
            icon: <Iconify icon="solar:restaurant-bold" />,
            roles: ['ADMIN', 'admin'],
          },
          {
            title: t('promotions_management'),
            path: paths.dashboard.promotionsManagement,
            icon: <Iconify icon="solar:gift-bold" />,
            roles: ['ADMIN', 'admin'],
          },
          {
            title: t('content_generation'),
            path: paths.dashboard.contentGeneration,
            icon: <Iconify icon="solar:magic-stick-bold" />,
            roles: ['ADMIN', 'admin'],
          },
        ],
      },
      // User My Courses Section - ONLY for users (NOT admins)
      {
        subheader: t('my_courses'),
        roles: ['USER', 'user'],
        items: [
          {
            title: t('my_courses'),
            path: paths.dashboard.myCourses,
            icon: <Iconify icon="solar:bookmark-bold" />,
            roles: ['USER', 'user'],
          },
        ],
      },
    ],
    [t]
  );

  return data;
}
