/* ===== Query helpers — generic table search/sort/paginate + ITSM domain filters & metrics =====
   Ports React data/query.ts. Backs the CMDB table, incident filters, change board,
   license views and dashboard metrics. */
(function (global) {
  // ---- Generic table helpers (search / sort / paginate) ----
  function getValue(row, key) {
    return key.split('.').reduce((o, k) => (o == null ? o : o[k]), row);
  }

  function searchRows(list, query, keys) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter((row) =>
      keys.some((k) => {
        const v = getValue(row, k);
        return v != null && String(v).toLowerCase().includes(q);
      })
    );
  }

  function sortRows(list, key, dir) {
    if (!key) return list;
    const out = [...list];
    out.sort((a, b) => {
      const av = getValue(a, key);
      const bv = getValue(b, key);
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return dir === 'desc' ? bv - av : av - bv;
      const cmp = String(av).localeCompare(String(bv));
      return dir === 'desc' ? -cmp : cmp;
    });
    return out;
  }

  // 1-based page slice + meta.
  function paginate(list, page, pageSize) {
    const total = list.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), pageCount);
    const start = (safePage - 1) * pageSize;
    return { rows: list.slice(start, start + pageSize), total, page: safePage, pageCount };
  }

  function pageCount(total, perPage) {
    return Math.max(1, Math.ceil(total / perPage));
  }

  // ---- Assets: search / filter ----
  function searchAssets(list, query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.tag.toLowerCase().includes(q) ||
        a.manufacturer.toLowerCase().includes(q) ||
        a.model.toLowerCase().includes(q) ||
        (a.owner ? a.owner.toLowerCase().includes(q) : false)
    );
  }

  function filterAssets(list, f) {
    f = f || {};
    let out = list;
    if (f.query) out = searchAssets(out, f.query);
    if (f.type) out = out.filter((a) => a.type === f.type);
    if (f.status) out = out.filter((a) => a.status === f.status);
    if (f.department) out = out.filter((a) => a.department === f.department);
    return out;
  }

  // ---- Incidents: filter ----
  function filterIncidents(list, f) {
    f = f || {};
    let out = list;
    if (f.query) {
      const q = f.query.trim().toLowerCase();
      out = out.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.ref.toLowerCase().includes(q) ||
          i.requester.toLowerCase().includes(q) ||
          (i.assignee ? i.assignee.toLowerCase().includes(q) : false)
      );
    }
    if (f.status) out = out.filter((i) => i.status === f.status);
    if (f.priority) out = out.filter((i) => i.priority === f.priority);
    if (f.category) out = out.filter((i) => i.category === f.category);
    return out;
  }

  // ---- SLA computation ----
  // state: 'on-time' | 'due-soon' | 'breached' | 'met'
  function computeSla(incident, now) {
    now = now == null ? Date.now() : now;
    const dueAt = incident.resolutionDue;
    const hoursLeft = (new Date(dueAt).getTime() - now) / 3600000;
    if (incident.status === 'resolvido') return { state: 'met', hoursLeft, dueAt };
    if (hoursLeft < 0) return { state: 'breached', hoursLeft, dueAt };
    if (hoursLeft <= 2) return { state: 'due-soon', hoursLeft, dueAt };
    return { state: 'on-time', hoursLeft, dueAt };
  }

  // ---- Changes: board grouping ----
  function changesByStage(list) {
    const out = {};
    for (const stage of Data.CHANGE_STAGES) out[stage] = [];
    for (const c of list) out[c.status].push(c);
    return out;
  }

  // ---- Licenses ----
  function licenseStatus(license, now) {
    now = now == null ? Date.now() : now;
    const days = (new Date(license.expiresAt).getTime() - now) / 86400000;
    if (days < 0) return 'vencida';
    if (days <= 30) return 'a-vencer';
    return 'ativa';
  }

  function daysUntil(iso, now) {
    now = now == null ? Date.now() : now;
    return Math.round((new Date(iso).getTime() - now) / 86400000);
  }

  function expiringLicenses(list, withinDays) {
    withinDays = withinDays == null ? 60 : withinDays;
    return list
      .filter((l) => daysUntil(l.expiresAt) <= withinDays)
      .sort((a, b) => daysUntil(a.expiresAt) - daysUntil(b.expiresAt));
  }

  // ---- Dashboard metrics ----
  function computeMetrics(assets, incidents, changes, licenses, now) {
    now = now == null ? Date.now() : now;
    const openIncidents = incidents.filter((i) => Data.ACTIVE_INCIDENT_STATUSES.includes(i.status)).length;
    const activeAssets = assets.filter((a) => a.status !== 'baixado').length;

    const tracked = incidents.filter((i) => i.status !== 'resolvido');
    const ok = tracked.filter((i) => computeSla(i, now).state !== 'breached').length;
    const slaCompliance = tracked.length === 0 ? 100 : Math.round((ok / tracked.length) * 100);

    const pendingChanges = changes.filter((c) => c.status === 'solicitada' || c.status === 'aprovada').length;
    const expiring = expiringLicenses(licenses, 30).length;
    const breached = incidents.filter(
      (i) => Data.ACTIVE_INCIDENT_STATUSES.includes(i.status) && computeSla(i, now).state === 'breached'
    ).length;
    const unassigned = incidents.filter(
      (i) => i.assignee == null && Data.ACTIVE_INCIDENT_STATUSES.includes(i.status)
    ).length;

    return { openIncidents, activeAssets, slaCompliance, pendingChanges, expiringLicenses: expiring, breached, unassigned };
  }

  function assetsByType(assets) {
    return Data.ASSET_TYPES.map((type) => ({ type, count: assets.filter((a) => a.type === type).length }));
  }

  function inventoryByDepartment(assets) {
    return Data.DEPARTMENTS.map((d) => {
      const inDept = assets.filter((a) => a.department === d.id);
      const byType = {};
      for (const type of Data.ASSET_TYPES) byType[type] = inDept.filter((a) => a.type === type).length;
      return { department: d.id, nameKey: d.nameKey, total: inDept.length, byType };
    });
  }

  function valueByType(assets) {
    return Data.ASSET_TYPES.map((type) => ({
      type,
      value: assets.filter((a) => a.type === type).reduce((s, a) => s + a.cost, 0),
    }));
  }

  global.Query = {
    searchRows,
    sortRows,
    paginate,
    pageCount,
    searchAssets,
    filterAssets,
    filterIncidents,
    computeSla,
    changesByStage,
    licenseStatus,
    daysUntil,
    expiringLicenses,
    computeMetrics,
    assetsByType,
    inventoryByDepartment,
    valueByType,
  };
})(window);
