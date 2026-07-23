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
	citynum nvarchar(16) NULL)
GO

CREATE SPATIAL INDEX IX_cityandtownannexations_shape
ON dbo.cityandtownannexations(shape)
USING GEOMETRY_GRID
WITH (
    BOUNDING_BOX = (xmin = -10000000, ymin = -10000000,
                    xmax = 10000000,  ymax = 10000000),
    GRIDS =(LEVEL_1 = HIGH, LEVEL_2 = HIGH, LEVEL_3 = HIGH, LEVEL_4 = HIGH),
    CELLS_PER_OBJECT = 16
)
GO