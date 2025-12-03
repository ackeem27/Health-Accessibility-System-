# Importing Real Health Facilities Data

This guide explains how to import the real OpenStreetMap health facilities shapefile data into your PostgreSQL database.

## Dataset Information

- **Source**: OpenStreetMap (HOT OSM)
- **Region**: Malawi
- **Export Date**: 2025-12-01
- **Format**: Shapefile (.shp)
- **Location**: `frontend/src/assets/hotosm_mwi_health_facilities_points_shp.*`

## Prerequisites

1. **Python 3.8+** installed on your system
   - Download from: https://www.python.org/downloads/
   - Make sure to check "Add Python to PATH" during installation

2. **PostgreSQL with PostGIS** running
   - Your database should already be set up from the initial setup

3. **Database schema** created
   - Run `npm run db:setup` if you haven't already

## Quick Start (Windows)

### Option 1: Automated Import (Recommended)

Simply run the batch script from the `backend` directory:

```batch
cd backend
import-data.bat
```

This will:
1. Install required Python packages
2. Import the shapefile data into your database
3. Display statistics about the imported data

### Option 2: Manual Import

1. **Install Python dependencies**:
   ```batch
   cd backend
   pip install -r scripts\requirements.txt
   ```

2. **Run the import script**:
   ```batch
   python scripts\import-shapefile.py
   ```

## What the Import Script Does

1. **Reads the shapefile** from `frontend/src/assets/`
2. **Converts coordinates** to WGS84 (EPSG:4326) if needed
3. **Cleans and maps data**:
   - Extracts facility names
   - Maps OSM amenity types to our facility types (Hospital, Health Center, Clinic)
   - Extracts addresses and contact information when available
   - Assigns default services based on facility type
4. **Imports into PostgreSQL** using bulk insert for performance
5. **Shows statistics** about the imported data

## Data Mapping

The script maps OpenStreetMap data to our database schema:

| OSM Field | Database Field | Notes |
|-----------|---------------|-------|
| `name` | `name` | Facility name |
| `amenity` | `type` | Mapped to Hospital/Health Center/Clinic |
| `addr:*` | `address` | Combined address fields |
| `phone` / `contact:phone` | `contact` | Phone number |
| `operator` / `healthcare` | `services` | Array of services |
| `geometry` | `geometry` | Point geometry (PostGIS) |

## Facility Type Mapping

- **Hospital**: OSM amenity contains "hospital"
- **Health Center**: OSM amenity contains "health" or "clinic" with "center/centre"
- **Clinic**: All other health-related amenities (default)

## Troubleshooting

### Python not found
- Make sure Python is installed and added to your PATH
- Try running `python --version` to verify

### pip install fails
- Try using `python -m pip install` instead of just `pip`
- On some systems, use `python3` instead of `python`

### Database connection error
- Verify your `.env` file has correct database credentials
- Make sure PostgreSQL is running
- Check that the database exists: `psql -U postgres -l`

### Import fails with "no such table"
- Run the database setup first: `npm run db:setup`

## Verifying the Import

After import, you can verify the data:

1. **Check the count**:
   ```sql
   SELECT COUNT(*) FROM health_facilities;
   ```

2. **View sample facilities**:
   ```sql
   SELECT name, type, ST_AsText(geometry) as location
   FROM health_facilities
   LIMIT 10;
   ```

3. **Check facility type distribution**:
   ```sql
   SELECT type, COUNT(*) as count
   FROM health_facilities
   GROUP BY type
   ORDER BY count DESC;
   ```

4. **Test the API**:
   - Start the backend: `npm run dev`
   - Visit: http://localhost:3000/api/facilities
   - You should see the real facility data

## Next Steps

After importing the data:

1. **Start the backend server**:
   ```batch
   npm run dev
   ```

2. **Start the frontend** (in a new terminal):
   ```batch
   cd ..\frontend
   npm run dev
   ```

3. **Open the application** in your browser:
   - Default: http://localhost:5173

4. **Test the functionality**:
   - Click on the map to find nearest facilities
   - Toggle the service gaps heatmap
   - Verify the real data is displayed

## Data License

This data is from OpenStreetMap and is available under the Open Database License (ODbL):
- http://opendatacommons.org/licenses/odbl/1.0/

Learn more: https://www.openstreetmap.org/about
