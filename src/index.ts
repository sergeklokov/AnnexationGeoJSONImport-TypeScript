import * as fs from "fs";
import * as wkx from "wkx";
//import sql from "mssql";
import sql from "mssql/msnodesqlv8";


const geojsonPath = "./Cities and Towns/Cities_and_Towns.geojson";

async function run() {
    const text = fs.readFileSync(geojsonPath, "utf8");
    const geo = JSON.parse(text);

    console.log("Connecting...");
    const pool = await sql.connect({
        server: "localhost", // "localhost\\SQLEXPRESS"
        database: "Phones",
        driver: "ODBC Driver 18 for SQL Server",
        options: {
            trustedConnection: true,
            trustServerCertificate: true,
            encrypt: false
        }
    });
    console.log("Connected.");

    await pool.query(`
        IF OBJECT_ID('dbo.cityandtownannexations', 'U') IS NULL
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

    for (const f of geo.features) {
        const wkt = wkx.Geometry.parseGeoJSON(f.geometry).toWkt();
        const p = f.properties;

        await pool.request()
            .input("wkt", sql.VarChar, wkt)
            .query(`
                INSERT INTO dbo.cityandtownannexations
                (SHAPE, ord, juris)
                VALUES (geometry::STGeomFromText(@wkt, 4326), '${p.Ord}', '${p.Juris}')
            `);
    }

    console.log("Done.");
}

run();
