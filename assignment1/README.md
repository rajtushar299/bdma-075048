# CoalGuard | Coal inventory at Indian power stations

**Tushar Raj · 075048 · Section K · BDMA Assignment 1**  
4 March 2024 – 3 March 2025 · MongoDB Atlas and Compass

[Project report](CoalGuard_075048.pdf) · [Full report with query screenshots](CoalGuard_075048.docx) · [MongoDB queries](queries.js) · [Data dictionary](Data_guide.md) · [Setup](README.txt)

## Which power station would I call first?

I started with Jharkhand because I wanted to see what a single day's stock figure could tell me about supply problems. On 3 March 2025, Mahadev Prasad STPP was the only station in the state below its target. Its gap was 137,300 tonnes. Tenughat TPS looked fine on that date, yet it had been below target on 355 of the 362 reporting dates.

That comparison changed how I looked at the data. I would check the next delivery at Mahadev Prasad first and review Tenughat's supply schedule separately. For the wider network, I used three questions to distinguish an immediate delivery issue from a recurring one.

| My question | What I found | What I would check next |
|---|---|---|
| How long did a shortfall last? | Talwandi Sabo stayed below target for 242 consecutive days. | Compare contracted deliveries with actual receipts. |
| How much time was left on 3 March? | Torangallu SBU II had about 5.3 hours of cover at its recent consumption rate. | Confirm the next arrival and check zero-stock stations separately. |
| Where were gaps most frequent? | Rajasthan had 98.07% of eligible station-days below target, followed by Karnataka at 90.29%. | Identify which stations contributed most to each state's rate. |

## My MongoDB model

I used one document per station per date. I kept the station name and state in a separate collection because they repeat across dates. I embedded the four stock quantities together so I could compare actual stock with the target in the same reading.

![Station, inventory and replenishment relationships](CoalGuard_ERD.png)

### How I handled repeated readings

The [Daily Coal Stocks dataset](https://ckandev.indiadataportal.com/dataset/daily-coal-stocks/resource/5c4d4d61-615a-4047-a56e-04b2ac8c28a5) from India Data Portal contained 67,507 rows for the year. In 724 pairs, two rows described the same measurement. I kept both sets of labels and counted the coal once. That left 66,783 station-days across 190 stations and 17 states.

![Source records, station identities, paired labels and embedded stock](ERD_04_Source_Lineage.png)

### How I calculated supply risk

Of the 66,701 readings with a positive target, 49,011 fell below it (73.48%). The source flagged 9,601 readings as critical. I kept those measures separate because a gap against target alone cannot tell me whether a plant was about to stop operating.

![Relationships behind the state, streak and cover calculations](ERD_05_Analytical_Model.png)

### Detailed entity relationship diagrams

<details>
<summary>Station references and the unique station-day index · Q08, Q13 and Q15</summary>

![Station and daily inventory](ERD_01_Station_Inventory.png)

</details>

<details>
<summary>Stock components and reconciliation · Q07</summary>

![Stock within a reading](ERD_02_Embedded_Stock.png)

</details>

<details>
<summary>Simulated replenishment requests · Q19 and Q20</summary>

![Simulated requests](ERD_03_Simulated_Requests.png)

</details>

## What I would verify before ordering

The closing gaps produced 127 simulated requests totalling 23.16 million tonnes. I assumed no incoming coal or transfers. Before placing any order, I would deduct confirmed shipments and check whether consumption had changed.

Three reporting dates were missing, so I broke a shortage streak at each gap. Reported stock days were blank throughout. I estimated cover using closing stock divided by average daily consumption over the final seven days.

## Reproduce my analysis

1. Save the source CSV as `daily-coal-stocks.csv` beside [prepare_year.py](prepare_year.py). I linked the source because its redistribution terms were unclear.
2. Run `python prepare_year.py` with Python 3.10 or later. Follow [the import instructions](README.txt) for an empty `CoalGuard_DB`.
3. Run [queries.js](queries.js) in order. Q08 creates the unique index. Q19 writes the simulation. Compare the output with [audit.json](audit.json).
4. Check the Compass evidence for [Q01–20](Compass_basics.pdf), [Q21](Q21.png), [Q22](Q22.png) and [Q23](Q23.png).

I used AI assistance for data preparation, MongoDB queries, analysis, diagrams and documentation.
