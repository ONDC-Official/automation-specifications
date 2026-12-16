# GCR compliance flows

Flows the ONDC workbench runs as a mock Global Cache Repository (GCR) to check that a
network participant is GCR ready. One flow is one row of the GCR test-case sheet.

- `GCR_SELLER`: S1 to S9, run against a seller app. The workbench is GCR (BAP side).
- `GCR_BUYER`: B1 to B10 without B5 (B8 is split into B8a and B8b), run against a buyer app. The workbench is GCR (BPP side).

The sheet's S10 and B5 (provider deeplinks, `refs` coded `PROVIDER-LINK` in a
`catalog_rejection`) are left out: no retail spec's `catalog_rejection` has `refs` yet.

The flows are domain-agnostic. A session keeps the participant's retail domain and
version; these flows are selected by the session's use case, and take domain, version
and city from the session.

## Domains

GCR has a catalogue for these retail domains, each at 1.2.0 and 1.2.5:

| Domain | Use case |
| ------ | -------- |
| `ONDC:RET10` | Grocery |
| `ONDC:RET11` | F&B |
| `ONDC:RET12` | Fashion |
| `ONDC:RET13` | Beauty & personal care |
| `ONDC:RET14` | Electronics |
| `ONDC:RET15` | Appliances |
| `ONDC:RET16` | Home & kitchen |
| `ONDC:RET18` | Health & wellness |

Each domain/version has a template in `gcr-flows/src/domains/`, taken from that domain's
own discovery flows:

- the catalogue GCR serves (one provider, a few items),
- the search a buyer app sends in that domain (for the sample buyer steps),
- the field S7 removes to get a NACK (the provider id, which every domain's L1 requires).

GCR's own search carries the payment terms only, whatever the domain, as the GCR PRD
sends it. `catalog_rejection` is the domain's: its own schema and L1 apply, whichever side
sends it. The specs disagree on where its `errors[]` go: under `message` (RET10) or at the
top of the payload (RET13, RET15 and RET16 1.2.5). The config service reads that from the
paths the deployed spec's L1 checks, the backend keeps it on the session
(`gcr.catalogRejectionErrors`), and `gcrRejectionErrors` in the helper library puts the
errors there.

## Which domains a participant can pick

Nothing lists the domains GCR runs: the config service works it out from what is deployed,
and checks again every minute. Each flow lists the domain/versions it has a catalogue for
(`meta.catalogues`, from `gcr-flows/src/domains/`). A deployed retail domain/version is
offered when GCR has its catalogue and its spec has every action the GCR flows use: the API
path, the supported action and L1 validations. Every deploy of a retail spec pushes its build
to the db, which is where the config service reads them.

A deployed retail domain/version short of that shows greyed out on the setup page, with
what it lacks (for example "its spec has no catalog_rejection yet"). GCR does not work
around a domain's spec: once a redeploy of the spec adds what was missing, the domain
becomes available by itself. A new retail domain needs a template here (`extract.js`) and
nothing else.

Today `catalog_rejection` is in the specs of RET10 1.2.0 and 1.2.5, RET13 1.2.5, RET15
1.2.5 and RET16 1.2.5 only, so the other domain/versions are greyed out
([automation-framework#1593](https://github.com/ONDC-Official/automation-framework/issues/1593)).

## Validation

The participant's calls get the domain's schema and L1 rules, for buyer and seller apps
alike, `catalog_rejection` included. The retail rules predate GCR's additions to the
search, so in a GCR session ONIX checks those with GCR's own rules and runs the domain's
rules on the rest of the search:

- `catalog_full`'s `auto` flag must be `true` or `false`; the domain's rules see the tag
  without it.
- A feature discovery search (no `context.city`) must carry `bap_features`; the domain's
  rules see it with city `*` and without that tag.

RETINVL and RETeB2B are not served: RETINVL has no catalogue lifecycle (its catalogue is
built per search), and eB2B catalogues are category-filtered and buyer-specific.

## Editing

The flow files under `config/flows` are generated. Edit `gcr-flows/src` and run
`npm run build` in `gcr-flows/`; the build runs every step against every domain template.
`node extract.js <spec clone>` in `gcr-flows/` rebuilds the templates from the retail
release branches; review the diff afterwards. In the workbench, `npm run gcr:validate`
checks every generated payload against each domain's schemas and L1 rules.
