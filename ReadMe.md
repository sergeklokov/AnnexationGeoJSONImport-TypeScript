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

8. Open SQL Server Configuration Manager
>SQLServerManager17.msc
Go to: SQL Server Network Configuration → Protocols for MSSQLSERVER → TCP/IP Enabled
Restart SQL Service after it.


