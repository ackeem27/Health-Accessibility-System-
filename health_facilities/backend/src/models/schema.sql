-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgrouting;

-- Health Facilities Table
CREATE TABLE IF NOT EXISTS health_facilities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'Hospital', 'Health Center', 'Clinic', 'Health Post'
    location GEOMETRY(Point, 4326) NOT NULL,
    address TEXT,
    contact VARCHAR(100),
    services TEXT[], -- Array of services offered
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create spatial index for performance
CREATE INDEX IF NOT EXISTS idx_facilities_location ON health_facilities USING GIST(location);

-- Road Network Table (for pgRouting)
-- This will be populated from OSM data
CREATE TABLE IF NOT EXISTS road_network (
    id SERIAL PRIMARY KEY,
    osm_id BIGINT,
    name VARCHAR(255),
    highway VARCHAR(50), -- road type (primary, secondary, footway, etc.)
    geom GEOMETRY(LineString, 4326) NOT NULL,
    source INTEGER,
    target INTEGER,
    length_km DOUBLE PRECISION,
    cost DOUBLE PRECISION, -- travel time in minutes (walking)
    reverse_cost DOUBLE PRECISION
);

-- Create spatial index for road network
CREATE INDEX IF NOT EXISTS idx_road_network_geom ON road_network USING GIST(geom);
CREATE INDEX IF NOT EXISTS idx_road_network_source ON road_network(source);
CREATE INDEX IF NOT EXISTS idx_road_network_target ON road_network(target);

-- Road Network Vertices Table (for pgRouting)
CREATE TABLE IF NOT EXISTS road_network_vertices_pgr (
    id SERIAL PRIMARY KEY,
    osm_id BIGINT,
    geom GEOMETRY(Point, 4326),
    cnt INTEGER,
    chk INTEGER,
    ein INTEGER,
    eout INTEGER
);

CREATE INDEX IF NOT EXISTS idx_vertices_geom ON road_network_vertices_pgr USING GIST(geom);

-- Function to find nearest road vertex to a point
CREATE OR REPLACE FUNCTION find_nearest_vertex(lat DOUBLE PRECISION, lng DOUBLE PRECISION)
RETURNS INTEGER AS $$
DECLARE
    nearest_vertex INTEGER;
BEGIN
    SELECT id INTO nearest_vertex
    FROM road_network_vertices_pgr
    ORDER BY geom <-> ST_SetSRID(ST_MakePoint(lng, lat), 4326)
    LIMIT 1;
    
    RETURN nearest_vertex;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate walking time between two points using road network
CREATE OR REPLACE FUNCTION calculate_walking_route(
    start_lat DOUBLE PRECISION,
    start_lng DOUBLE PRECISION,
    end_lat DOUBLE PRECISION,
    end_lng DOUBLE PRECISION
)
RETURNS TABLE(
    route_geom GEOMETRY,
    distance_km DOUBLE PRECISION,
    time_minutes DOUBLE PRECISION
) AS $$
DECLARE
    start_vertex INTEGER;
    end_vertex INTEGER;
    walking_speed_kmh DOUBLE PRECISION := 5.0; -- Average walking speed
BEGIN
    -- Find nearest vertices
    start_vertex := find_nearest_vertex(start_lat, start_lng);
    end_vertex := find_nearest_vertex(end_lat, end_lng);
    
    -- Calculate route using Dijkstra
    RETURN QUERY
    SELECT 
        ST_Union(r.geom) as route_geom,
        SUM(r.length_km) as distance_km,
        (SUM(r.length_km) / walking_speed_kmh * 60) as time_minutes
    FROM pgr_dijkstra(
        'SELECT id, source, target, cost FROM road_network',
        start_vertex,
        end_vertex,
        directed := false
    ) AS route
    JOIN road_network r ON route.edge = r.id;
END;
$$ LANGUAGE plpgsql;

-- Sample data insertion (for testing)
-- You can remove this after importing your actual data
INSERT INTO health_facilities (name, type, location, address, contact, services) VALUES
('Kamuzu Central Hospital', 'Hospital', ST_SetSRID(ST_MakePoint(33.7872, -13.9626), 4326), 'Lilongwe', '+265-1-721-111', ARRAY['Emergency', 'Surgery', 'Maternity']),
('Blantyre District Hospital', 'Hospital', ST_SetSRID(ST_MakePoint(35.0085, -15.7861), 4326), 'Blantyre', '+265-1-876-333', ARRAY['Emergency', 'Pediatrics', 'Maternity']),
('Zomba Central Hospital', 'Hospital', ST_SetSRID(ST_MakePoint(35.3188, -15.3850), 4326), 'Zomba', '+265-1-524-155', ARRAY['Emergency', 'Surgery', 'Outpatient'])
ON CONFLICT DO NOTHING;
