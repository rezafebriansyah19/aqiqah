import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';

const messages = {
  id: {
    Home: {
      heading: "Let's Klik Aqiqah.id",
      status: 'Fondasi teknis sedang disiapkan.',
    },
  },
  en: {
    Home: {
      heading: "Let's Klik Aqiqah.id",
      status: 'The technical foundation is being prepared.',
    },
  },
};

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return { locale, messages: messages[locale] };
});
