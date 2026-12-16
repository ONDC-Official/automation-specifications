// Shared by every GCR flow step. Prepended to each step's generate code.
// One template per retail domain/version (src/domains), keyed "<domain>@<version>":
// the catalogue GCR serves, a sample buyer search intent, and the field S7 breaks.
const GCR_TEMPLATES = __GCR_TEMPLATES__;
let GCR_BASE = null;

const gcrFirst = (value) => (Array.isArray(value) ? value[0] : value);
const gcrClone = (value) => JSON.parse(JSON.stringify(value));

// Picks the template of the session's domain and version. Every step calls it first.
function gcrSelect(payload) {
  const context = payload?.context || {};
  const key = context.domain + "@" + (context.core_version || context.version);
  if (!GCR_TEMPLATES[key]) throw new Error("GCR has no catalogue for " + key);
  GCR_BASE = GCR_TEMPLATES[key];
  return GCR_BASE;
}

// City for the transaction: the form value, else the one seen earlier.
function gcrCity(sessionData) {
  const city = [
    gcrFirst(sessionData?.user_inputs?.city_code),
    gcrFirst(sessionData?.city_code),
  ].find((value) => typeof value === "string" && value.trim() !== "");
  return city || "std:080";
}

// Subscriber ID that stands for a buyer app in S2 and S9.
function gcrTestBuyerId(sessionData) {
  return sessionData?.gcr?.testBuyerId || "gcr-test-buyer.workbench.ondc.org";
}

// URI of that buyer app. A testing session supplies one the workbench can route.
function gcrTestBuyerUri(sessionData) {
  return sessionData?.gcr?.testBuyerUri || "https://" + gcrTestBuyerId(sessionData);
}

// The search GCR sends: payment terms only, whatever the domain.
function gcrIntent(tags) {
  const intent = {
    payment: {
      "@ondc/org/buyer_app_finder_fee_type": "percent",
      "@ondc/org/buyer_app_finder_fee_amount": "0",
    },
  };
  if (tags && tags.length) intent.tags = tags;
  return { intent };
}

// A buyer app's search in the session's domain, plus the GCR tags of the case.
// Incremental subscriptions carry no bap_terms, as in the retail flows.
function gcrSampleSearch(tags) {
  const intent = gcrClone(GCR_BASE.searchIntent);
  const extra = tags || [];
  if (extra.some((t) => t.code === "catalog_inc")) {
    intent.tags = (intent.tags || []).filter((t) => t.code !== "bap_terms");
  }
  intent.tags = [...(intent.tags || []), ...extra];
  if (!intent.tags.length) delete intent.tags;
  return { intent };
}

const gcrIncrementalTag = (mode) => ({
  code: "catalog_inc",
  list: [{ code: "mode", value: mode }],
});

const gcrAutoTag = (auto) => ({
  code: "catalog_full",
  list: [{ code: "auto", value: String(auto) }],
});

const gcrTagValue = (obj, code, key) =>
  (obj?.tags || []).find((t) => t.code === code)?.list?.find((l) => l.code === key)?.value;

// Provider IDs the mock GCR serves to buyer apps.
const GCR_PROVIDER_IDS = ["P1", "P2"];

function gcrProvider(id) {
  const provider = gcrClone(GCR_BASE.catalog["bpp/providers"][0]);
  const n = id.replace(/\D/g, "") || "1";
  provider.id = id;
  provider.descriptor.name = "GCR Mock Store " + n;
  provider.descriptor.short_desc = provider.descriptor.name;
  provider.descriptor.long_desc = provider.descriptor.name;
  provider.time = { label: "enable", timestamp: new Date().toISOString() };
  return provider;
}

function gcrDescriptor() {
  return gcrClone(GCR_BASE.catalog["bpp/descriptor"]);
}

// Full catalogue for the given providers (one page when a single ID is given).
// F&B catalogues have no catalogue-level fulfillments.
function gcrCatalog(providerIds) {
  const catalog = {};
  if (GCR_BASE.catalog["bpp/fulfillments"]) {
    catalog["bpp/fulfillments"] = gcrClone(GCR_BASE.catalog["bpp/fulfillments"]);
  }
  catalog["bpp/descriptor"] = gcrDescriptor();
  catalog["bpp/providers"] = providerIds.map(gcrProvider);
  return { catalog };
}

// A provider added through an incremental on_search (S6). In an incremental update a
// location time range is an open/close window (ISO timestamps), not opening hours, so
// the opening hours stay in the provider's timing tag only.
function gcrNewProvider(id) {
  const provider = gcrProvider(id);
  for (const location of provider.locations || []) {
    if (location.time) delete location.time.range;
  }
  return provider;
}

// Index: the provider IDs of one seller app, sent on the search's message_id.
function gcrIndex(providerIds) {
  return {
    catalog: {
      "bpp/descriptor": gcrDescriptor(),
      "bpp/providers": providerIds.map((id) => ({ id })),
    },
  };
}

// First item a buyer can order on its own (F&B customisations are not).
function gcrPrimaryItem(provider) {
  return (
    provider.items.find((item) => gcrTagValue(item, "type", "type") !== "customization") ||
    provider.items[0]
  );
}

// Incremental update: one provider with one modified and one added item.
// The modified item drops its price by 10%; the added one is a plain copy of it,
// without links to variant or customisation groups the update does not carry.
function gcrIncrementalCatalog(providerId) {
  const provider = gcrProvider(providerId);
  const now = new Date().toISOString();
  const modified = gcrClone(gcrPrimaryItem(provider));
  const mrp = Number(modified.price.maximum_value || modified.price.value);
  modified.price.value = (mrp * 0.9).toFixed(2);
  if (modified.time) modified.time.timestamp = now;
  const added = gcrClone(modified);
  added.id = modified.id + "NEW";
  added.descriptor.name = added.descriptor.name + " (new)";
  delete added.parent_item_id;
  if (added.tags) added.tags = added.tags.filter((t) => t.code !== "custom_group");
  return {
    catalog: {
      "bpp/providers": [
        {
          id: provider.id,
          time: { label: "enable", timestamp: now },
          items: [modified, added],
        },
      ],
    },
  };
}

// Catalogue with a provider-level error (B4): P2 has no locations.
function gcrCatalogWithProviderError() {
  const message = gcrCatalog(GCR_PROVIDER_IDS);
  message.catalog["bpp/providers"][1].locations = [];
  return message;
}

// Removes a field the domain's schema or L1 rules require, so GCR NACKs it (S7).
function gcrInvalidate(message) {
  const path = GCR_BASE.invalidate;
  let node = message;
  for (const key of path.slice(0, -1)) node = node?.[key];
  if (node) delete node[path[path.length - 1]];
  return message;
}

function gcrProviderIds(sessionData) {
  const ids = (sessionData?.on_search_provider_ids || []).flat().filter(Boolean);
  return ids.length ? ids : ["P1"];
}

const gcrProviderPath = (id) =>
  "message.catalog.bpp/providers[?(@.id=='" + id + "')]";

// catalog_rejection is the domain's: its errors go where the domain's spec puts them,
// under message (RET10) or at the top of the payload (RET13, RET15, RET16 1.2.5). The
// workbench reads that from the deployed spec when it creates the session.
function gcrRejectionErrors(payload, sessionData, errors) {
  if (sessionData?.gcr?.catalogRejectionErrors === "errors") {
    delete payload.message;
    payload.errors = errors;
  } else {
    payload.message = { errors };
  }
  return payload;
}

// Incremental subscriptions and updates are not tied to one city.
function gcrAllCities(payload) {
  payload.context.city = "*";
  return payload;
}

function gcrSetCity(payload, sessionData) {
  payload.context.city = gcrCity(sessionData);
  return payload;
}
