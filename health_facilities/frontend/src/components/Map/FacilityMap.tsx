import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, Polyline } from 'react-leaflet';
import { Icon } from 'leaflet';
import type { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Facility } from '../../services/api';
import HeatmapLayer from './HeatmapLayer';

// Fix for default marker icons in React-Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

interface FacilityMapProps {
    facilities: Facility[];
    selectedLocation: [number, number] | null;
    onLocationSelect: (lat: number, lng: number) => void;
    nearestFacility: Facility | null;
    route: [number, number][] | null;
    heatmapPoints?: [number, number, number][];
    showHeatmap?: boolean;
}

// Component to handle map clicks
function LocationSelector({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
    useMapEvents({
        click: (e) => {
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

// Custom marker icons for different facility types
const facilityIcons: Record<string, Icon> = {
    Hospital: new Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: markerShadow,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    }),
    'Health Center': new Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
        shadowUrl: markerShadow,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    }),
    Clinic: new Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
        shadowUrl: markerShadow,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    }),
};

const userLocationIcon = new Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

export default function FacilityMap({
    facilities,
    selectedLocation,
    onLocationSelect,
    nearestFacility,
    route,
    heatmapPoints = [],
    showHeatmap = false
}: FacilityMapProps) {
    const [center] = useState<LatLngExpression>([-13.9626, 33.7741]); // Malawi center

    return (
        <MapContainer
            center={center}
            zoom={7}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <LocationSelector onLocationSelect={onLocationSelect} />

            {/* Health Facility Markers */}
            {facilities.map((facility) => {
                const position: LatLngExpression = [
                    facility.geometry.coordinates[1],
                    facility.geometry.coordinates[0]
                ];
                const icon = facilityIcons[facility.type] || facilityIcons['Clinic'];
                const isNearest = nearestFacility?.id === facility.id;

                return (
                    <Marker
                        key={facility.id}
                        position={position}
                        icon={icon}
                        opacity={isNearest ? 1 : 0.7}
                    >
                        <Popup>
                            <div className="p-2">
                                <h3 className="font-bold text-lg">{facility.name}</h3>
                                <p className="text-sm text-gray-600">{facility.type}</p>
                                {facility.address && (
                                    <p className="text-sm mt-1">📍 {facility.address}</p>
                                )}
                                {facility.contact && (
                                    <p className="text-sm">📞 {facility.contact}</p>
                                )}
                                {facility.services && facility.services.length > 0 && (
                                    <div className="mt-2">
                                        <p className="text-xs font-semibold">Services:</p>
                                        <ul className="text-xs list-disc list-inside">
                                            {facility.services.map((service, idx) => (
                                                <li key={idx}>{service}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                );
            })}

            {/* User Selected Location */}
            {selectedLocation && (
                <Marker position={selectedLocation} icon={userLocationIcon}>
                    <Popup>
                        <div className="p-2">
                            <h3 className="font-bold">Your Location</h3>
                            <p className="text-sm">
                                {selectedLocation[0].toFixed(4)}, {selectedLocation[1].toFixed(4)}
                            </p>
                        </div>
                    </Popup>
                </Marker>
            )}

            {/* Route Polyline */}
            {route && route.length > 0 && (
                <Polyline
                    positions={route}
                    color="#3b82f6"
                    weight={4}
                    opacity={0.7}
                />
            )}

            {/* Heatmap Layer */}
            {showHeatmap && heatmapPoints.length > 0 && (
                <HeatmapLayer points={heatmapPoints} show={showHeatmap} />
            )}
        </MapContainer>
    );
}
