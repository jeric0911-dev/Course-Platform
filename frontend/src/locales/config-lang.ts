import merge from 'lodash/merge';
// date fns
import {
  enUS as enUSAdapter,
  ro as roAdapter,
  ru as ruAdapter
} from 'date-fns/locale';

// core (MUI)
import {
  enUS as enUSCore,
  ruRU as ruRUCore,
  roRO as roROCore
} from '@mui/material/locale';
// data grid (MUI)
import {
  enUS as enUSDataGrid,
  roRO as roRODataGrid,
  ruRU as ruRUDataGrid
} from '@mui/x-data-grid';
// date pickers (MUI)
import {
  enUS as enUSDate,
  roRO as roRODate,
  ruRU as ruRUDate
} from '@mui/x-date-pickers/locales';

// PLEASE REMOVE `LOCAL STORAGE` WHEN YOU CHANGE SETTINGS.
// ----------------------------------------------------------------------

export const allLangs = [
  {
    label: 'English',
    value: 'en',
    systemValue: merge(enUSDate, enUSDataGrid, enUSCore),
    adapterLocale: enUSAdapter,
    icon: 'flagpack:gb-nir',
    numberFormat: {
      code: 'en-US',
      currency: 'USD',
    },
  },
  {
    label: 'Русский',
    value: 'ru',
    systemValue: merge(ruRUDate, ruRUDataGrid, ruRUCore),
    adapterLocale: ruAdapter,
    icon: 'flagpack:ru',
    numberFormat: {
      code: 'ru-RU',
      currency: 'RUB',
    },
  },
  {
    label: 'Română',
    value: 'ro',
    systemValue: merge(roRODate, roRODataGrid, roROCore),
    adapterLocale: roAdapter,
    icon: 'flagpack:ro',
    numberFormat: {
      code: 'ro-RO',
      currency: 'RON',
    },
  },
];

export const defaultLang = allLangs[0]; // English

// GET MORE COUNTRY FLAGS
// https://icon-sets.iconify.design/flagpack/
// https://www.dropbox.com/sh/nec1vwswr9lqbh9/AAB9ufC8iccxvtWi3rzZvndLa?dl=0
