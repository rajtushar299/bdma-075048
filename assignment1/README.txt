CoalGuard | Assignment 1 | 075048
Download Daily Coal Stocks from https://ckandev.indiadataportal.com/dataset/daily-coal-stocks/resource/5c4d4d61-615a-4047-a56e-04b2ac8c28a5
Save the original file as daily-coal-stocks.csv beside prepare_year.py. The provider has not specified redistribution rights. The SHA-256 check protects against changes to the snapshot. If it fails, obtain the matching archive before reproducing these results.
Run from the same directory with Python 3.10+ and MongoDB Database Tools. Set MONGODB_URI privately for your own empty MongoDB database. The examples use PowerShell.
python prepare_year.py
mongosh "$env:MONGODB_URI" --eval "db=db.getSiblingDB('CoalGuard_DB'); db.createCollection('power_stations'); db.createCollection('inventory_1y')"
mongoimport --uri "$env:MONGODB_URI" --db CoalGuard_DB --collection power_stations --file stations_1y.json --mode insert --stopOnError
mongoimport --uri "$env:MONGODB_URI" --db CoalGuard_DB --collection inventory_1y --file inventory_1y.json --mode insert --stopOnError
mongosh "$env:MONGODB_URI" --file queries.js
Use a URI without a default database. Use MongoDB 5.0 or later with write and index permissions. Alternatively import both newline-delimited JSON files in Compass and run the script in its shell.
Q01-08 check coverage and enforce a unique date/station key. Q09-14 count gaps, sum flows, validate links and rank closing inventory. Q15-18 compare Jharkhand with the closing snapshot. Q19-20 create and total synthetic requests. Q21-23 calculate streaks, cover and regional exposure.
Compare with audit.json and the screenshots. Use a clean database for a fresh run. Q19 keeps an existing request with the same source ID. The script never places real orders.
