# DuoCalc V2

## Build and preview
Node 20+ is sufficient for the new static build; no new dependencies were added. Run `npm run build`, `npm test`, then `npm run preview` (port 4173). `npm run dev` builds and serves the output; rerun the build after editing source. Cloudflare Pages build command stays `npm run build`; output directory stays `dist`. No Vercel configuration is required for Pages. The old React files are retained as reference and no longer power the rendered site; `src/engine.js` and `src/safepaste.js` are reused.

## Implementation
- 126 calculator routes including the existing main and percentage routes; 124 specialised calculator definitions sharing one accessible form layout.
- 9 categories, 143 generated HTML files (including 404), searchable directory, light/dark theme, keyboard-accessible controls, related tool links, contact/feature/about/privacy/disclaimer pages.
- HTML is generated before any browser JavaScript. Each route receives a unique title, description, canonical and social metadata, visible content, and calculator pages receive WebApplication and breadcrumb structured data. The sitemap is generated from the same catalogue. All 126 calculators have individually authored search metadata and visible answers to relevant questions. The four marketplace tools now explicitly describe manual estimates, show limitations and link to official seller fee references. All 142 public pages are included in the sitemap; 404 remains noindex and preview indexing is discouraged.
- Cloudflare clean URLs map to .html files; root 404.html prevents SPA fallback from turning nonexistent pages into 200 responses. Preview headers discourage indexing. Static assets have content-hash paths and a short cache TTL.
- No ads were added; metal-aware Zakat tools fetch indicative spot and exchange rates as described below. Search ranking and performance scores are not guaranteed.

## Sources & assumptions (reviewed 27 December 2026)
- UK PAYE and category A NI, 2026/27: https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027 ; https://www.gov.uk/income-tax-rates
- Student loans, 2026/27: https://www.gov.uk/guidance/special-rules-for-student-loans
- VAT: https://www.gov.uk/vat-rates
- Residential SDLT England and Northern Ireland: https://www.gov.uk/stamp-duty-land-tax/residential-property-rates ; https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property
- Zakat: https://nzf.org.uk/nisab/ — user confirms applicable Nisab; metal-aware tools offer dated indicative market quotes or manual prices. Both common metal weight conventions supported. No automated rulings.
- Pregnancy: https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/
- Adult BMI formula: https://www.nhs.uk/health-assessment-tools/calculate-your-body-mass-index/calculate-bmi-for-adults

Salary is an annualised approximation, not payroll software; pension deductions, salary sacrifice, special tax codes and multiple jobs are not modelled. Marketplace fee rates, the standalone currency converter, import duties and religious payment unit amounts are manual; the three metal-aware Zakat tools offer dated market quotes or manual rates. Advanced inheritance, self-employed tax, UCAS tariff, and personalised diet/weight-target tools were not implemented; these require further specialist validation or are outside safe scope. Privacy notice needs operator review against actual analytics, retention and contact arrangements before merging. No personal repository or contact details are exposed in the generated website. The contact page honestly explains that direct messaging is not yet available; configure and verify a dedicated business contact channel before enabling it.

## Release checklist
1. Keep main untouched until preview passes.
2. Confirm Cloudflare installs/builds successfully and direct clean URLs work, including sitemap and 404.
3. Check representative forms, calculator keypad, theme, search, accessibility, responsive layout and performance in a real browser. Test analytics if enabled.
4. Review rates and privacy/contact details, and confirm user-declared vs Google-selected canonicals.
5. Merge independently after approval, then inspect live URLs and sitemap in Search Console. Update UK tax rules annually before using a later year's label.

## Tests
`npm test` covers each specialised tool's default example, invalid required fields, formula boundaries, UK tax rates, Zakat thresholds, VAT reversal, calendar dates and engine precedence, plus static route metadata, schema JSON, sitemap and internal links. Browser-level layout and interaction verification needs a working browser.


## Guided multi-currency Zakat calculator
The main /zakat-calculator uses a dedicated three-section form, 26 ISO currencies, optional asset fields and user-confirmed Nisab. It uses the same shared estimate formula as the catalogue. The price and weight updates described below supersede the original manual-only form. Switching currency preserves numeric asset values with an explicit warning and clears manual Nisab inputs to prevent reuse of a threshold in the wrong currency. Savings and business Zakat tools remain GBP-based. See https://nzf.org.uk/nisab/ for guidance.

Static assets and local module imports share a content-hash directory so new HTML receives matching scripts and styles even when CDN caches ignore query parameters.

## Latest metal prices and weight valuation
The main, gold and silver Zakat calculators now share a 26-currency form with total-value and grams/purity methods. Gold API (https://gold-api.com/docs and https://gold-api.com/assets/gold, https://gold-api.com/assets/silver) provides USD spot quotes per troy ounce with provider timestamps. Divide by 31.1034768 grams and convert using daily ExchangeRate-API rates (https://www.exchangerate-api.com/docs/free). Both sources are attributed on the price board. Only public price data is fetched/cached, no personal inputs transmitted. Quote caching: five minutes for metal, one hour for FX; refuse metal timestamps older than 96 hours and FX older than 48 hours; latest dated weekend prices may differ from today. Manual input remains available during outages. Gold/silver purity presets and custom percentages; alternate Nisab weights 85g / 595g. NZF (https://nzf.org.uk/nisab/) provides distinct local resale-oriented guidance; spot valuation is indicative, not an official charity Nisab or dealer quote.

## Gold and silver in tola
All three metal-aware calculators accept either grams or tola for holdings and per-gram or per-tola manual pure-metal prices (including manual Nisab prices). 1 tola = 3/8 troy ounce = 11.6638038 g; rounding is display-only. Weight-unit changes interpret the input in the selected unit; the equivalent weight displays immediately. Price cards display both per-gram and per-tola quotes. Specialist pages render and request only their respective metal, plus FX rates; the main page renders and requests both.

## Calculator accuracy and usage audit (27 December 2026)
All 126 calculator routes now include a pre-rendered, page-specific 2–4-step usage guide. The existing examples, formula notes and references remain. The audit exercises each of 124 catalogue calculators with an independent expected result (including all returned rows), field-level missing/invalid/boundary inputs, selectable converter unit round trips, scientific expressions and domain errors, UK taxes, Zakat and static output. The two keypad routes share the same tested expression engine. The three full Zakat forms also use the separately tested weight, currency, quote and Nisab module. Confirmed 2026/27 income tax, NI and student loan bands against HMRC, current SDLT and VAT rates against GOV.UK, adult BMI and pregnancy dating guidance against NHS, and Nisab conventions against NZF. Rates are dated; marketplace fees, manual exchange rates, growth and similar assumptions remain user-supplied.
Corrected malformed scientific expressions, undefined tangent at right angles, small-number display, comma grouping, decimal half-up rounding, tiny tile/roll-area rounding, near-zero compound savings interest, SDLT higher-rate minimum transaction value, old calendar-year handling, ignored geometry fields, and stale copy-result controls. Financial, religious and health results remain estimates within the documented assumptions.

## SEO coverage audit (27 December 2026)
All 126 calculator pages use individually authored metadata, visible introductory descriptions, page-specific FAQ answers, the existing instructions, examples and limitations, and task-based related links. All nine category pages have specific descriptions and CollectionPage/ItemList markup; the home page declares WebSite and Organization, while calculator pages have WebPage, WebApplication and matching four-level breadcrumb markup. No artificial ratings or rich-result promises. The sitemap lists 142 canonical public routes, including the four manual marketplace calculators with labelled example rates and official seller-fee references. The 404 remains noindex; Cloudflare preview noindex headers are unchanged. The automated static audit checks complete coverage, uniqueness, valid JSON-LD, matching canonical/metadata, links, questions, references and sitemap inclusion. Indexing and ranking remain Google’s decisions.

## Public identity and sitemap hygiene
The shared footer no longer links to the XML sitemap. Search engines can still discover the 142-URL sitemap through robots.txt and Search Console. The contact page contains no personal repository, account link or personal contact information; no unverified email or non-functional form is advertised. The privacy and about pages reflect the current support availability. Keep personal account identifiers, local file paths and personal contact details out of published HTML and assets.
