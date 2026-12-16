#!/usr/bin/env node
// Generates config/flows/{GCR_SELLER,GCR_BUYER}/*.yaml and config/flows/index.yaml
// from src/flows.js. The generated files are committed, so CI only needs
// `build-tools parse`. Run `npm run build` after editing src/.
//   node build.js          write the files
//   node build.js --check  fail if the files on disk are out of date
// Both run every step's generate code against every domain template first.
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const DOMAIN = "ONDC:GCR";
const VERSION = "1.0.0";
const FLOWS_DIR = path.join(__dirname, "..", "config", "flows");
const DOMAINS_DIR = path.join(__dirname, "src", "domains");
const TAGS = ["GCR", "MANDATORY", "REPORTABLE"];
// The helper library is embedded in all 19 flows.
const MAX_HELPER_BYTES = 120 * 1024;

const b64 = (code) => Buffer.from(code, "utf8").toString("base64");

const VALIDATE = `function validate(targetPayload, sessionData) {
  return { valid: true, code: 200, description: "Valid request" };
}`;
const REQUIREMENTS = `function meetsRequirements(sessionData) {
  return { valid: true, code: 200, description: "Requirements met" };
}`;
const SAVE_DATA = {
  transactionId: "$.context.transaction_id",
  latestMessage_id: "$.context.message_id",
  latestTimestamp: "$.context.timestamp",
  bapId: "$.context.bap_id",
  bapUri: "$.context.bap_uri",
  bppId: "$.context.bpp_id",
  bppUri: "$.context.bpp_uri",
  city_code: "$.context.city",
};

// src/domains/RET10@1.2.5.json -> "ONDC:RET10@1.2.5". The `source` block records
// where extract.js took the template from and is not shipped.
function loadTemplates() {
  const templates = {};
  for (const file of fs.readdirSync(DOMAINS_DIR).sort()) {
    if (!file.endsWith(".json")) continue;
    const { source, ...template } = JSON.parse(fs.readFileSync(path.join(DOMAINS_DIR, file), "utf8"));
    for (const field of ["catalog", "searchIntent", "invalidate"]) {
      if (!template[field]) throw new Error(`src/domains/${file}: missing ${field}`);
    }
    templates[`ONDC:${file.replace(/\.json$/, "")}`] = template;
  }
  return templates;
}

// Identical templates (often the two versions of a domain) are embedded once. The
// helpers need the catalogue, the search intent and the S7 path only.
function templatesSource(templates) {
  const unique = [];
  const keys = Object.entries(templates).map(([key, { catalog, searchIntent, invalidate }]) => {
    const json = JSON.stringify({ catalog, searchIntent, invalidate });
    let i = unique.indexOf(json);
    if (i < 0) i = unique.push(json) - 1;
    return `${JSON.stringify(key)}: T[${i}]`;
  });
  return `(() => {\n  const T = [${unique.join(",\n")}];\n  return { ${keys.join(", ")} };\n})()`;
}

function helperLibSource() {
  const code = fs
    .readFileSync(path.join(__dirname, "src", "helper-lib.js"), "utf8")
    .replace("__GCR_TEMPLATES__", templatesSource(loadTemplates()));
  const size = Buffer.byteLength(code, "utf8");
  if (size > MAX_HELPER_BYTES) {
    throw new Error(`helper library is ${size} bytes, over the ${MAX_HELPER_BYTES} limit: trim the domain templates`);
  }
  return code;
}

// Fails the build on a syntax error in helper or step code.
function assertCompiles(helperLib, code, label) {
  try {
    new Function(`${helperLib}\n${code}`);
  } catch (e) {
    throw new Error(`${label}: ${e.message}`);
  }
}

function buildStep(helperLib, flowId, s) {
  assertCompiles(helperLib, s.generate, `${flowId}/${s.action_id}`);
  return {
    api: s.api,
    action_id: s.action_id,
    owner: s.owner,
    responseFor: s.responseFor,
    unsolicited: s.unsolicited,
    description: s.description,
    mock: {
      generate: b64(s.generate),
      validate: b64(VALIDATE),
      requirements: b64(REQUIREMENTS),
      defaultPayload: { context: {}, message: {} },
      saveData: { ...SAVE_DATA, ...(s.save || {}) },
      inputs: s.inputs || {},
    },
  };
}

function buildFlow(helperLib, usecase, flow) {
  const ids = flow.steps.map((s) => s.action_id);
  if (new Set(ids).size !== ids.length) {
    throw new Error(`${flow.id}: duplicate action_id`);
  }
  return {
    meta: {
      domain: DOMAIN,
      version: VERSION,
      flowId: flow.id,
      flowName: `${flow.case} · ${flow.title}`,
      use_case_id: usecase,
      description: flow.description,
    },
    transaction_data: {
      transaction_id: "00000000-0000-4000-8000-000000000000",
      latest_timestamp: "1970-01-01T00:00:00.000Z",
      bap_id: "sample-bap-id",
      bap_uri: "https://bap.example.com",
      bpp_id: "sample-bpp-id",
      bpp_uri: "https://bpp.example.com",
    },
    steps: flow.steps.map((s) => buildStep(helperLib, flow.id, s)),
    transaction_history: [],
    validationLib: "",
    helperLib: b64(helperLib),
  };
}

function build(helperLib) {
  const { usecases } = require("./src/flows");
  const templates = loadTemplates();
  const files = {};
  const index = [];
  let order = 0;
  for (const { usecase, flows } of usecases) {
    for (const flow of flows) {
      order += 1;
      const file = `${usecase}/${flow.id}.yaml`;
      files[file] = yaml.dump(buildFlow(helperLib, usecase, flow), { lineWidth: -1 });
      index.push({
        type: "playground",
        id: flow.id,
        usecase,
        tags: TAGS,
        description: flow.description,
        meta: {
          order,
          case: flow.case,
          title: flow.title,
          ...(flow.trigger && { trigger: flow.trigger }),
          // the domain/versions the flow has a catalogue for; the config service offers
          // GCR for those whose deployed spec has every action the flows use
          catalogues: Object.keys(templates),
          // action_ids of NP steps where a NACK is the expected response
          ...(flow.steps.some((s) => s.expectNack) && {
            expectNack: flow.steps
              .filter((s) => s.expectNack)
              .map((s) => s.action_id),
          }),
        },
        config: { $ref: `./${file}` },
      });
    }
  }
  files["index.yaml"] = yaml.dump({ flows: index }, { lineWidth: -1, noRefs: true });
  return files;
}

// A payload the way MockRunner hands it to generate: context filled in, message empty.
function samplePayload(key, step) {
  const [domain, version] = key.split("@");
  return {
    context: {
      domain,
      action: step.api,
      country: "IND",
      city: "std:080",
      core_version: version,
      bap_id: "gcr.workbench.ondc.org",
      bap_uri: "https://gcr.workbench.ondc.org",
      bpp_id: "seller.example.com",
      bpp_uri: "https://seller.example.com",
      transaction_id: "8c7a5d2e-3f1b-4b9a-9e6d-2a4c5b7d9e01",
      message_id: "1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b",
      timestamp: new Date().toISOString(),
      ttl: "PT30S",
    },
    message: {},
  };
}

const SAMPLE_SESSION = {
  city_code: ["std:080"],
  on_search_provider_ids: [["P1", "P2"]],
  search_provider_id: ["P1"],
  gcr: { testBuyerId: "buyer.example.com", testBuyerUri: "https://buyer.example.com" },
};

// What every generated on_search must look like, whatever the domain, and that a
// catalog_rejection carries its errors where the session says the domain puts them.
function checkShape(label, step, payload, session) {
  const fail = (m) => {
    throw new Error(`${label}: ${m}`);
  };
  if (!payload?.context) fail("no context");
  if (step.api === "catalog_rejection") {
    const errors = session.gcr.catalogRejectionErrors === "errors" ? payload.errors : payload.message?.errors;
    if (!Array.isArray(errors) || !errors.length) fail(`no errors at ${session.gcr.catalogRejectionErrors}`);
    return;
  }
  if (!payload.message) fail("no message");
  // S7's on_search is broken on purpose.
  if (step.api !== "on_search" || step.expectNack) return;
  const providers = payload.message.catalog?.["bpp/providers"];
  if (!Array.isArray(providers) || !providers.length) fail("no providers");
  for (const p of providers) {
    if (!p.id) fail("provider without id");
    if (step.action_id.includes("_inc") && !p.items?.length && !step.action_id.includes("new_provider")) {
      fail(`incremental provider ${p.id} has no items`);
    }
  }
}

// Runs every step's generate code against every domain template.
async function smoke(helperLib) {
  const { usecases } = require("./src/flows");
  const keys = Object.keys(loadTemplates());
  let runs = 0;
  for (const { flows } of usecases) {
    for (const flow of flows) {
      for (const step of flow.steps) {
        const generate = new Function(`${helperLib}\n${step.generate}\nreturn generate;`)();
        // a rejection, for each place a domain's spec can put its errors
        const placements = step.api === "catalog_rejection" ? ["message.errors", "errors"] : ["message.errors"];
        for (const key of keys) {
          for (const at of placements) {
            const label = `${flow.id}/${step.action_id} on ${key}`;
            const session = JSON.parse(JSON.stringify(SAMPLE_SESSION));
            session.gcr.catalogRejectionErrors = at;
            let payload;
            try {
              payload = await generate(samplePayload(key, step), session);
            } catch (e) {
              throw new Error(`${label}: ${e.message}`);
            }
            checkShape(label, step, payload, session);
            runs += 1;
          }
        }
      }
    }
  }
  return { runs, domains: keys.length };
}

async function main() {
  const helperLib = helperLibSource();
  const { runs, domains } = await smoke(helperLib);
  console.log(`ran ${runs} step generations across ${domains} domain templates`);
  const files = build(helperLib);
  const check = process.argv.includes("--check");
  let stale = 0;
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(FLOWS_DIR, file);
    if (check) {
      const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : null;
      if (current !== content) {
        console.error(`out of date: config/flows/${file}`);
        stale += 1;
      }
      continue;
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  if (check && stale) process.exit(1);
  console.log(`${check ? "checked" : "wrote"} ${Object.keys(files).length} files`);
}

module.exports = { helperLibSource, loadTemplates, samplePayload, SAMPLE_SESSION };

if (require.main === module) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
