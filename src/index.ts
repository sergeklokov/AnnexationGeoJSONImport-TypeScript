import * as fs from "fs";
import * as wkx from "wkx";
//import sql from "mssql";
import sql from "mssql/msnodesqlv8";


const geojsonPath = "./Cities and Towns/Cities_and_Towns.geojson";

async function run() {
    const text = fs.readFileSync(geojsonPath, "utf8");
    const geoJsonData = JSON.parse(text);

    try{
        console.log("Connecting...");
        
        // const connectionPool = await sql.connect({
        //     server: "localhost", // "localhost\\SQLEXPRESS"
        //     database: "Phones",
        //     driver: "ODBC Driver 18 for SQL Server",
        //     options: {
        //         trustedConnection: true,
        //         trustServerCertificate: true,
        //         encrypt: false
        //     }
        // });

        // If TCP/IP disabled, use the following connection string instead of the above commented-out code.
        // Then the SQL Native Client stack decides whether to use:
        // Shared Memory
        // Named Pipes
        // TCP/IP
        const connectionPool = await sql.connect({
            connectionString:
            "Driver={ODBC Driver 18 for SQL Server};" +
            "Server=localhost;" +
            "Database=Phones;" +
            "Trusted_Connection=Yes;" +
            "TrustServerCertificate=Yes;" +
            "Encrypt=No;",
            connectionTimeout: 5000
        });

        console.log("Connected.");

        
        const now = new Date();

        const backupTableName =
            `cityandtownannexations_${now.getFullYear()}` +
            `${String(now.getMonth() + 1).padStart(2, "0")}` +
            `${String(now.getDate()).padStart(2, "0")}_` +
            `${String(now.getHours()).padStart(2, "0")}` +
            `${String(now.getMinutes()).padStart(2, "0")}` +
            `${String(now.getSeconds()).padStart(2, "0")}`;

        await connectionPool.query(`
            IF OBJECT_ID('dbo.cityandtownannexations', 'U') IS NOT NULL
            BEGIN
                DECLARE @sql nvarchar(max) =
                    'SELECT * INTO dbo.${backupTableName} FROM dbo.cityandtownannexations';

                EXEC(@sql);

                TRUNCATE TABLE dbo.cityandtownannexations;
            END
            ELSE
            BEGIN
                CREATE TABLE dbo.cityandtownannexations(
                    objectid int IDENTITY(1,1) NOT NULL PRIMARY KEY,
                    SHAPE geometry NULL,
                    ord nvarchar(16) NULL,
                    orddate datetime NULL,
                    juris nvarchar(20) NULL,
                    bdval nvarchar(6) NULL,
                    bdtype nvarchar(6) NULL,
                    wardnum nvarchar(2) NULL,
                    lgllabel nvarchar(30) NULL,
                    ward nvarchar(25) NULL,
                    effectivedate datetime NULL,
                    annex nvarchar(15) NULL,
                    wwwaddress nvarchar(200) NULL,
                    bdname nvarchar(50) NULL,
                    jurissubtype int NULL,
                    editdate datetime NULL,
                    createdate datetime NULL,
                    acres float NULL,
                    citynum nvarchar(16) NULL
                );

                CREATE SPATIAL INDEX IX_cityandtownannexations_shape
                ON dbo.cityandtownannexations(shape)
                USING GEOMETRY_GRID
                WITH (
                    BOUNDING_BOX = (xmin = -10000000, ymin = -10000000, xmax = 10000000, ymax = 10000000),
                    GRIDS = (LEVEL_1 = HIGH, LEVEL_2 = HIGH, LEVEL_3 = HIGH, LEVEL_4 = HIGH),
                    CELLS_PER_OBJECT = 16
                );
            END
        `);

        // Loop over each GeoJSON feature and insert it into SQL Server as a spatial geometry row.
        for (const feature of geoJsonData.features) {
            // WKT (Well-Known Text) is a text representation of the geometry that SQL Server can parse.
            // Examples of WKT: POINT (33.3079 -111.8413), POLYGON ((0 0, 10 0, 10 10, 0 10, 0 0))
            const wkt = wkx.Geometry.parseGeoJSON(feature.geometry).toWkt();
            const properties = feature.properties;

            await connectionPool.request()
                .input("wkt", sql.VarChar, wkt)
                .query(`
                    INSERT INTO dbo.cityandtownannexations
                    (SHAPE, ord, juris)
                    VALUES (geometry::STGeomFromText(@wkt, 4326), '${properties.Ord}', '${properties.Juris}')
                `);
        }

        console.log("Done.");

    }
    catch (err) {
        console.error("Error connecting to SQL Server:", err);
        return;
    }

}

run();
