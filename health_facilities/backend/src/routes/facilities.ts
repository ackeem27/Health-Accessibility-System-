import { Router, Request, Response } from 'express';
import pool from '../config/database';

const router = Router();

// Get all health facilities as GeoJSON
router.get('/facilities', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        json_build_object(
          'type', 'FeatureCollection',
          'features', json_agg(
            json_build_object(
              'type', 'Feature',
              'id', id,
              'geometry', ST_AsGeoJSON(location)::json,
              'properties', json_build_object(
                'name', name,
                'type', type,
                'address', address,
                'contact', contact,
                'services', services
              )
            )
          )
        ) as geojson
      FROM health_facilities
    `);

    res.json(result.rows[0].geojson);
  } catch (error) {
    console.error('Error fetching facilities:', error);
    res.status(500).json({ error: 'Failed to fetch facilities' });
  }
});

// Find nearest facility to a given location
router.post('/facilities/nearest', async (req: Request, res: Response) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const result = await pool.query(`
      SELECT 
        id,
        name,
        type,
        address,
        contact,
        services,
        ST_AsGeoJSON(location)::json as geometry,
        ST_Distance(
          location::geography,
          ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography
        ) / 1000 as distance_km
      FROM health_facilities
      ORDER BY location <-> ST_SetSRID(ST_MakePoint($2, $1), 4326)
      LIMIT 1
    `, [latitude, longitude]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No facilities found' });
    }

    const facility = result.rows[0];

    // Calculate travel times
    const walkingSpeedKmh = parseFloat(process.env.WALKING_SPEED_KMH || '5'); // 5 km/h average walking speed
    const drivingSpeedKmh = parseFloat(process.env.DRIVING_SPEED_KMH || '40'); // 40 km/h average driving speed (accounting for rural roads)

    const walkingTimeMinutes = (facility.distance_km / walkingSpeedKmh) * 60;
    const drivingTimeMinutes = (facility.distance_km / drivingSpeedKmh) * 60;

    res.json({
      facility: {
        id: facility.id,
        name: facility.name,
        type: facility.type,
        address: facility.address,
        contact: facility.contact,
        services: facility.services,
        geometry: facility.geometry
      },
      distance_km: parseFloat(facility.distance_km.toFixed(2)),
      walking_time_minutes: Math.round(walkingTimeMinutes),
      driving_time_minutes: Math.round(drivingTimeMinutes)
    });
  } catch (error) {
    console.error('Error finding nearest facility:', error);
    res.status(500).json({ error: 'Failed to find nearest facility' });
  }
});

// Calculate walking route between two points
router.post('/facilities/route', async (req: Request, res: Response) => {
  try {
    const { start_lat, start_lng, end_lat, end_lng } = req.body;

    if (!start_lat || !start_lng || !end_lat || !end_lng) {
      return res.status(400).json({ error: 'Start and end coordinates are required' });
    }

    // Try to calculate route using road network
    const routeResult = await pool.query(`
      SELECT * FROM calculate_walking_route($1, $2, $3, $4)
    `, [start_lat, start_lng, end_lat, end_lng]);

    if (routeResult.rows.length > 0 && routeResult.rows[0].route_geom) {
      const route = routeResult.rows[0];
      const geojson = await pool.query(`
        SELECT ST_AsGeoJSON($1)::json as geometry
      `, [route.route_geom]);

      return res.json({
        type: 'route',
        geometry: geojson.rows[0].geometry,
        distance_km: parseFloat(route.distance_km.toFixed(2)),
        time_minutes: Math.round(route.time_minutes)
      });
    }

    // Fallback: straight line if no road network available
    const straightLine = await pool.query(`
      SELECT 
        ST_AsGeoJSON(
          ST_MakeLine(
            ST_SetSRID(ST_MakePoint($2, $1), 4326),
            ST_SetSRID(ST_MakePoint($4, $3), 4326)
          )
        )::json as geometry,
        ST_Distance(
          ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography,
          ST_SetSRID(ST_MakePoint($4, $3), 4326)::geography
        ) / 1000 as distance_km
    `, [start_lat, start_lng, end_lat, end_lng]);

    const distance = straightLine.rows[0].distance_km;
    const walkingSpeedKmh = parseFloat(process.env.WALKING_SPEED_KMH || '5');
    const timeMinutes = (distance / walkingSpeedKmh) * 60;

    res.json({
      type: 'straight_line',
      geometry: straightLine.rows[0].geometry,
      distance_km: parseFloat(distance.toFixed(2)),
      time_minutes: Math.round(timeMinutes),
      note: 'Road network not available, showing straight-line distance'
    });
  } catch (error) {
    console.error('Error calculating route:', error);
    res.status(500).json({ error: 'Failed to calculate route' });
  }
});

// Get service gap heatmap data (areas far from facilities)
router.get('/facilities/service-gaps', async (req: Request, res: Response) => {
  try {
    const thresholdKm = parseFloat(process.env.SERVICE_GAP_THRESHOLD_KM || '5');

    // Generate a grid of points across Malawi's bounding box
    // Malawi approximate bounds: 32.6-35.9°E, 9.4-17.1°S
    const result = await pool.query(`
      WITH grid AS (
        SELECT 
          ST_SetSRID(ST_MakePoint(x, y), 4326) as point
        FROM 
          generate_series(32.6, 35.9, 0.1) as x,
          generate_series(-17.1, -9.4, 0.1) as y
      ),
      distances AS (
        SELECT 
          grid.point,
          MIN(ST_Distance(grid.point::geography, hf.location::geography)) / 1000 as min_distance_km
        FROM grid
        CROSS JOIN health_facilities hf
        GROUP BY grid.point
      )
      SELECT 
        json_build_object(
          'type', 'FeatureCollection',
          'features', json_agg(
            json_build_object(
              'type', 'Feature',
              'geometry', ST_AsGeoJSON(point)::json,
              'properties', json_build_object(
                'distance_km', ROUND(min_distance_km::numeric, 2),
                'underserved', min_distance_km > $1
              )
            )
          )
        ) as geojson
      FROM distances
      WHERE min_distance_km > $1
    `, [thresholdKm]);

    res.json(result.rows[0].geojson || { type: 'FeatureCollection', features: [] });
  } catch (error) {
    console.error('Error generating service gaps:', error);
    res.status(500).json({ error: 'Failed to generate service gap data' });
  }
});

export default router;
