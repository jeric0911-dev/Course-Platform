import { useTranslate } from 'src/locales';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export const useNavConfig = () => {
  const { t } = useTranslate();

  return [
    {
      title: t('home'),
      icon: <Iconify icon="solar:home-2-bold-duotone" />,
      path: '/',
    },
  ];
};
