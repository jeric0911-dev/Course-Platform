import Typography from '@mui/material/Typography';
import Paper, { PaperProps } from '@mui/material/Paper';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

interface Props extends PaperProps {
  query?: string;
}

export default function SearchNotFound({ query, sx, ...other }: Props) {
  const { t } = useTranslate();

  return query ? (
    <Paper
      sx={{
        bgcolor: 'unset',
        textAlign: 'center',
        ...sx,
      }}
      {...other}
    >
      <Typography variant="h6" gutterBottom>
        {t('not_found')}
      </Typography>

      <Typography variant="body2">
        {t('no_results_found')} &nbsp;
        <strong>&quot;{query}&quot;</strong>.
        <br /> {t('try_checking_typos')}
      </Typography>
    </Paper>
  ) : (
    <Typography variant="body2" sx={sx}>
      {t('please_enter_keywords')}
    </Typography>
  );
}
