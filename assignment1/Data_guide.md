# Model and validation log

I used the station and reporting date together to identify a reading. One station has many observations. Each observation has at most one simulated closing request. The station reference avoids repeating names. Stock components and parallel utility and sector arrays belong to the same observation. The request keeps its observation ID for traceability.

| Collection and field | BSON type | Meaning and constraints |
|---|---|---|
| power_stations._id, name, state | integer, string, string | Required positive key and nonempty source labels. State plus name determines identity. |
| inventory_1y._id, sid, date | integer, integer, date | Original row ID, station reference and UTC midnight within the year. All required. Unique date and sid. |
| also | integer array | Optional secondary source IDs for merged rows. |
| utility, sector | string arrays | Source labels in matching order. Central, state, private or joint venture. Preserve original spelling. |
| mode | string | Rail, Pithead, Road, Sea, Rail-Sea or Rail-Sea-Rail |
| mw | number | Capacity in MW, nonnegative when supplied |
| stock.total, norm, dom, imp | numbers | Reported total, target, domestic and imported stock in thousand tonnes. Nonnegative. Require a positive norm for rate calculations. |
| received, used | numbers | Daily receipts and consumption in thousand tonnes, nonnegative. Check completeness before computing cover. |
| days, critical, mismatch | nullable number, string, nullable boolean | Missing days allowed. Critical or None. Component flag is null if components are unavailable. |
| simulated_requests._id, sid, date, quantity_kt, origin | integer, integer, date, number, string | Required observation key, station, closing date, positive gap in thousand tonnes and synthetic label. |

## Relationship checks

| Question | Check | Expected result |
|---|---|---|
| Does every station reference resolve? | Q13 joins sid to power_stations._id. | 0 missing links |
| Can a station report twice on one date? | Q08 enforces uniqueness on date and sid. | One document at most |
| Can I trace a request to its reading? | Q19 carries the source _id through the projection. | One or zero requests per reading |

[Collection model](CoalGuard_ERD.png) · [Source records](ERD_04_Source_Lineage.png) · [Analytical relationships](ERD_05_Analytical_Model.png)

## Illustrative documents with invented values

```json
{"_id":1,"name":"Example Station","state":"Example State"}
{"_id":91,"sid":1,"date":{"$date":"2025-03-03T00:00:00Z"},"utility":["Example"],"sector":["State Sector"],"mode":"Rail","mw":100,"stock":{"total":10,"norm":14,"dom":8,"imp":2},"received":1,"used":2,"days":null,"critical":"None","mismatch":false}
{"_id":91,"sid":1,"date":{"$date":"2025-03-03T00:00:00Z"},"quantity_kt":4,"origin":"synthetic"}
```

## Cleaning decisions

- 67,507 distinct source IDs yielded 66,783 unique station-days. Merge 724 repeated measurements only after matching values and retain secondary IDs. Check dates as ISO dates and parse numeric fields before export. Negative measurements stop the build.
- 190 active station references and zero unmatched IDs. No imputation for the three absent dates listed in audit.json. The 82 zero targets stay in the collection and leave the rate denominator.
- All 66,783 reported stock-day fields are null. Q22 uses final stock divided by seven-day mean burn. Zero stock is outside this ranking and requires a separate check.
- Keep reported totals for the 2,951 component discrepancies above 0.015 thousand tonnes. This allows rounding of three measurements. Review before attributing stock by origin.
- Eleven station-days contain the spelling Pvt Sctore. Preserve the source array for audit and map that label to Pvt Sector before any sector grouping. The published results do not group by sector.
- The monthly series uses eligible station-days. Both March periods are partial. Missing dates break Q21 streaks. The Q23 ranking includes states with at least five stations and 1,500 eligible station-days.
