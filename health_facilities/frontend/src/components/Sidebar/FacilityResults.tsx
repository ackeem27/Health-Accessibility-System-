import type { NearestFacilityResponse } from '../../services/api';

interface FacilityResultsProps {
    result: NearestFacilityResponse | null;
    loading: boolean;
    error: string | null;
}

export default function FacilityResults({ result, loading, error }: FacilityResultsProps) {
    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Searching...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 text-sm">⚠️ {error}</p>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <p className="text-blue-800 text-sm">
                    👆 Click anywhere on the map to find the nearest health facility
                </p>
            </div>
        );
    }

    const { facility, distance_km, walking_time_minutes, driving_time_minutes } = result;

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4">
                <h3 className="text-white font-bold text-lg">Nearest Facility</h3>
            </div>

            <div className="p-6 space-y-4">
                <div>
                    <h4 className="font-bold text-xl text-gray-900">{facility.name}</h4>
                    <span className="inline-block mt-1 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                        {facility.type}
                    </span>
                </div>

                {facility.address && (
                    <div className="flex items-start">
                        <span className="text-gray-500 mr-2">📍</span>
                        <p className="text-gray-700">{facility.address}</p>
                    </div>
                )}

                {facility.contact && (
                    <div className="flex items-start">
                        <span className="text-gray-500 mr-2">📞</span>
                        <p className="text-gray-700">{facility.contact}</p>
                    </div>
                )}

                <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Distance:</span>
                        <span className="font-bold text-lg text-gray-900">
                            {distance_km.toFixed(2)} km
                        </span>
                    </div>

                    <div className="flex justify-between items-center">
                        <span className="text-gray-600 flex items-center">
                            <span className="mr-1">🚶</span> Walking Time:
                        </span>
                        <span className="font-bold text-lg text-blue-600">
                            ~{walking_time_minutes} min
                        </span>
                    </div>

                    <div className="flex justify-between items-center">
                        <span className="text-gray-600 flex items-center">
                            <span className="mr-1">🚗</span> Driving Time:
                        </span>
                        <span className="font-bold text-lg text-green-600">
                            ~{driving_time_minutes} min
                        </span>
                    </div>
                </div>

                {facility.services && facility.services.length > 0 && (
                    <div className="border-t pt-4">
                        <p className="font-semibold text-gray-900 mb-2">Available Services:</p>
                        <div className="flex flex-wrap gap-2">
                            {facility.services.map((service, idx) => (
                                <span
                                    key={idx}
                                    className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                                >
                                    {service}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
