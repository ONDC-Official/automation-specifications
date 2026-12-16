#!/usr/bin/env node
// Writes src/domains/<DOMAIN>@<VERSION>.json, the template GCR uses for each retail
// domain/version, from that domain's own discovery flows on its release-eks-* branch:
//   catalog       the full-catalogue on_search, cut down to one provider and a few items
//   searchIntent  the intent of the domain's full-catalogue search (buyer sample steps)
//   invalidate    the path S7 deletes from a valid on_search message to get a NACK
// Whether GCR can run a domain/version is not decided here: the config service checks the
// deployed spec for every action the GCR flows use.
// The templates are committed. Rerun this when a retail discovery flow changes, then
// review the diff and run the GCR checks.
//   node extract.js <automation-specifications clone>    (a bare or blobless clone works)
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const yaml = require("js-yaml");

const OUT = path.join(__dirname, "src", "domains");
const FULL_120 = "Search_and_Custom_Menu__Full_Catalog_City_";
const FULL_125 = "Discovery_Flow_full_catalog";
// The provider id: L1 requires it in every retail domain (schemas do not). RET18 accepts
// an on_search without the provider descriptor, the field S7 used to drop.
const PROVIDER_ID = ["catalog", "bpp/providers", 0, "id"];

// Where each template comes from. `catalog` is a flow step's defaultPayload, or a
// catalogue constant of the flow's helperLib when the step only assigns that constant.
const SOURCES = {
  "RET10@1.2.0": { usecase: "GROCERY", catalog: { file: FULL_120, helper: "RET10GROCERY125Catalog" }, search: { file: FULL_120, step: "search_1" } },
  "RET10@1.2.5": { usecase: "GROCERY", catalog: { file: FULL_125, helper: "RET10GROCERY125Catalog" }, search: { file: FULL_125, step: "search_1" } },
  "RET11@1.2.0": { usecase: "F&B", catalog: { file: FULL_120, step: "on_search" }, search: { file: FULL_120, step: "search" } },
  "RET11@1.2.5": { usecase: "F&B", catalog: { file: "FULL_CATALOG", step: "on_search" }, search: { file: "FULL_CATALOG", step: "search" } },
  "RET12@1.2.0": { usecase: "FASHION", catalog: { file: FULL_120, helper: "RET12FASHION125Catalog" }, search: { file: FULL_120, step: "search_1" } },
  "RET12@1.2.5": { usecase: "FASHION", catalog: { file: FULL_125, step: "on_search" }, search: { file: FULL_125, step: "search" } },
  "RET13@1.2.0": { usecase: "BPC", catalog: { file: FULL_120, step: "on_search1" }, search: { file: FULL_120, step: "search_1" } },
  // The full-catalogue on_search of 1.2.5 has a malformed bpp/descriptor tag.
  "RET13@1.2.5": { usecase: "BPC", catalog: { file: "Catalog_Rejection_Flow", step: "on_search" }, search: { file: FULL_125, step: "search" } },
  "RET14@1.2.0": { usecase: "ELECTRONICS", catalog: { file: FULL_120, step: "on_search1" }, search: { file: FULL_120, step: "search_1" } },
  "RET14@1.2.5": { usecase: "ELECTRONICS", catalog: { file: FULL_125, step: "on_search" }, search: { file: FULL_125, step: "search" } },
  "RET15@1.2.0": { usecase: "APPLIANCES", catalog: { file: FULL_120, step: "on_search1" }, search: { file: FULL_120, step: "search_1" } },
  // The full-catalogue file of 1.2.5 has time_from 0900 unquoted (it parses as 900).
  "RET15@1.2.5": { usecase: "APPLIANCES", catalog: { file: "Discovery_Flow_incremental_catalog_refresh_pull", step: "on_search" }, search: { file: FULL_125, step: "search" } },
  "RET16@1.2.0": { usecase: "HOME&KITCHEN", catalog: { file: FULL_120, step: "on_search1" }, search: { file: FULL_120, step: "search_1" } },
  // The provider of 1.2.5 has no location time or circle; 1.2.0's is complete.
  "RET16@1.2.5": { usecase: "HOME&KITCHEN", catalog: { branch: "RET16@1.2.0", file: FULL_120, step: "on_search1" }, search: { file: FULL_125, step: "search" } },
  "RET18@1.2.0": { usecase: "HEALTH&WELLNESS", catalog: { file: FULL_120, step: "on_search1" }, search: { file: FULL_120, step: "search_1" } },
  "RET18@1.2.5": { usecase: "HEALTH&WELLNESS", catalog: { file: FULL_125, step: "on_search" }, search: { file: FULL_125, step: "search" } },
};

// Per-domain (or per domain/version) choices on top of the generic clean-up below.
const CURATE = {
  // F&B: one item with a single customisation group of two options.
  RET11: { items: ["I1", "C1", "C2"], dropTags: { C1: ["child"], C2: ["child"] } },
  // L1 requires a rating on every provider and item; the source catalogue has none.
  "RET10@1.2.5": { ratings: true },
};

const clone = (v) => JSON.parse(JSON.stringify(v));
const tagValue = (obj, code, key) =>
  (obj?.tags || []).find((t) => t.code === code)?.list?.find((l) => l.code === key)?.value;
const tagValues = (obj, code, key) =>
  (obj?.tags || []).filter((t) => t.code === code).flatMap((t) => t.list.filter((l) => l.code === key).map((l) => l.value));

function gitShow(repo, branch, file) {
  for (const ref of [branch, `origin/${branch}`]) {
    try {
      return execFileSync("git", ["-C", repo, "show", `${ref}:${file}`], { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString();
    } catch {}
  }
  throw new Error(`${branch}:${file} not found in ${repo}`);
}

function loadFlow(repo, key, usecase, file) {
  const [domain, version] = key.split("@");
  const text = gitShow(repo, `release-eks-${domain}-${version}`, `config/flows/${usecase}/${file}.yaml`);
  return yaml.load(text, { schema: yaml.CORE_SCHEMA });
}

function stepPayload(flow, actionId) {
  const step = (flow.steps || []).find((s) => s.action_id === actionId);
  if (!step) throw new Error(`no step ${actionId}`);
  return clone(step.mock.defaultPayload);
}

// Evaluates the flow's helperLib (spec code the mock runs anyway) in an empty context
// and returns one of its constants.
function helperConstant(flow, name) {
  const code = Buffer.from(flow.helperLib || "", "base64").toString();
  return clone(vm.runInNewContext(`${code}\n;(${name})`, { console: { log() {} } }, { timeout: 2000 }));
}

const twoDecimals = (v) => (v === undefined || isNaN(Number(v)) ? v : Number(v).toFixed(2));
const isCustomisation = (item) => tagValue(item, "type", "type") === "customization";

function curateProvider(provider, opts) {
  const p = clone(provider);
  delete p.offers;
  delete p.creds;
  if (p.rating !== undefined || opts.ratings) p.rating = "4";

  // Items: the chosen ones, else the first two a buyer can order on their own.
  p.items = opts.items
    ? p.items.filter((i) => opts.items.includes(i.id))
    : p.items.filter((i) => !isCustomisation(i)).slice(0, 2);
  for (const item of p.items) {
    if (item.rating !== undefined || opts.ratings) item.rating = "4";
    if (item.quantity?.available) item.quantity.available.count = "99";
    if (item.quantity?.maximum) item.quantity.maximum.count = "99";
    if (item.price) {
      item.price.value = twoDecimals(item.price.value);
      if (item.price.maximum_value !== undefined) item.price.maximum_value = twoDecimals(item.price.maximum_value);
    }
    const drop = opts.dropTags?.[item.id];
    if (drop && item.tags) item.tags = item.tags.filter((t) => !drop.includes(t.code));
  }

  // Customisation groups and menus the kept items no longer point at go; variant groups
  // stay (some domains require categories). Links to groups that are gone are dropped.
  const used = new Set();
  for (const item of p.items) {
    if (item.parent_item_id) used.add(item.parent_item_id);
    for (const id of tagValues(item, "custom_group", "id")) used.add(id);
    for (const id of tagValues(item, "parent", "id")) used.add(id);
    for (const id of item.category_ids || []) used.add(String(id).split(":")[0]);
  }
  const customisation = (c) => /^custom_/.test(tagValue(c, "type", "type") || "");
  if (p.categories) p.categories = p.categories.filter((c) => used.has(c.id) || !customisation(c));
  const kept = new Set((p.categories || []).map((c) => c.id));
  for (const item of p.items) {
    if (item.parent_item_id && !kept.has(item.parent_item_id)) delete item.parent_item_id;
    if (item.tags) {
      item.tags = item.tags.filter((t) => t.code !== "custom_group" || t.list.every((l) => l.code !== "id" || kept.has(l.value)));
    }
  }

  // Provider tags that point at a location the provider does not have.
  const locations = new Set((p.locations || []).map((l) => l.id));
  if (p.tags) {
    p.tags = p.tags.filter((t) => {
      const loc = t.list?.find((l) => l.code === "location")?.value;
      return !loc || locations.has(loc);
    });
  }
  return p;
}

// Dates in search tags with milliseconds, the format every domain's L1 accepts (RET11's own
// sample search has none, and fails its own L1).
function curateSearch(intent) {
  const i = clone(intent);
  for (const tag of i.tags || []) {
    for (const item of tag.list || []) {
      if (item.code === "effective_date" && !isNaN(Date.parse(item.value))) item.value = new Date(item.value).toISOString();
    }
  }
  return i;
}

function extract(repo, key) {
  const src = SOURCES[key];
  const domain = key.split("@")[0];
  const opts = { ...CURATE[domain], ...CURATE[key] };
  const catalogKey = src.catalog.branch || key;
  const catalogFlow = loadFlow(repo, catalogKey, src.usecase, src.catalog.file);
  const message = src.catalog.helper
    ? helperConstant(catalogFlow, src.catalog.helper)
    : stepPayload(catalogFlow, src.catalog.step).message;
  const source = message.catalog;
  const catalog = {};
  if (source["bpp/fulfillments"]) catalog["bpp/fulfillments"] = clone(source["bpp/fulfillments"]);
  catalog["bpp/descriptor"] = clone(source["bpp/descriptor"]);
  catalog["bpp/providers"] = [curateProvider(source["bpp/providers"][0], opts)];

  const searchFlow = loadFlow(repo, key, src.usecase, src.search.file);
  const searchIntent = curateSearch(stepPayload(searchFlow, src.search.step).message.intent);

  return {
    source: {
      catalog: `release-eks-${catalogKey.replace("@", "-")}:config/flows/${src.usecase}/${src.catalog.file}.yaml ${src.catalog.helper ? "helperLib " + src.catalog.helper : "step " + src.catalog.step}`,
      search: `release-eks-${key.replace("@", "-")}:config/flows/${src.usecase}/${src.search.file}.yaml step ${src.search.step}`,
    },
    catalog,
    searchIntent,
    invalidate: opts.invalidate || PROVIDER_ID,
  };
}

function main() {
  const repo = process.argv[2];
  if (!repo) {
    console.error("usage: node extract.js <automation-specifications clone> [RET10@1.2.5 ...]");
    process.exit(1);
  }
  const keys = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SOURCES);
  fs.mkdirSync(OUT, { recursive: true });
  for (const key of keys) {
    if (!SOURCES[key]) throw new Error(`unknown domain/version ${key}`);
    const template = extract(repo, key);
    fs.writeFileSync(path.join(OUT, `${key}.json`), JSON.stringify(template, null, 2) + "\n");
    const items = template.catalog["bpp/providers"][0].items.length;
    console.log(`${key}: ${items} items, ${JSON.stringify(template).length} bytes`);
  }
}

main();
