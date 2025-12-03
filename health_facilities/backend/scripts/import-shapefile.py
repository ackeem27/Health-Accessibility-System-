#!/usr/bin/env python3
"""
Import health facilities shapefile data into PostgreSQL/PostGIS database
"""

import geopandas as gpd
import psycopg2
from psycopg2.extras import execute_values
import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database configuration
DB_CONFIG = {
    'host': os.getenv('DATABASE_HOST', 'localhost'),
    'port': int(os.getenv('DATABASE_PORT', '5432')),
    'database': os.getenv('DATABASE_NAME', 'health_accessibility'),
    'user': os.getenv('DATABASE_USER', 'postgres'),
    'password': os.getenv('DATABASE_PASSWORD')
}

# Path to shapefile
SHAPEFILE_PATH = Path(__file__).parent.parent.parent / 'frontend' / 'src' / 'assets' / 'hotosm_mwi_health_facilities_points_shp.shp'

def clean_facility_type(amenity_value):
    """Map OSM amenity values to our facility types"""
    if not amenity_value:
        return 'Clinic'
    
    amenity_lower = str(amenity_value).lower()
    
    if 'hospital' in amenity_lower:
        return 'Hospital'
    elif 'health' in amenity_lower or 'clinic' in amenity_lower:
        if 'center' in amenity_lower or 'centre' in amenity_lower:
            return 'Health Center'
        return 'Clinic'
    elif 'doctor' in amenity_lower or 'pharmacy' in amenity_lower:
        return 'Clinic'
    else:
        return 'Clinic'

def import_shapefile():
    """Import shapefile data into PostgreSQL"""
    
    print(f"[INFO] Reading shapefile: {SHAPEFILE_PATH}")
    
    # Read shapefile
    gdf = gpd.read_file(SHAPEFILE_PATH)
    
    print(f"[SUCCESS] Loaded {len(gdf)} health facilities")
    print(f"[INFO] Columns: {list(gdf.columns)}")
    
    # Ensure we're using WGS84 (EPSG:4326)
    if gdf.crs.to_epsg() != 4326:
        print(f"[INFO] Converting from {gdf.crs} to EPSG:4326")
        gdf = gdf.to_crs(epsg=4326)
    
    # Connect to database
    print(f"[INFO] Connecting to database: {DB_CONFIG['database']}")
    conn = psycopg2.connect(**DB_CONFIG)
    cursor = conn.cursor()
    
    try:
        # Clear existing data
        print("[INFO] Clearing existing health facilities...")
        cursor.execute("DELETE FROM health_facilities;")
        
        # Prepare data for insertion
        facilities_data = []
        
        for idx, row in gdf.iterrows():
            # Extract coordinates
            geom = row.geometry
            if geom.is_empty:
                continue
                
            lon, lat = geom.x, geom.y
            
            # Extract facility information
            name = row.get('name', f'Health Facility {idx + 1}')
            if not name or str(name).lower() in ['none', 'nan', '']:
                name = f'Health Facility {idx + 1}'
            
            # Determine facility type from amenity field
            amenity = row.get('amenity', 'clinic')
            facility_type = clean_facility_type(amenity)
            
            # Extract additional fields if available
            address = row.get('addr:full') or row.get('addr:street') or None
            contact = row.get('phone') or row.get('contact:phone') or None
            
            # Services - try to extract from operator or healthcare fields
            services = []
            operator = row.get('operator', '')
            healthcare = row.get('healthcare', '')
            
            if operator and str(operator).lower() not in ['none', 'nan', '']:
                services.append(str(operator))
            if healthcare and str(healthcare).lower() not in ['none', 'nan', '']:
                services.append(str(healthcare))
            
            # Add default services based on type
            if facility_type == 'Hospital':
                if not services:
                    services = ['Emergency Care', 'Inpatient Services', 'Outpatient Services']
            elif facility_type == 'Health Center':
                if not services:
                    services = ['Primary Care', 'Maternal Health', 'Immunization']
            else:
                if not services:
                    services = ['Primary Care', 'Consultation']
            
            facilities_data.append((
                name,
                facility_type,
                address,
                contact,
                services,
                lon,
                lat
            ))
        
        # Bulk insert
        print(f"[INFO] Inserting {len(facilities_data)} facilities into database...")
        
        insert_query = """
            INSERT INTO health_facilities (name, type, address, contact, services, location)
            VALUES %s
        """
        
        execute_values(
            cursor,
            insert_query,
            facilities_data,
            template="(%s, %s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326))"
        )
        
        conn.commit()
        
        # Verify insertion
        cursor.execute("SELECT COUNT(*) FROM health_facilities;")
        count = cursor.fetchone()[0]
        
        print(f"[SUCCESS] Successfully imported {count} health facilities!")
        
        # Show sample data
        cursor.execute("""
            SELECT name, type, ST_AsText(location) as location
            FROM health_facilities
            LIMIT 5;
        """)
        
        print("\n[INFO] Sample facilities:")
        for row in cursor.fetchall():
            print(f"  - {row[0]} ({row[1]}) at {row[2]}")
        
        # Show statistics
        cursor.execute("""
            SELECT type, COUNT(*) as count
            FROM health_facilities
            GROUP BY type
            ORDER BY count DESC;
        """)
        
        print("\n[INFO] Facility type distribution:")
        for row in cursor.fetchall():
            print(f"  - {row[0]}: {row[1]}")
        
    except Exception as e:
        conn.rollback()
        print(f"[ERROR] Error importing data: {e}")
        raise
    finally:
        cursor.close()
        conn.close()
        print("\n[INFO] Database connection closed")

if __name__ == '__main__':
    try:
        import_shapefile()
    except Exception as e:
        print(f"\n[ERROR] Import failed: {e}")
        exit(1)
