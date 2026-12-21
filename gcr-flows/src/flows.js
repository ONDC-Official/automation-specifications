// The 19 GCR compliance cases. One case is one flow.
// "BAP"/"BPP" is who sends the step. In seller flows the workbench (mock GCR)
// is the BAP; in buyer flows it is the BPP.

// Body of a generate function; `payload` and `sessionData` are in scope. The
// template of the session's domain/version is picked before the body runs.
const gen = (body) =>
  `async function generate(defaultPayload, sessionData) {
  const payload = defaultPayload;
  gcrSelect(payload);
  ${body.trim().split("\n").join("\n  ")}
  return payload;
}`;

const CITY_INPUT = {
  id: "ExampleInputId",
  jsonSchema: {
    $schema: "http://json-schema.org/draft-07/schema#",
    type: "object",
    properties: {
      city_code: {
        type: "string",
        description: "City code to pull the catalogue for, e.g. std:080",
        default: "std:080",
        minLength: 1,
      },
    },
    required: ["city_code"],
    additionalProperties: true,
  },
};

const step = (action_id, api, owner, description, generate, extra = {}) => ({
  action_id,
  api,
  owner,
  description,
  generate,
  responseFor: null,
  unsolicited: false,
  ...extra,
});

// ---------------------------------------------------------------- seller ---
// Steps sent by the mock GCR.
const gcrSearch = (description = "GCR sends a full-catalogue search with its own bap_id.") =>
  step("search", "search", "BAP", description,
    gen(`payload.message = gcrIntent();\ngcrSetCity(payload, sessionData);`),
    { inputs: CITY_INPUT });

const gcrSubscribe = () =>
  step("search_inc", "search", "BAP",
    "GCR subscribes to incremental catalogue updates.",
    gen(`payload.message = gcrIntent([gcrIncrementalTag("start")]);\ngcrAllCities(payload);`));

// Incremental steps (action IDs with "_inc") use city "*", the rest the chosen city.
const city = (action_id) =>
  action_id.includes("_inc") ? "gcrAllCities(payload);" : "gcrSetCity(payload, sessionData);";

// Steps expected from the seller app. Their generate code is only a sample.
const sellerOnSearch = (action_id, description, body, extra = {}) =>
  step(action_id, "on_search", "BPP", description,
    gen(`${body}\n${city(action_id)}`),
    {
      responseFor: "search",
      save: { on_search_provider_ids: "$.message.catalog['bpp/providers'][*].id" },
      ...extra,
    });

const sellerFullOnSearch = (description = "Seller app sends its generic full catalogue with bap_id of GCR.") =>
  sellerOnSearch("on_search", description, `payload.message = gcrCatalog(["P1"]);`);

const rejection = (description, body) =>
  step("catalog_rejection", "catalog_rejection", "BAP", description,
    gen(`${body}\ngcrSetCity(payload, sessionData);`));

const sellerFlows = [
  {
    id: "GCR_S01_GENERIC_FULL_CATALOG",
    case: "S1",
    title: "Generic full catalogue to GCR",
    description: "GCR pulls the full catalogue. The seller app ACKs and sends its generic catalogue with bap_id of GCR.",
    steps: [gcrSearch(), sellerFullOnSearch()],
  },
  {
    id: "GCR_S02_BUYER_SPECIFIC_CATALOG",
    case: "S2",
    title: "Buyer-specific catalogue to GCR",
    description: "After the generic catalogue, the seller app sends a buyer-specific full catalogue, unsolicited, with bap_id of the test buyer app.",
    steps: [
      gcrSearch(),
      sellerFullOnSearch(),
      sellerOnSearch("on_search_buyer_specific",
        "Seller app sends the buyer-specific full catalogue, unsolicited, with a new message_id. Use the test buyer ID shown on the page as context.bap_id.",
        `payload.message = gcrCatalog(["P1"]);\npayload.context.bap_id = gcrTestBuyerId(sessionData);`,
        { responseFor: null, unsolicited: true }),
    ],
  },
  {
    id: "GCR_S03_ON_DEMAND_PULL",
    case: "S3",
    title: "On-demand pull request",
    description: "The seller app calls the on-demand pull API. GCR responds by sending a full-catalogue search.",
    trigger: "NP_PULL",
    steps: [
      gcrSearch("GCR sends the full-catalogue search requested through the on-demand pull API."),
      sellerFullOnSearch(),
    ],
  },
  {
    id: "GCR_S04_INCREMENTAL_SUBSCRIPTION",
    case: "S4",
    title: "Incremental subscription from GCR",
    description: "GCR subscribes to incremental updates. The seller app ACKs.",
    steps: [gcrSubscribe()],
  },
  {
    id: "GCR_S05_INCREMENTAL_UPDATE",
    case: "S5",
    title: "Incremental update: provider and items",
    description: "With GCR subscribed, the seller app pushes an incremental on_search for a modified provider with a modified or added item.",
    steps: [
      gcrSubscribe(),
      sellerOnSearch("on_search_inc",
        "Modify a provider and modify or add an item in your catalogue now, then send the incremental on_search with bap_id of GCR.",
        `payload.message = gcrIncrementalCatalog("P1");`,
        { responseFor: null, unsolicited: true }),
    ],
  },
  {
    id: "GCR_S06_INCREMENTAL_NEW_PROVIDER",
    case: "S6",
    title: "Incremental update: new provider",
    description: "With GCR subscribed, the seller app pushes an incremental on_search that adds a new provider.",
    steps: [
      gcrSubscribe(),
      sellerOnSearch("on_search_inc_new_provider",
        "Add a new provider to your catalogue now, then send the incremental on_search carrying it.",
        `payload.message = { catalog: { "bpp/providers": [gcrNewProvider("P3")] } };`,
        { responseFor: null, unsolicited: true }),
    ],
  },
  {
    id: "GCR_S07_NACK_AND_RESEND",
    case: "S7",
    title: "NACK on schema error, then a valid catalogue",
    description: "The seller app sends an on_search with a schema error and receives a NACK, then sends a valid on_search.",
    steps: [
      gcrSearch(),
      sellerOnSearch("on_search_invalid",
        "Send an on_search with a schema error on purpose (for example, leave out the provider id, which every retail domain requires). GCR replies with a NACK.",
        `payload.message = gcrCatalog(["P1"]);\ngcrInvalidate(payload.message);`,
        { expectNack: true }),
      sellerFullOnSearch("Seller app sends the corrected, valid on_search."),
    ],
  },
  {
    id: "GCR_S08_REJECTION_FROM_GCR",
    case: "S8",
    title: "Catalogue rejection from GCR",
    description: "GCR sends its catalogue rejection report with bap_id of GCR. The seller app ACKs.",
    steps: [
      gcrSearch(),
      sellerFullOnSearch(),
      rejection("GCR sends a catalog_rejection naming a rejected provider, in the domain's format.",
        `const ids = gcrProviderIds(sessionData);
gcrRejectionErrors(payload, sessionData, [
  {
    type: "PROVIDER-ERROR",
    code: "90003",
    message: "Provider rejected by GCR catalogue checks",
    path: gcrProviderPath(ids[0]),
  },
]);`),
    ],
  },
  {
    id: "GCR_S09_REJECTION_FROM_BUYER",
    case: "S9",
    title: "Catalogue rejection from a buyer app via GCR",
    description: "GCR forwards a buyer app's catalogue rejection: bap_id of the buyer app, signed by GCR. The seller app ACKs.",
    steps: [
      gcrSearch(),
      sellerFullOnSearch(),
      rejection("GCR forwards a buyer app's catalog_rejection: bap_id of the test buyer app, signed by GCR in Authorization and X-Gateway-Authorization.",
        `const ids = gcrProviderIds(sessionData);
payload.context.bap_id = gcrTestBuyerId(sessionData);
payload.context.bap_uri = gcrTestBuyerUri(sessionData);
gcrRejectionErrors(payload, sessionData, [
  {
    type: "PROVIDER-ERROR",
    code: "90003",
    message: "Provider rejected by the buyer app",
    path: gcrProviderPath(ids[0]),
  },
]);`),
    ],
  },
];

// ----------------------------------------------------------------- buyer ---
// Steps expected from the buyer app. Their generate code is only a sample.
const buyerSearch = (action_id, description, body, setCity = true) =>
  step(action_id, "search", "BAP", description, gen(setCity ? `${body}\n${city(action_id)}` : body), {
    save: {
      search_provider_id: "$.message.intent.provider.id",
      search_bpp_id: "$.context.bpp_id",
    },
  });

const sampleSearch = (tags = "") => `payload.message = gcrSampleSearch([${tags}]);`;

// Steps sent by the mock GCR.
const gcrOnSearch = (action_id, description, body, extra = {}) =>
  step(action_id, "on_search", "BPP", description,
    gen(`${body}\n${city(action_id)}`), extra);

const gcrIndex = () =>
  gcrOnSearch("on_search_index",
    "GCR sends the index: the provider IDs of the seller app, on the message_id of the search.",
    `payload.message = gcrIndex(GCR_PROVIDER_IDS);`,
    { responseFor: "search" });

const gcrPages = () =>
  ["P1", "P2"].map((id, i) =>
    gcrOnSearch(`on_search_page_${i + 1}`,
      `GCR sends page ${i + 1}: the catalogue of provider ${id}, unsolicited, with a new message_id.`,
      `payload.message = gcrCatalog(["${id}"]);`,
      { unsolicited: true }));

const buyerRejection = (description, body) =>
  step("catalog_rejection", "catalog_rejection", "BAP", description,
    gen(`${body}\ngcrSetCity(payload, sessionData);`));

const buyerFlows = [
  {
    id: "GCR_B01_FULL_CATALOG_SEARCH",
    case: "B1",
    title: "Full catalogue from GCR",
    description: "The buyer app sends a full-catalogue search to GCR and consumes the GCR-signed, gzipped on_search responses.",
    steps: [
      buyerSearch("search", "Buyer app sends a full-catalogue search to GCR.", sampleSearch()),
      gcrIndex(),
      ...gcrPages(),
    ],
  },
  {
    id: "GCR_B02_INCREMENTAL_SUBSCRIPTION",
    case: "B2",
    title: "Incremental subscription to GCR",
    description: "The buyer app subscribes to incremental catalogue updates from GCR.",
    steps: [
      buyerSearch("search_inc", "Buyer app sends the incremental subscription search to GCR.",
        sampleSearch(`gcrIncrementalTag("start")`)),
    ],
  },
  {
    id: "GCR_B03_INCREMENTAL_UPDATE",
    case: "B3",
    title: "Incremental update from GCR",
    description: "GCR pushes an incremental on_search on the transaction_id of the buyer app's subscription. The buyer app ACKs.",
    steps: [
      buyerSearch("search_inc", "Buyer app sends the incremental subscription search to GCR.",
        sampleSearch(`gcrIncrementalTag("start")`)),
      gcrOnSearch("on_search_inc",
        "GCR pushes an incremental update: provider modified, one item modified and one added.",
        `payload.message = gcrIncrementalCatalog("P1");`,
        { unsolicited: true }),
    ],
  },
  {
    id: "GCR_B04_REJECTION_PROVIDER_ERROR",
    case: "B4",
    title: "Catalogue rejection for a provider error",
    description: "GCR serves a catalogue with a provider-level error. The buyer app sends a catalog_rejection naming that provider.",
    steps: [
      buyerSearch("search", "Buyer app sends a full-catalogue search to GCR.", sampleSearch()),
      gcrOnSearch("on_search",
        "GCR sends a catalogue in which provider P2 has a provider-level error (no locations).",
        `payload.message = gcrCatalogWithProviderError();`,
        { responseFor: "search" }),
      buyerRejection("Buyer app sends a catalog_rejection to GCR naming the provider in error, in the domain's format.",
        `gcrRejectionErrors(payload, sessionData, [
  {
    type: "PROVIDER-ERROR",
    code: "90003",
    message: "Provider has no locations",
    path: gcrProviderPath("P2"),
  },
]);`),
    ],
  },
  {
    id: "GCR_B06_CATALOG_FULL_TAG",
    case: "B6",
    title: "Search with the catalog_full tag",
    description: "The buyer app sends a search carrying catalog_full with an auto value. GCR ACKs with the bpps_notified tag.",
    steps: [
      buyerSearch("search", "Buyer app sends a search with the catalog_full tag (auto = true or false).",
        sampleSearch(`gcrAutoTag(false)`)),
    ],
  },
  {
    id: "GCR_B07_INDEX_AUTO_FALSE",
    case: "B7",
    title: "Index only (auto = false)",
    description: "For catalog_full auto = false, GCR ACKs with bpps_notified and sends one index on_search per seller app.",
    steps: [
      buyerSearch("search", "Buyer app sends a search with catalog_full auto = false.",
        sampleSearch(`gcrAutoTag(false)`)),
      gcrIndex(),
    ],
  },
  {
    id: "GCR_B08A_PAGES_AUTO_TRUE",
    case: "B8a",
    title: "Index and pages (auto = true)",
    description: "For catalog_full auto = true, GCR sends the index and then one unsolicited page per provider.",
    steps: [
      buyerSearch("search", "Buyer app sends a search with catalog_full auto = true.",
        sampleSearch(`gcrAutoTag(true)`)),
      gcrIndex(),
      ...gcrPages(),
    ],
  },
  {
    id: "GCR_B08B_PROVIDER_PULL",
    case: "B8b",
    title: "Pull one provider's catalogue",
    description: "The buyer app pulls a single provider from the index, using context.bpp_id and message.intent.provider.id.",
    steps: [
      buyerSearch("search",
        "Buyer app sends a search with context.bpp_id of the mock seller app and message.intent.provider.id = P1 or P2.",
        `${sampleSearch()}
payload.context.bpp_id = payload.context.bpp_id || sessionData.bppId || "mock-seller";
payload.message.intent.provider = { id: "P1" };`),
      gcrOnSearch("on_search",
        "GCR sends the catalogue of the requested provider on the message_id of the search.",
        `const requested = gcrFirst(sessionData.search_provider_id);
payload.message = gcrCatalog([GCR_PROVIDER_IDS.includes(requested) ? requested : "P1"]);`,
        { responseFor: "search" }),
    ],
  },
  {
    id: "GCR_B09_SELLER_PULL",
    case: "B9",
    title: "Pull one seller app's catalogue",
    description: "The buyer app pulls one seller app with context.bpp_id and catalog_full auto = true. GCR sends that seller's index and pages.",
    steps: [
      buyerSearch("search",
        "Buyer app sends a search with context.bpp_id of the mock seller app and catalog_full auto = true.",
        `${sampleSearch(`gcrAutoTag(true)`)}
payload.context.bpp_id = payload.context.bpp_id || sessionData.bppId || "mock-seller";`),
      gcrIndex(),
      ...gcrPages(),
    ],
  },
  {
    id: "GCR_B10_FEATURE_DISCOVERY",
    case: "B10",
    title: "Feature discovery search",
    description: "The buyer app sends a feature discovery search: no context.city, with the bap_features tag. GCR ACKs.",
    steps: [
      buyerSearch("search", "Buyer app sends a search without context.city and with the bap_features tag.",
        `payload.message = gcrIntent([
  { code: "bap_features", list: [{ code: "003", value: "yes" }] },
]);
payload.message.intent.payment["@ondc/org/buyer_app_finder_fee_amount"] = "3";
delete payload.context.city;`, false),
    ],
  },
];

module.exports = {
  usecases: [
    { usecase: "GCR_SELLER", flows: sellerFlows },
    { usecase: "GCR_BUYER", flows: buyerFlows },
  ],
};
