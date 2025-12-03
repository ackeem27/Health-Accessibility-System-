import { useState, useEffect } from 'react';
import FacilityMap from './components/Map/FacilityMap';
import FacilityResults from './components/Sidebar/FacilityResults';
import {
  fetchFacilities,
  findNearestFacility,
  calculateRoute,
  getServiceGaps
} from './services/api';
import type {
  Facility,
  NearestFacilityResponse,
  ServiceGapFeature
} from './services/api';
import './App.css';

function App() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<[number, number] | null>(null);
  const [nearestFacility, setNearestFacility] = useState<Facility | null>(null);
  const [searchResult, setSearchResult] = useState<NearestFacilityResponse | null>(null);
  const [route, setRoute] = useState<[number, number][] | null>(null);
  const [heatmapPoints, setHeatmapPoints] = useState<[number, number, number][]>([]);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load facilities on mount
  useEffect(() => {
    loadFacilities();
  }, []);

  const loadFacilities = async () => {
    try {
      const data = await fetchFacilities();
      setFacilities(data);
    } catch (err) {
      console.error('Failed to load facilities:', err);
      setError('Failed to load health facilities. Please check if the backend is running.');
    }
  };

  const handleLocationSelect = async (lat: number, lng: number) => {
    setSelectedLocation([lat, lng]);
    setLoading(true);
    setError(null);
    setRoute(null);

    try {
      // Find nearest facility
      const result = await findNearestFacility(lat, lng);
      setSearchResult(result);
      setNearestFacility(result.facility);

      // Calculate route
      const facilityCoords = result.facility.geometry.coordinates;
      const routeData = await calculateRoute(
        lat,
        lng,
        facilityCoords[1],
        facilityCoords[0]
      );

      // Convert route geometry to array of [lat, lng] pairs
      if (routeData.geometry.type === 'LineString') {
        const routePoints = routeData.geometry.coordinates.map(
          (coord: number[]) => [coord[1], coord[0]] as [number, number]
        );
        setRoute(routePoints);
      }
    } catch (err) {
      console.error('Search failed:', err);
      setError('Failed to find nearest facility. Please try again.');
      setSearchResult(null);
      setNearestFacility(null);
    } finally {
      setLoading(false);
    }
  };

  const toggleHeatmap = async () => {
    if (!showHeatmap && heatmapPoints.length === 0) {
      try {
        const data = await getServiceGaps();
        const points = data.features.map((feature: ServiceGapFeature) => [
          feature.geometry.coordinates[1],
          feature.geometry.coordinates[0],
          feature.properties.distance_km / 10 // Normalize intensity
        ] as [number, number, number]);
        setHeatmapPoints(points);
      } catch (err) {
        console.error('Failed to load service gaps:', err);
      }
    }
    setShowHeatmap(!showHeatmap);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">🏥 Health Facility Accessibility</h1>
          <p className="app-subtitle">Find the nearest health facility in Malawi</p>
        </div>
        <button
          onClick={toggleHeatmap}
          className={`heatmap-toggle ${showHeatmap ? 'active' : ''}`}
        >
          {showHeatmap ? '🗺️ Hide Service Gaps' : '🔥 Show Service Gaps'}
        </button>
      </header>

      {/* Main Content */}
      <div className="main-content">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-content">
            <div className="info-card">
              <h2 className="info-title">How to Use</h2>
              <ol className="info-list">
                <li>Click anywhere on the map to set your location</li>
                <li>View the nearest health facility</li>
                <li>See walking distance and estimated time</li>
                <li>Toggle service gaps to see underserved areas</li>
              </ol>
            </div>

            <FacilityResults
              result={searchResult}
              loading={loading}
              error={error}
            />

            {/* Legend */}
            <div className="legend-card">
              <h3 className="legend-title">Map Legend</h3>
              <div className="legend-items">
                <div className="legend-item">
                  <span className="legend-marker hospital"></span>
                  <span>Hospital</span>
                </div>
                <div className="legend-item">
                  <span className="legend-marker health-center"></span>
                  <span>Health Center</span>
                </div>
                <div className="legend-item">
                  <span className="legend-marker clinic"></span>
                  <span>Clinic</span>
                </div>
                <div className="legend-item">
                  <span className="legend-marker user"></span>
                  <span>Your Location</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Map */}
        <main className="map-container">
          <FacilityMap
            facilities={facilities}
            selectedLocation={selectedLocation}
            onLocationSelect={handleLocationSelect}
            nearestFacility={nearestFacility}
            route={route}
            heatmapPoints={heatmapPoints}
            showHeatmap={showHeatmap}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
