const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Type definitions
export interface Facility {
    id: number;
    name: string;
    type: string;
    address?: string;
    contact?: string;
    services?: string[];
    geometry: {
        type: string;
        coordinates: [number, number];
    };
}

export interface NearestFacilityResponse {
    facility: Facility;
    distance_km: number;
    walking_time_minutes: number;
    driving_time_minutes: number;
}

export interface RouteResponse {
    type: 'route' | 'straight_line';
    geometry: {
        type: string;
        coordinates: number[][];
    };
    distance_km: number;
    time_minutes: number;
    note?: string;
}

export interface ServiceGapFeature {
    type: 'Feature';
    geometry: {
        type: 'Point';
        coordinates: [number, number];
    };
    properties: {
        distance_km: number;
        underserved: boolean;
    };
}

export interface ServiceGapResponse {
    type: 'FeatureCollection';
    features: ServiceGapFeature[];
}

// API Functions
export async function fetchFacilities(): Promise<Facility[]> {
    const response = await fetch(`${API_BASE_URL}/facilities`);
    if (!response.ok) {
        throw new Error('Failed to fetch facilities');
    }
    const data = await response.json();
    return data.features.map((feature: any) => ({
        id: feature.id,
        ...feature.properties,
        geometry: feature.geometry
    }));
}

export async function findNearestFacility(
    latitude: number,
    longitude: number
): Promise<NearestFacilityResponse> {
    const response = await fetch(`${API_BASE_URL}/facilities/nearest`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ latitude, longitude }),
    });

    if (!response.ok) {
        throw new Error('Failed to find nearest facility');
    }

    return response.json();
}

export async function calculateRoute(
    startLat: number,
    startLng: number,
    endLat: number,
    endLng: number
): Promise<RouteResponse> {
    const response = await fetch(`${API_BASE_URL}/facilities/route`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            start_lat: startLat,
            start_lng: startLng,
            end_lat: endLat,
            end_lng: endLng,
        }),
    });

    if (!response.ok) {
        throw new Error('Failed to calculate route');
    }

    return response.json();
}

export async function getServiceGaps(): Promise<ServiceGapResponse> {
    const response = await fetch(`${API_BASE_URL}/facilities/service-gaps`);
    if (!response.ok) {
        throw new Error('Failed to fetch service gaps');
    }
    return response.json();
}
