const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Mock data for when backend is not available
const MOCK_FACILITIES: Facility[] = [
    {
        id: 1,
        name: "Kamuzu Central Hospital",
        type: "Hospital",
        address: "Lilongwe, Malawi",
        contact: "+265 1 789 400",
        services: ["Emergency", "Surgery", "Maternity", "Pediatrics"],
        geometry: {
            type: "Point",
            coordinates: [33.7872, -13.9626]
        }
    },
    {
        id: 2,
        name: "Blantyre District Hospital",
        type: "Hospital", 
        address: "Blantyre, Malawi",
        contact: "+265 1 871 911",
        services: ["Emergency", "Surgery", "Maternity"],
        geometry: {
            type: "Point",
            coordinates: [35.0085, -15.7861]
        }
    },
    {
        id: 3,
        name: "Zomba Central Hospital",
        type: "Hospital",
        address: "Zomba, Malawi", 
        contact: "+265 1 524 222",
        services: ["Emergency", "General Medicine", "Maternity"],
        geometry: {
            type: "Point",
            coordinates: [35.3188, -15.3848]
        }
    }
];

// Check if we're in production without backend
const isProductionWithoutBackend = import.meta.env.PROD && !import.meta.env.VITE_API_URL;

// Debug logging
console.log('Environment:', {
    PROD: import.meta.env.PROD,
    VITE_API_URL: import.meta.env.VITE_API_URL,
    API_BASE_URL,
    isProductionWithoutBackend
});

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
    if (isProductionWithoutBackend) {
        // Return mock data in production when no backend is available
        return Promise.resolve(MOCK_FACILITIES);
    }
    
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
    if (isProductionWithoutBackend) {
        // Mock nearest facility calculation
        const distances = MOCK_FACILITIES.map(facility => {
            const [lng, lat] = facility.geometry.coordinates;
            const distance = Math.sqrt(
                Math.pow(lat - latitude, 2) + Math.pow(lng - longitude, 2)
            ) * 111; // Rough km conversion
            return { facility, distance };
        });
        
        const nearest = distances.reduce((min, curr) => 
            curr.distance < min.distance ? curr : min
        );
        
        return Promise.resolve({
            facility: nearest.facility,
            distance_km: Math.round(nearest.distance * 10) / 10,
            walking_time_minutes: Math.round(nearest.distance * 12), // ~5km/h walking speed
            driving_time_minutes: Math.round(nearest.distance * 2)
        });
    }
    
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
    if (isProductionWithoutBackend) {
        // Mock straight line route
        const distance = Math.sqrt(
            Math.pow(endLat - startLat, 2) + Math.pow(endLng - startLng, 2)
        ) * 111;
        
        return Promise.resolve({
            type: 'straight_line',
            geometry: {
                type: 'LineString',
                coordinates: [[startLng, startLat], [endLng, endLat]]
            },
            distance_km: Math.round(distance * 10) / 10,
            time_minutes: Math.round(distance * 12),
            note: 'Straight line distance (backend not available)'
        });
    }
    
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
    if (isProductionWithoutBackend) {
        // Mock service gaps data
        return Promise.resolve({
            type: 'FeatureCollection',
            features: [
                {
                    type: 'Feature',
                    geometry: {
                        type: 'Point',
                        coordinates: [34.0, -14.0]
                    },
                    properties: {
                        distance_km: 8.5,
                        underserved: true
                    }
                },
                {
                    type: 'Feature', 
                    geometry: {
                        type: 'Point',
                        coordinates: [34.5, -14.5]
                    },
                    properties: {
                        distance_km: 12.2,
                        underserved: true
                    }
                }
            ]
        });
    }
    
    const response = await fetch(`${API_BASE_URL}/facilities/service-gaps`);
    if (!response.ok) {
        throw new Error('Failed to fetch service gaps');
    }
    return response.json();
}
