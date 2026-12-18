# CoalGuard | MongoDB coal inventory analysis

**BDMA · Assignment 1 · Tushar Raj · 075048 · Section K**  
4 March 2024 – 3 March 2025 · 190 stations · 17 states · 66,783 station-days

[Two-page report](CoalGuard_075048.pdf) · [Queries](queries.js) · [Model and cleaning log](Data_guide.md) · [Execution guide](README.txt) · [Audit](audit.json)

## Which stations need a delivery check first?

Below-target stock was common across the year. On the closing date, the more useful question was how long the remaining stock could last at each plant's recent consumption rate.

| Measure | MongoDB result | Management use |
|---|---|---|
| Q9–10 · Frequency | 49,011 of 66,701 eligible station-days below target (73.48%) | Monitor recurring shortfalls |
| Q19–20 · Closing gap | 127 simulated requests for 23,159.2 thousand tonnes | Reconcile inbound stock before ordering |
| Q21 · Persistence | Talwandi Sabo recorded 242 consecutive days below target | Review recurring supply commitments |
| Q22 · Cover | Torangallu SBU II had 0.22 days of cover | Check the next arrival immediately |
| Q23 · Regional exposure | Rajasthan 98.07%, Karnataka 90.29% | Review state-level supply plans |

## Reproduce the analysis

1. Download [Daily Coal Stocks from India Data Portal](https://ckandev.indiadataportal.com/dataset/daily-coal-stocks/resource/5c4d4d61-615a-4047-a56e-04b2ac8c28a5) as `daily-coal-stocks.csv`. The raw data stays with the provider.
2. Run `python prepare_year.py` with Python 3.10+. The [preparation script](prepare_year.py) checks the original file hash before producing two Extended JSON files.
3. Follow [README.txt](README.txt) to import into an empty CoalGuard_DB. Run [queries.js](queries.js) in order from Q01 to Q23. Q08 creates a unique index. Q19 writes synthetic requests only.
4. Compare the results with [the audit](audit.json) and the Compass screenshots below.

![MongoDB collection relationships](CoalGuard_ERD.png)

## Compass evidence

[Q01–20](Compass_basics.pdf) · [Q21 streaks](Q21.png) · [Q22 stock cover](Q22.png) · [Q23 state ranking](Q23.png)

Three dates have no reports. Gaps break streaks. Stock cover assumes recent consumption continues without receipts. A target shortfall alone cannot establish an outage. The request collection is a simulation built from observed data.

AI assisted with data preparation, MongoDB code, analysis and report design. The screenshots capture execution in MongoDB Compass.


## Detailed entity relationship diagrams

The overview above shows all three collections. These views connect the fields in the [data dictionary](Data_guide.md) to the [MongoDB queries](queries.js).

### Station and daily inventory · Q08, Q13 and Q15

![Station and daily inventory](ERD_01_Station_Inventory.png)

### Stock embedded in each reading · Q07

![Stock embedded in each reading](ERD_02_Embedded_Stock.png)

### Simulated replenishment requests · Q19 and Q20

![Simulated replenishment requests](ERD_03_Simulated_Requests.png)
