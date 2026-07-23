import * as fs from "fs";
import * as wkx from "wkx";
import sql from "mssql";
//import sql from "mssql/msnodesqlv8";


const geojsonPath = "./Cities and Towns/Cities_and_Towns.geojson";

async function run() {
    const text = fs.readFileSync(geojsonPath, "utf8");
    const geo = JSON.parse(text);

    console.log("Connecting...");
    const pool = await sql.connect({
        server: "localhost",  // "localhost\\SQLEXPRESS" 
        database: "Phones",
        //driver: 'msnodesqlv8',  //use "mssql/msnodesqlv8"
        driver: "ODBC Driver 18 for SQL Server", // use "mssql";
        options: {
            //trustedConnection: true,
            trustServerCertificate: true
        },
        authentication: {
            type: "ntlm",
            options: {
                userName: "",
                password: "",
                domain: ""
            }
        }   
    });
    console.log("Connected.");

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
