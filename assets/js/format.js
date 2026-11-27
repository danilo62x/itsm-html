/* ===== Formatting helpers — currency (BRL/USD/EUR), date, relative time =====
   Ports React lib/format.ts. Locale follows the active i18n language. */
(function (global) {
  const LOCALE_MAP = {
    'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
    en: { locale: 'en-US', currency: 'USD' },
    es: { locale: 'es-ES', currency: 'EUR' },
  };

  function cfgFor(lang) {
    return LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
  }

  /** Format a currency value respecting the active i18n language. */
  function formatCurrency(value, lang) {
    const cfg = cfgFor(lang);
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  }

  /** Compact number format, e.g. 2840 -> 2.8k */
  function formatCompact(value, lang) {
    const cfg = cfgFor(lang);
    return new Intl.NumberFormat(cfg.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }

  /** Locale-aware date format. */
  function formatDate(iso, lang) {
    const cfg = cfgFor(lang);
    return new Intl.DateTimeFormat(cfg.locale, { dateStyle: 'medium' }).format(new Date(iso));
  }

  /** Plain number format. */
  function formatNumber(value, lang) {
    const cfg = cfgFor(lang);
    return new Intl.NumberFormat(cfg.locale).format(value);
  }

  /** Relative time from an ISO timestamp (rough, mock-friendly). */
  function fromNow(iso, lang) {
    const cfg = cfgFor(lang);
    const rtf = new Intl.RelativeTimeFormat(cfg.locale, { numeric: 'auto' });
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.round(diff / 60000);
    if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute');
    const hours = Math.round(mins / 60);
    if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
    const days = Math.round(hours / 24);
    return rtf.format(-days, 'day');
  }

  global.Format = { formatCurrency, formatCompact, formatDate, formatNumber, fromNow };
})(window);
