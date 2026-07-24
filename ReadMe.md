# Annexation GeoJSON Import (TypeScript)

This project is a TypeScript application that imports GeoJSON data into Microsoft SQL Server. It reads the provided `.geojson` file, converts each feature geometry into WKT, and inserts the resulting spatial data into a SQL Server table.

The current implementation processes the GeoJSON features one by one and sends a separate SQL `INSERT` for each row. This is fine for smaller files, but for larger datasets it will be much slower. A future rewrite should switch to a bulk insert pattern such as `SqlBulkCopy` or a staged-table bulk load.

![Source JSON](./geojson.png)


![Destination SQL table](./selects.png)

## Installation and build steps

1. Check Node.js
node -v

2. Check npm
npm -v

3. How to check if Angular’s local TypeScript exists
npx tsc -v

PS C:\Repos\AnnexationGeoJSONImport-TypeScript> npm install typescript ts-node @types/node --save-dev

4. Check presense of TypeScript compiler again:
PS C:\Repos\AnnexationGeoJSONImport-TypeScript> npx tsc -v
Version 7.0.2
PS C:\Repos\AnnexationGeoJSONImport-TypeScript> npx ts-node -v
v10.9.2

5. Install SQL Server and convert GeoJSON → WKT.
npm install mssql wkx

6. Install additional libraries:
PS C:\Repos\AnnexationGeoJSONImport-TypeScript> npm install msnodesqlv8

7. Install ODBC Driver for SQL Server
![Existing drivers](./existing%20drivers.png)

8. Open SQL Server Configuration Manager
>SQLServerManager17.msc
Go to: SQL Server Network Configuration → Protocols for MSSQLSERVER → TCP/IP Enabled
Restart SQL Service after it.

![SQL Configuration](./SQL%20Server%20Configuration%20Manager.png)


9. Working SQL connection settings used by this project:

```ts
const pool = await sql.connect({
  server: "localhost",
  database: "Phones",
  driver: "ODBC Driver 18 for SQL Server",
  options: {
    trustedConnection: true,
    trustServerCertificate: true,
    encrypt: false
  }
});
```

Important notes:
- The `mssql/msnodesqlv8` import works with the explicit ODBC driver name above.
- The original error (`Data source name not found and no default driver specified`) was caused by the driver/ODBC configuration not matching the installed SQL Server driver stack.
- The project now compiles and runs successfully with:

```powershell
npx tsc ; node dist/index.js
```


