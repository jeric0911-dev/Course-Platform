import Button from "@mui/material/Button";
// import { useTheme } from "@mui/material/styles";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Unstable_Grid2";

import { _appFeatured } from "src/_mock";
import { useAuthContext } from "src/auth/hooks";
import { useTranslate } from "src/locales";

import { SeoIllustration } from "src/assets/illustrations";

import { useSettingsContext } from "src/components/settings";

import AppWelcome from "../app-welcome";
import AppFeatured from "../app-featured";

// ----------------------------------------------------------------------

export default function OverviewAppView() {
  const { user } = useAuthContext();
  const { t } = useTranslate();

  // const theme = useTheme();

  const settings = useSettingsContext();

  return (
    <Container maxWidth={settings.themeStretch ? false : "xl"}>
      <Grid container spacing={3}>
        <Grid xs={12} md={8}>
          <AppWelcome
            title={`${t('welcome_back')} \n ${user?.name}`}
            description={t('welcome_description')}
            img={<SeoIllustration />}
            action={
              <Button variant="contained" color="primary">
                {t('go_now')}
              </Button>
            }
          />
        </Grid>

        <Grid xs={12} md={4}>
          <AppFeatured list={_appFeatured} />
        </Grid>

      </Grid>
    </Container>
  );
}
