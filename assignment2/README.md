# EV charging operations • BDMA Assignment 2
Tushar Raj · 075048 · Section K · FORE School of Management

[Interactive dashboard](https://rajtushar299.github.io/bdma-075048/assignment2/) · [Report](EV_075048.pdf) · [Word](EV_075048.docx) · [Executed outputs](mongo-results.json)

## Decisions for Boulder, 1 July – 30 November 2023

1. Where should the maintenance team investigate zero-energy starts? CARPENTER PARK2 leads qualifying stations at 454/980 (46.33%). Check event logs and repeat attempts before diagnosing a fault.
2. Where should parking operations test completion reminders? N BOULDER REC 1 and ATRIUM ST1 account for 691.69 and 643.14 non-charging hours. First verify that dwell occurs after charging. No waiting list, user ID, fault code or charging completion timestamp is available.

## Reproduce

Run from this folder. Use Python 3.10+ (standard library), MongoDB 6+ and mongosh 2+. No data download is required for the supplied snapshot.

1. Optional rebuild from [City of Boulder EV charging station data](https://open-data.bouldercolorado.gov/datasets/95992b3938be4622b07f0b05eba95d4c_0/about), [publisher metadata, CC0](https://www.arcgis.com/sharing/rest/content/items/95992b3938be4622b07f0b05eba95d4c?f=pjson). [CSV export](https://hub.arcgis.com/api/v3/datasets/95992b3938be4622b07f0b05eba95d4c_0/downloads/data?format=csv&spatialRefId=4326&where=1%3D1). Run `python prepare.py "path/to/export.csv"`. Source SHA256 45d6053a14c40a628decf13c8d1388ea0d40ff5154141730c155bf84b10ec610. A changed release may require a new audit.
2. In a connected mongosh session started in this folder, run `load("import.js")` once for an empty collection, then `load("analysis.js")`. Skip import if already populated. For Compass, open its shell and paste the scripts in order, replacing relative paths in readFileSync and writeFileSync with local absolute paths using forward slashes. Never paste credentials into files.
3. Check mongo-results.json. In order, audit uses $facet, reliability uses $denseRank, turnover filters before grouping, trend uses $shift on monthly rates, durationCheck buckets zero-energy sessions in seconds and sensitivity restores long positive sessions. Each bucket includes its lower bound and excludes the next. Blank invalid array means no violations.
4. Run `python build.py` to cross-check monthly counts, Wh, station rankings’ inputs and turnover totals against the MongoDB export and regenerate index.html using template.html. Open index.html offline or use the link. The dashboard embeds 158 station-month summaries. It never contacts Atlas.

## Cleaning log and dictionary

148,136 source rows → 18,636 in the local start window → 13,192 unique ObjectID values across 153 days. For 5,444 repeated IDs, station, address and start minute agree. Retain the slash-date representation consistently because it covers the whole period. Other versions differ in precision. Three extra identical-looking records have distinct IDs and remain as potential retries. No missing fields or invalid durations in retained rows. No negative energy. All ports Level 2. 38 labels map to 22 address strings. Station prefix removed, each remaining label maps to one address. No external references to resolve.

Each document is one recorded session. No nulls allowed. Embedded station and location allow grouping without a join.
- _id: integer source ObjectID, unique within this extract. ObjectId2 is an export row number.
- station, address: text station label and source street address.
- day, hour, zone: local start date as ISO text, integer hour 0–23 and MST/MDT as supplied.
- total, active: connected and charging seconds, integers with 0 ≤ active ≤ total.
- wh: energy in whole watt-hours, rounded from kWh × 1,000. Zero is a recorded value.

## Expected checks and limits

114,076,754 Wh and 2,340 zero-energy sessions (17.74%). All 172 sessions over 24 hours remain in the data. For turnover, remove zero-energy sessions and 161 longer positive sessions, leaving 10,691. The gap totals 24,954,956 seconds (6,931.93 h). Ranking minimum is 200 applicable sessions across five months or 40 per selected month to reduce small-base volatility. This is a screening choice. Totals include smaller stations. Fleet and public locations can differ. These results describe historical use in Boulder only.

AI assistance: ChatGPT helped with data preparation, MongoDB pipelines, execution, dashboard coding, validation and report writing.
