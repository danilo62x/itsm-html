/* ===== ITSM store — mirrors React useItsmStore. Persist key: "it-itsm" =====
   Holds assets / incidents / changes / licenses + persisted filters. Mutations
   (add/update/status/move/approve/renew) re-emit to subscribers so pages re-render. */
(function (global) {
  const STORAGE_KEY = 'it-itsm';

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }
  const nowIso = () => new Date().toISOString();
  const today = () => new Date().toISOString().slice(0, 10);
  const daysFromNow = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

  let assetSeq = 1000;
  let eventSeq = 5000;

  const EMPTY_ASSET_FILTERS = { query: '', type: '', status: '', department: '' };
  const EMPTY_INCIDENT_FILTERS = { query: '', status: '', priority: '', category: '' };

  let state = {
    assets: clone(Data.ASSETS),
    incidents: clone(Data.INCIDENTS),
    changes: clone(Data.CHANGES),
    licenses: clone(Data.LICENSES),
    assetFilters: { ...EMPTY_ASSET_FILTERS },
    incidentFilters: { ...EMPTY_INCIDENT_FILTERS },
  };
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        state = {
          assets: p.assets || state.assets,
          incidents: p.incidents || state.incidents,
          changes: p.changes || state.changes,
          licenses: p.licenses || state.licenses,
          assetFilters: { ...EMPTY_ASSET_FILTERS, ...(p.assetFilters || {}) },
          incidentFilters: { ...EMPTY_INCIDENT_FILTERS, ...(p.incidentFilters || {}) },
        };
        const maxId = Math.max(0, ...state.assets.map((a) => a.id));
        if (maxId >= assetSeq) assetSeq = maxId + 1;
      }
    } catch (_) {}
  }
  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          assets: state.assets,
          incidents: state.incidents,
          changes: state.changes,
          licenses: state.licenses,
          assetFilters: state.assetFilters,
          incidentFilters: state.incidentFilters,
        })
      );
    } catch (_) {}
  }
  function emit() {
    persist();
    listeners.forEach((cb) => cb(state));
  }
  function patch(list, id, fn) {
    return list.map((x) => (x.id === id ? fn(x) : x));
  }

  const Store = {
    get: () => state,
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },

    getAsset: (id) => state.assets.find((a) => a.id === id),
    getIncident: (id) => state.incidents.find((i) => i.id === id),
    getChange: (id) => state.changes.find((c) => c.id === id),
    getLicense: (id) => state.licenses.find((l) => l.id === id),

    // Assets
    addAsset(input) {
      const id = ++assetSeq;
      const asset = {
        id,
        tag: input.tag,
        name: input.name,
        type: input.type,
        status: input.status,
        owner: input.owner,
        department: input.department,
        manufacturer: input.manufacturer,
        model: input.model,
        acquiredAt: today(),
        warrantyUntil: daysFromNow(365),
        cost: input.cost,
        specs: [],
        history: [{ id: ++eventSeq, kind: 'created', detail: input.tag, at: nowIso() }],
      };
      state.assets = [asset, ...state.assets];
      emit();
      return asset;
    },
    updateAsset(id, p) {
      state.assets = patch(state.assets, id, (a) => ({ ...a, ...p }));
      emit();
    },
    setAssetStatus(id, status) {
      state.assets = patch(state.assets, id, (a) => ({
        ...a,
        status,
        history: [...a.history, { id: ++eventSeq, kind: 'status', detail: status, at: nowIso() }],
      }));
      emit();
    },

    // Incidents
    setIncidentStatus(id, status) {
      state.incidents = patch(state.incidents, id, (i) => ({
        ...i,
        status,
        updatedAt: nowIso(),
        resolvedAt: status === 'resolvido' ? nowIso() : null,
      }));
      emit();
    },
    assignIncident(id, assignee) {
      state.incidents = patch(state.incidents, id, (i) => ({ ...i, assignee, updatedAt: nowIso() }));
      emit();
    },

    // Changes
    moveChangeStage(id, status) {
      state.changes = patch(state.changes, id, (c) => ({ ...c, status }));
      emit();
    },
    approveChange(id, approver) {
      state.changes = patch(state.changes, id, (c) =>
        c.status === 'solicitada' ? { ...c, status: 'aprovada', approver } : c
      );
      emit();
    },

    // Licenses
    renewLicense(id, months) {
      months = months || 12;
      state.licenses = patch(state.licenses, id, (l) => ({ ...l, expiresAt: daysFromNow(months * 30) }));
      emit();
    },

    // Filters
    setAssetFilters(p) {
      state.assetFilters = { ...state.assetFilters, ...p };
      emit();
    },
    resetAssetFilters() {
      state.assetFilters = { ...EMPTY_ASSET_FILTERS };
      emit();
    },
    setIncidentFilters(p) {
      state.incidentFilters = { ...state.incidentFilters, ...p };
      emit();
    },
    resetIncidentFilters() {
      state.incidentFilters = { ...EMPTY_INCIDENT_FILTERS };
      emit();
    },

    reset() {
      state = {
        assets: clone(Data.ASSETS),
        incidents: clone(Data.INCIDENTS),
        changes: clone(Data.CHANGES),
        licenses: clone(Data.LICENSES),
        assetFilters: { ...EMPTY_ASSET_FILTERS },
        incidentFilters: { ...EMPTY_INCIDENT_FILTERS },
      };
      emit();
    },
  };

  load();
  global.Itsm = Store;
})(window);
