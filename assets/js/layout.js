/* ===== ITSM layout (three shells) + shared component library =====
   Renders a PUBLIC shell (navbar + footer), an APP shell (sidebar + topbar) for
   app-*.html, or a BLANK shell (auth / 404). Chooses by <body data-shell>.
   Exposes UI.* render helpers and wires theme/lang/menu/table handlers. Mirrors
   the React ITSM layouts. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function fmtDate(v) {
    return Data.formatDate(v);
  }
  function fmtCurrency(v) {
    return Data.formatCurrency(v);
  }
  function fromNow(v) {
    return Data.fromNow(v);
  }

  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Shared render helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }

  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.language'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        (LANGS.find((l) => l.code === lang()) || LANGS[0]).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  const AVATAR_SIZE = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-14 w-14 text-base',
  };
  function initials(name) {
    if (!name) return '?';
    return name.trim().split(/\s+/).slice(0, 2).map((p) => (p[0] || '').toUpperCase()).join('');
  }
  function avatar(name, size) {
    const dims = AVATAR_SIZE[size] || AVATAR_SIZE.md;
    return `<span class="relative inline-flex shrink-0 ${dims}"><span class="flex h-full w-full items-center justify-center rounded-full bg-brand-500 font-bold text-white">${initials(name)}</span></span>`;
  }

  const BADGE_COLORS = {
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  // badge(label, color, opts) — opts: { dot, icon }
  function badge(label, color, opts) {
    color = color || 'gray';
    opts = opts || {};
    const lead = opts.dot
      ? `<span class="h-1.5 w-1.5 rounded-full bg-current opacity-70"></span>`
      : opts.icon
      ? icon(opts.icon, { size: 12, strokeWidth: 2.2 })
      : '';
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      BADGE_COLORS[color] || BADGE_COLORS.gray
    }">${lead}${label}</span>`;
  }

  // statusPill(status) — asset status
  function statusPill(status) {
    return badge(t('assetStatuses.' + status), Data.ASSET_STATUS_COLOR[status] || 'gray', { dot: true });
  }
  // incidentStatusPill(status)
  function incidentStatusPill(status) {
    return badge(t('incidentStatuses.' + status), Data.INCIDENT_STATUS_COLOR[status] || 'gray', { dot: true });
  }
  // priorityPill(priority) — incident priority
  function priorityPill(priority) {
    return badge(t('priorities.' + priority), Data.INCIDENT_PRIORITY_COLOR[priority] || 'gray', {
      icon: Data.INCIDENT_PRIORITY_ICON[priority],
    });
  }
  // riskBadge(risk)
  function riskBadge(risk) {
    return badge(t('risks.' + risk), Data.CHANGE_RISK_COLOR[risk] || 'gray', { icon: 'shield' });
  }

  // assetTypeIcon(type, opts) — opts: { size, boxed }
  function assetTypeIcon(type, opts) {
    opts = opts || {};
    const name = Data.ASSET_TYPE_ICON[type] || 'package';
    const size = opts.size || 20;
    if (!opts.boxed) return icon(name, { size });
    return `<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(name, { size })}</span>`;
  }

  // slaBadge(incident)
  const SLA_STYLES = {
    'on-time': 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    'due-soon': 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    breached: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    met: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  const SLA_ICON = { 'on-time': 'clock', 'due-soon': 'clock', breached: 'zap', met: 'check-circle' };
  function slaBadge(incident) {
    const sla = Query.computeSla(incident);
    const abs = Math.abs(sla.hoursLeft);
    const human = abs < 1 ? t('sla.minutes', { count: Math.max(1, Math.round(abs * 60)) }) : t('sla.hours', { count: Math.round(abs) });
    let label;
    if (sla.state === 'met') label = t('sla.met');
    else if (sla.state === 'breached') label = t('sla.breachedBy', { time: human });
    else label = t('sla.dueIn', { time: human });
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${SLA_STYLES[sla.state]}">${icon(
      SLA_ICON[sla.state],
      { size: 12, strokeWidth: 2.2 }
    )}${label}</span>`;
  }

  const STATS_ACCENT = {
    brand: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    error: 'bg-error-50 text-error-500 dark:bg-error-500/15',
    info: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15',
  };
  // kpiCard(o) — o: { title, value, icon, accent, hint, trend, trendValue }
  function kpiCard(o) {
    const trendUp = o.trend === 'up';
    const trendCls = trendUp
      ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
      : 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
    return (
      `<div class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">` +
      `<div class="flex items-start justify-between">` +
      `<span class="flex h-12 w-12 items-center justify-center rounded-xl ${STATS_ACCENT[o.accent] || STATS_ACCENT.brand}">${icon(o.icon, { size: 22 })}</span>` +
      (o.trendValue
        ? `<span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${trendCls}">${icon(trendUp ? 'arrow-up' : 'arrow-down', { size: 12, strokeWidth: 2.5 })}${o.trendValue}</span>`
        : '') +
      `</div>` +
      `<div class="mt-5"><span class="text-sm text-muted">${o.title}</span><h4 class="mt-1.5 font-bold text-heading text-title-sm">${o.value}</h4>` +
      (o.hint ? `<p class="mt-1 text-xs text-muted">${o.hint}</p>` : '') +
      `</div></div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="flex flex-col items-center justify-center rounded-2xl py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'folder', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium text-heading' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'text-gray-400' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${o.subtitle}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
      }"><span class="inline-block h-4 w-4 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }"></span></button>`
    );
  }

  // licenseRow(license) — used/total bar + expiry highlight + renew. <tr>.
  function licenseRow(license) {
    const pct = Math.min(100, Math.round((license.used / license.total) * 100));
    const status = Query.licenseStatus(license);
    const days = Query.daysUntil(license.expiresAt);
    const barColor = pct >= 100 ? 'bg-error-500' : pct >= 85 ? 'bg-warning-500' : 'bg-brand-500';
    const expiryClass =
      status === 'vencida'
        ? 'text-error-600 dark:text-error-500'
        : status === 'a-vencer'
        ? 'text-warning-600 dark:text-warning-500'
        : 'text-body';
    const daysLabel = days < 0 ? t('licenses.expiredAgo', { count: Math.abs(days) }) : t('licenses.inDays', { count: days });
    return (
      `<tr class="border-b border-themed last:border-0">` +
      `<td class="px-5 py-4"><p class="font-medium text-heading">${license.software}</p><p class="text-xs text-muted">${license.vendor} · ${license.contractRef}</p></td>` +
      `<td class="px-5 py-4"><div class="flex items-center gap-2"><div class="h-2 w-28 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"><div class="h-full rounded-full ${barColor}" style="width:${pct}%"></div></div><span class="text-xs font-medium text-body">${license.used}/${license.total}</span></div></td>` +
      `<td class="px-5 py-4"><span class="inline-flex items-center gap-1.5 text-sm font-medium ${expiryClass}">${status !== 'ativa' ? icon('alert-triangle', { size: 14 }) : ''}${fmtDate(license.expiresAt)}</span><p class="text-xs text-muted">${daysLabel}</p></td>` +
      `<td class="px-5 py-4 text-sm text-body">${fmtCurrency(license.cost)}</td>` +
      `<td class="px-5 py-4 text-right"><button type="button" data-renew="${license.id}" class="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon('refresh-cw', { size: 14 })} ${t('licenses.renew')}</button></td>` +
      `</tr>`
    );
  }

  // changeCard(change) — board column card. onApprove handled via data-approve.
  function changeCard(change) {
    const affected = change.assetIds.map((id) => Itsm.getAsset(id)).filter(Boolean);
    const footer =
      change.status === 'solicitada'
        ? `<button type="button" data-approve="${change.id}" class="inline-flex items-center gap-1 rounded-md bg-brand-500 px-2 py-1 text-xs font-medium text-white transition hover:bg-brand-600">${icon('check', { size: 12, strokeWidth: 2.5 })} ${t('changes.approve')}</button>`
        : `<span class="font-medium text-body">${change.approver || '—'}</span>`;
    return (
      `<div data-change="${change.id}" class="surface-card cursor-pointer rounded-xl border p-3 shadow-theme-xs transition hover:shadow-theme-md">` +
      `<div class="flex items-start justify-between gap-2"><span class="inline-flex items-center gap-1.5 text-xs font-medium text-muted">${icon(Data.CHANGE_TYPE_ICON[change.type], { size: 13 })}${change.ref}</span>${riskBadge(change.risk)}</div>` +
      `<p class="mt-2 text-sm font-semibold text-heading">${change.title}</p>` +
      `<div class="mt-3 flex items-center gap-2 text-xs text-muted"><span class="rounded-full bg-gray-100 px-2 py-0.5 font-medium dark:bg-gray-800">${t('changeTypes.' + change.type)}</span>${affected.length ? `<span class="inline-flex items-center gap-1">${icon('layers', { size: 12 })}${affected.length}</span>` : ''}</div>` +
      `<div class="mt-3 flex items-center justify-between border-t border-themed pt-3 text-xs text-muted"><span class="inline-flex items-center gap-1">${icon('calendar', { size: 12 })}${fmtDate(change.windowStart)}</span>${footer}</div>` +
      `</div>`
    );
  }

  // tabs(items, active) — items: [{ label, icon, content(HTML string) }]. Self-contained switcher.
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" data-tab="${i}" class="-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            i === active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return (
      `<div data-tabs><div class="flex gap-1 overflow-x-auto border-b border-themed no-scrollbar" role="tablist">${heads}</div>` +
      `<div data-tab-panel class="pt-5 text-sm text-body" role="tabpanel">${items[active] ? items[active].content : ''}</div></div>`
    );
  }

  // modal(id, opts) — opts: { title, body, footer, size }. Hidden by default.
  const MODAL_SIZE = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-5xl' };
  function modal(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${MODAL_SIZE[opts.size] || MODAL_SIZE.md} rounded-2xl border shadow-theme-xl">` +
      `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><h2 class="text-lg font-semibold text-heading" data-modal-title>${opts.title || ''}</h2><button type="button" data-modal-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t('common.close')}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="px-6 py-5" data-modal-body>${opts.body || ''}</div>` +
      (opts.footer ? `<div class="flex justify-end gap-3 border-t border-themed px-6 py-4" data-modal-footer>${opts.footer}</div>` : '') +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // drawer(id, opts) — opts: { title, body, footer }. Right-side slide-over, hidden by default.
  function drawer(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-drawer>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-drawer-close></div>` +
      `<div class="surface-card absolute right-0 top-0 flex h-full w-full max-w-lg flex-col border-l shadow-theme-xl">` +
      `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><h2 class="text-lg font-semibold text-heading" data-drawer-title>${opts.title || ''}</h2><button type="button" data-drawer-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t('common.close')}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="flex-1 overflow-y-auto px-6 py-5" data-drawer-body>${opts.body || ''}</div>` +
      (opts.footer ? `<div class="flex justify-end gap-3 border-t border-themed px-6 py-4">${opts.footer}</div>` : '') +
      `</div></div>`
    );
  }
  function openDrawer(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeDrawer(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  function pagination(page, pages) {
    if (pages <= 1) return '';
    return (
      `<div class="flex items-center justify-between border-t border-themed px-5 py-3"><span class="text-xs text-muted">${page} / ${pages}</span><div class="flex gap-2"><button type="button" data-table-prev ${
        page <= 1 ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${icon('chevron-right', { size: 14, className: 'rotate-180' })}${t('common.previous')}</button><button type="button" data-table-next ${
        page >= pages ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${t('common.next')}${icon('chevron-right', { size: 14 })}</button></div></div>`
    );
  }

  // dataTable(opts) — opts: { id, columns:[{key,header,sortable,render}], rows, pageSize, searchable, searchKeys, onRowClick }
  const TABLES = {};
  function dataTable(opts) {
    const id = opts.id;
    TABLES[id] = { ...opts, page: 1, sortKey: null, sortDir: 'asc', search: '' };
    return `<div id="${id}" data-table></div>`;
  }
  function setTableRows(id, rows) {
    const cfg = TABLES[id];
    if (cfg) {
      cfg.rows = rows;
      cfg.page = 1;
      renderTable(id);
    }
  }
  function renderTable(id) {
    const cfg = TABLES[id];
    const wrap = document.getElementById(id);
    if (!cfg || !wrap) return;
    const pageSize = cfg.pageSize || 10;
    const searchable = cfg.searchable === true;
    const searchKeys = cfg.searchKeys || cfg.columns.filter((c) => c.key).map((c) => c.key);

    let rows = cfg.rows;
    if (searchable) rows = Query.searchRows(rows, cfg.search, searchKeys);
    rows = Query.sortRows(rows, cfg.sortKey, cfg.sortDir);
    const total = rows.length;
    const pages = Query.pageCount(total, pageSize);
    if (cfg.page > pages) cfg.page = pages;
    const view = Query.paginate(rows, cfg.page, pageSize).rows;

    const head = cfg.columns
      .map((c) => {
        const sortable = c.sortable !== false && c.key;
        const arrow = sortable && cfg.sortKey === c.key ? icon(cfg.sortDir === 'asc' ? 'arrow-up' : 'arrow-down', { size: 12 }) : '';
        return `<th class="px-5 py-3.5 text-left font-medium text-muted ${sortable ? 'cursor-pointer select-none' : ''}" ${sortable ? `data-sort="${c.key}"` : ''}><span class="inline-flex items-center gap-1.5">${c.header}${arrow}</span></th>`;
      })
      .join('');

    const body = view.length
      ? view
          .map(
            (row) =>
              `<tr ${cfg.onRowClick ? `data-row="${row.id}" class="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"` : 'class="border-b border-themed last:border-0"'}>` +
              cfg.columns.map((c) => `<td class="px-5 py-3.5 text-sm text-body">${c.render ? c.render(row) : row[c.key]}</td>`).join('') +
              `</tr>`
          )
          .join('')
      : `<tr><td colspan="${cfg.columns.length}" class="px-5 py-12 text-center text-sm text-muted">${t('common.noResults')}</td></tr>`;

    wrap.innerHTML =
      (searchable
        ? `<div class="mb-4"><div class="relative max-w-xs"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 16 })}</span><input type="search" data-table-search value="${cfg.search}" placeholder="${t('common.search')}" class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"/></div></div>`
        : '') +
      `<div class="surface-card overflow-hidden rounded-2xl border"><div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="border-b border-themed bg-gray-50/50 dark:bg-gray-900/30">${head}</tr></thead><tbody>${body}</tbody></table></div>${pagination(cfg.page, pages)}</div>`;
  }

  // ============================================================
  // filterBar(kind) — 'assets' (Itsm asset filters) or 'incidents' (Itsm incident filters).
  // ============================================================
  function filterBar(kind) {
    const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';
    const opt = (v, label, sel) => `<option value="${v}" ${sel ? 'selected' : ''}>${label}</option>`;
    if (kind === 'incidents') {
      const f = Itsm.get().incidentFilters;
      const hasActive = !!f.query || !!f.status || !!f.priority || !!f.category;
      return (
        `<div class="surface-card mb-4 flex flex-wrap items-center gap-3 rounded-xl border p-3" data-filterbar="incidents">` +
        `<div class="relative min-w-[220px] flex-1"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 16 })}</span><input data-filter="query" value="${(f.query || '').replace(/"/g, '&quot;')}" placeholder="${t('incidents.searchPlaceholder')}" class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body focus-ring"/></div>` +
        `<select data-filter="status" class="${selectCls}">${opt('', t('incidents.filters.allStatuses'), !f.status) + Data.INCIDENT_STATUSES.map((s) => opt(s, t('incidentStatuses.' + s), s === f.status)).join('')}</select>` +
        `<select data-filter="priority" class="${selectCls}">${opt('', t('incidents.filters.allPriorities'), !f.priority) + Data.INCIDENT_PRIORITIES.map((p) => opt(p, t('priorities.' + p), p === f.priority)).join('')}</select>` +
        `<select data-filter="category" class="${selectCls}">${opt('', t('incidents.filters.allCategories'), !f.category) + Data.INCIDENT_CATEGORIES.map((c) => opt(c, t('incidentCategories.' + c), c === f.category)).join('')}</select>` +
        (hasActive ? `<button type="button" data-filter-clear="incidents" class="inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-muted hover:text-body">${icon('x', { size: 14 })} ${t('common.clear')}</button>` : '') +
        `</div>`
      );
    }
    const f = Itsm.get().assetFilters;
    const hasActive = !!f.query || !!f.type || !!f.status || !!f.department;
    return (
      `<div class="surface-card mb-4 flex flex-wrap items-center gap-3 rounded-xl border p-3" data-filterbar="assets">` +
      `<div class="relative min-w-[220px] flex-1"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 16 })}</span><input data-filter="query" value="${(f.query || '').replace(/"/g, '&quot;')}" placeholder="${t('assets.searchPlaceholder')}" class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body focus-ring"/></div>` +
      `<select data-filter="type" class="${selectCls}">${opt('', t('assets.filters.allTypes'), !f.type) + Data.ASSET_TYPES.map((ty) => opt(ty, t('assetTypes.' + ty), ty === f.type)).join('')}</select>` +
      `<select data-filter="status" class="${selectCls}">${opt('', t('assets.filters.allStatuses'), !f.status) + Data.ASSET_STATUSES.map((s) => opt(s, t('assetStatuses.' + s), s === f.status)).join('')}</select>` +
      `<select data-filter="department" class="${selectCls}">${opt('', t('assets.filters.allDepartments'), !f.department) + Data.DEPARTMENTS.map((d) => opt(d.id, t('departments.' + d.nameKey), d.id === f.department)).join('')}</select>` +
      (hasActive ? `<button type="button" data-filter-clear="assets" class="inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-muted hover:text-body">${icon('x', { size: 14 })} ${t('common.clear')}</button>` : '') +
      `</div>`
    );
  }

  // ============================================================
  // Chrome: public navbar / footer
  // ============================================================
  const PUBLIC_LINKS = [
    { href: 'recursos.html', key: 'nav.features' },
    { href: 'precos.html', key: 'nav.pricing' },
    { href: 'sobre.html', key: 'nav.about' },
    { href: 'contato.html', key: 'nav.contact' },
  ];

  function renderPublicNavbar() {
    const dark = UIState.get().darkMode;
    const isAuth = Auth.isAuthenticated();
    const here = window.location.pathname.split('/').pop() || 'index.html';
    const linkCls = (l) =>
      `rounded-lg px-3 py-2 text-sm font-medium transition ${l.href === here ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'}`;
    const links = PUBLIC_LINKS.map((l) => `<a href="${l.href}" class="${linkCls(l)}">${t(l.key)}</a>`).join('');
    const mobileLinks = PUBLIC_LINKS.map((l) => `<a href="${l.href}" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t(l.key)}</a>`).join('');
    const cta = `<a href="${isAuth ? 'app.html' : 'login.html'}" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${isAuth ? t('nav.appArea') : t('nav.login')}</a>`;
    const mobileCta = `<a href="${isAuth ? 'app.html' : 'login.html'}" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${isAuth ? t('nav.appArea') : t('nav.login')}</a>`;

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">${icon('server', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<nav class="ml-6 hidden items-center gap-1 lg:flex">${links}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      langDropdown('tx-lang') +
      cta +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">${mobileLinks}<div class="mt-2 flex flex-col gap-2 border-t border-themed pt-3">${mobileCta}</div></nav></div>`
    );
  }

  function renderPublicFooter() {
    const year = new Date().getFullYear();
    const links = [
      ['nav.features', 'recursos.html'],
      ['nav.pricing', 'precos.html'],
      ['nav.about', 'sobre.html'],
      ['nav.contact', 'contato.html'],
    ]
      .map((l) => `<a href="${l[1]}" class="text-muted transition hover:text-brand-600">${t(l[0])}</a>`)
      .join('');
    const social = ['github', 'slack', 'globe']
      .map((ic) => `<a href="#" aria-label="${ic}" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">${icon(ic, { size: 16 })}</a>`)
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">` +
      `<div class="flex flex-col items-start justify-between gap-8 lg:flex-row">` +
      `<div class="max-w-sm"><a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">${icon('server', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a><p class="mt-4 text-sm text-muted">${t('landing.footer.tagline')}</p></div>` +
      `<div class="flex flex-wrap gap-x-10 gap-y-2 text-sm">${links}</div></div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('landing.footer.rights')}</p><div class="flex items-center gap-3">${social}</div></div>` +
      `</div>`
    );
  }

  // ============================================================
  // Chrome: app sidebar / topbar / footer
  // ============================================================
  const APP_SECTIONS = [
    {
      titleKey: 'appNav.main',
      items: [
        { href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' },
        { href: 'app-ativos.html', labelKey: 'appNav.assets', icon: 'server' },
        { href: 'app-incidentes.html', labelKey: 'appNav.incidents', icon: 'alert-octagon' },
      ],
    },
    {
      titleKey: 'appNav.manage',
      items: [
        { href: 'app-mudancas.html', labelKey: 'appNav.changes', icon: 'git-branch' },
        { href: 'app-licencas.html', labelKey: 'appNav.licenses', icon: 'key' },
        { href: 'app-inventario.html', labelKey: 'appNav.inventory', icon: 'layers' },
      ],
    },
    {
      titleKey: 'appNav.system',
      items: [{ href: 'app-configuracoes.html', labelKey: 'appNav.settings', icon: 'settings' }],
    },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    const here = window.location.pathname.split('/').pop() || 'app.html';
    const navCls = (active) =>
      `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${active ? 'is-sidebar-active' : 'is-sidebar-inactive'}`;

    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`}<ul class="flex flex-col gap-1">${section.items
          .map((item) => {
            const active = item.href === here;
            return `<li><a href="${item.href}" class="${navCls(active)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, { size: 20 })}${collapsed ? '' : `<span class="flex-1">${t(item.labelKey)}</span>`}</a></li>`;
          })
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">${icon('server', { size: 18 })}</span>${collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`}</a>` +
      (collapsed ? '' : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed ? '' : `<div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10"><p class="text-xs font-medium text-muted">${t('appNav.proTitle')}</p><p class="mt-0.5 text-sm font-semibold text-heading">${t('appNav.proDesc')}</p><a href="app-ativos.html" class="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600">${t('appNav.manageCmdb')}</a></div>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', { size: 20 })}${collapsed ? '' : `<span>${t('appNav.logout')}</span>`}</button>` +
      `</div>`
    );
  }

  const NOTIFICATIONS = [
    { id: 1, key: 'newIncident', name: 'INC-2065', time: 'Há 5 min', read: false },
    { id: 2, key: 'slaBreach', name: 'INC-2042', time: 'Há 22 min', read: false },
    { id: 3, key: 'changeApproval', name: 'CHG-506', time: 'Há 1 hora', read: false },
  ];

  function renderTopbar() {
    const dark = UIState.get().darkMode;
    const user = Auth.getUser();
    const notifs = NOTIFICATIONS.map(
      (n) =>
        `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1 flex h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-gray-300' : 'bg-brand-500'}"></span><div class="flex-1"><p class="text-sm font-medium text-heading">${t('notifications.' + n.key, { name: n.name })}</p><p class="text-xs text-muted">${n.time}</p></div></li>`
    ).join('');

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<div class="hidden md:block"><div class="relative"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="text" placeholder="${t('appNav.searchPlaceholder')}" class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-12 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[360px]"/><kbd class="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-themed bg-white px-1.5 py-0.5 text-xs text-muted dark:bg-gray-900">⌘ K</kbd></div></div>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      langDropdown('tx-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      `<div class="relative" id="tx-notif"><button type="button" data-action="toggle-menu" data-menu="#tx-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button><div id="tx-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 divide-themed overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="tx-profile"><button type="button" data-action="toggle-menu" data-menu="#tx-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${(user && user.name) || 'Convidado'}</span><span class="block text-xs text-muted">${(user && user.role) || '—'}</span></span>${avatar((user && user.name) || '?', 'md')}${icon('chevron-down', { size: 16, className: 'text-muted' })}</button><div id="tx-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${(user && user.name) || 'Convidado'}</p><p class="text-xs text-muted">${(user && user.email) || ''}</p></div><ul class="py-1"><li><a href="app-configuracoes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('settings', { size: 16 })} ${t('appNav.settings')}</a></li></ul><div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  function renderAppFooter() {
    const year = new Date().getFullYear();
    return `<div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('landing.footer.rights')}</p><div class="flex items-center gap-4 text-xs text-muted"><a href="#" class="hover:text-brand-500">${t('landing.footer.docs')}</a><a href="#" class="hover:text-brand-500">${t('landing.footer.help')}</a></div></div>`;
  }

  // ============================================================
  // Cookie banner + toasts
  // ============================================================
  function renderCookieBanner() {
    const ui = UIState.get();
    if (!ui.showCookieBanner) return '';
    return (
      `<div class="surface-card fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border p-5 shadow-theme-xl">` +
      `<div class="flex gap-3"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('cookie', { size: 20 })}</span>` +
      `<div class="flex-1"><p class="text-sm font-semibold text-heading">${t('cookie.title')}</p><p class="mt-1 text-xs text-muted">${t('cookie.desc')} <a href="#" class="text-brand-500 hover:underline">${t('cookie.policy')}</a></p>` +
      `<div class="mt-3 flex gap-2"><button type="button" data-action="accept-cookies" class="h-9 rounded-lg bg-brand-500 px-4 text-xs font-medium text-white hover:bg-brand-600">${t('cookie.accept')}</button><button type="button" data-action="decline-cookies" class="h-9 rounded-lg border border-themed px-4 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('cookie.decline')}</button></div></div></div></div>`
    );
  }
  function updateCookieBanner() {
    const el = document.getElementById('tx-cookie');
    if (el) el.innerHTML = renderCookieBanner();
  }

  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check-circle', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderPublicNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderPublicFooter();
  }
  function updateSidebar() {
    const el = document.getElementById('tx-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('tx-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateAppFooter() {
    const el = document.getElementById('tx-app-footer');
    if (el) el.innerHTML = renderAppFooter();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('tx-sidebar');
    const overlay = document.getElementById('tx-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest(
      '[data-action], [data-sort], [data-table-prev], [data-table-next], [data-tab], [data-modal-close], [data-drawer-close], [data-approve], [data-renew], [data-filter-clear]'
    );

    const action = trigger && trigger.getAttribute('data-action');
    if (!trigger || (action !== 'toggle-menu' && action !== 'toggle-lang')) {
      closeAllMenus();
    }

    // Change-board card click -> page hook.
    const changeCardEl = e.target.closest('[data-change]');
    if (changeCardEl && !e.target.closest('[data-approve]') && !trigger) {
      if (typeof global.onChangeOpen === 'function') global.onChangeOpen(Number(changeCardEl.getAttribute('data-change')));
      return;
    }
    // Generic dataTable row click -> page hook.
    const rowEl = e.target.closest('[data-row]');
    if (rowEl && !trigger) {
      const wrap = rowEl.closest('[data-table]');
      const cfg = wrap && TABLES[wrap.id];
      if (cfg && typeof cfg.onRowClick === 'function') {
        cfg.onRowClick(Number(rowEl.getAttribute('data-row')));
        return;
      }
    }

    if (!trigger) return;

    // Approve change (card or drawer).
    if (trigger.hasAttribute('data-approve')) {
      e.stopPropagation();
      if (typeof global.onChangeApprove === 'function') global.onChangeApprove(Number(trigger.getAttribute('data-approve')));
      return;
    }
    // Renew license.
    if (trigger.hasAttribute('data-renew')) {
      if (typeof global.onLicenseRenew === 'function') global.onLicenseRenew(Number(trigger.getAttribute('data-renew')));
      return;
    }
    // Clear filter bar.
    if (trigger.hasAttribute('data-filter-clear')) {
      const kind = trigger.getAttribute('data-filter-clear');
      if (kind === 'incidents') Itsm.resetIncidentFilters();
      else Itsm.resetAssetFilters();
      if (typeof global.onFilterChange === 'function') global.onFilterChange();
      return;
    }

    // Tab switching (self-contained).
    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (wrap && typeof global.onTabChange === 'function') global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      return;
    }

    // Generic dataTable interactions.
    if (trigger.hasAttribute('data-sort')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      const key = trigger.getAttribute('data-sort');
      if (cfg.sortKey === key) cfg.sortDir = cfg.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        cfg.sortKey = key;
        cfg.sortDir = 'asc';
      }
      renderTable(wrap.id);
      return;
    }
    if (trigger.hasAttribute('data-table-prev') || trigger.hasAttribute('data-table-next')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.page += trigger.hasAttribute('data-table-next') ? 1 : -1;
      renderTable(wrap.id);
      return;
    }

    if (trigger.hasAttribute('data-modal-close')) {
      closeModal(trigger.closest('[data-modal]'));
      return;
    }
    if (trigger.hasAttribute('data-drawer-close')) {
      closeDrawer(trigger.closest('[data-drawer]'));
      return;
    }

    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'public') updateNavbar();
        else if (SHELL === 'app') updateTopbar();
        if (typeof global.onThemeChange === 'function') setTimeout(global.onThemeChange, 50);
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu':
        document.getElementById('tx-mobile-menu') && document.getElementById('tx-mobile-menu').classList.toggle('hidden');
        break;
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
      case 'accept-cookies':
        UIState.acceptCookies();
        updateCookieBanner();
        break;
      case 'decline-cookies':
        UIState.declineCookies();
        updateCookieBanner();
        break;
    }
  }

  function applyFilter(filter) {
    const bar = filter.closest('[data-filterbar]');
    const kind = bar ? bar.getAttribute('data-filterbar') : 'assets';
    const key = filter.getAttribute('data-filter');
    const val = filter.value;
    if (kind === 'incidents') Itsm.setIncidentFilters({ [key]: val });
    else Itsm.setAssetFilters({ [key]: val });
    if (typeof global.onFilterChange === 'function') global.onFilterChange();
    if (filter.tagName === 'INPUT') {
      const again = document.querySelector('[data-filterbar="' + kind + '"] [data-filter="' + key + '"]');
      if (again) {
        again.focus();
        const v = again.value;
        again.setSelectionRange(v.length, v.length);
      }
    }
  }

  function handleInput(e) {
    // Generic dataTable search.
    const search = e.target.closest('[data-table-search]');
    if (search) {
      const wrap = search.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.search = search.value;
      cfg.page = 1;
      renderTable(wrap.id);
      const input = document.querySelector(`#${wrap.id} [data-table-search]`);
      if (input) {
        input.focus();
        const v = input.value;
        input.setSelectionRange(v.length, v.length);
      }
      return;
    }
    // Filter bar text inputs.
    const filter = e.target.closest('[data-filter]');
    if (filter && filter.tagName === 'INPUT') applyFilter(filter);
  }

  function handleChange(e) {
    const filter = e.target.closest('[data-filter]');
    if (filter && filter.tagName === 'SELECT') applyFilter(filter);
  }

  // ============================================================
  // Init
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed backdrop-blur"></header>` +
      `<main id="tx-main" class="flex-1">${inner}</main>` +
      `<footer id="tx-footer" class="border-t border-themed surface-card"></footer>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="tx-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="tx-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="tx-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">${inner}</div></main>` +
      `<footer id="tx-app-footer" class="surface-header border-t px-4 py-4 md:px-6 2xl:px-10"></footer>` +
      `</div>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
        updateCookieBanner();
      } else if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateAppFooter();
        updateSidebarMobile();
        updateCookieBanner();
      }
    };
    renderChrome();

    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden), [data-drawer]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
      }
    });

    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  // Expose helpers for pages.
  global.UI = {
    t, lang, fmtDate, fmtCurrency, fromNow, icon, notify,
    avatar, badge, statusPill, incidentStatusPill, priorityPill, riskBadge,
    assetTypeIcon, slaBadge, licenseRow, changeCard,
    kpiCard, emptyState, breadcrumb, pageHeader, switchToggle,
    tabs, modal, openModal, closeModal, drawer, openDrawer, closeDrawer,
    dataTable, renderTable, setTableRows, pagination, filterBar,
  };
  global.Layout = { init, updateSidebar, updateTopbar, updateNavbar, updateFooter };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
