import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

interface HeatmapLayerProps {
    points: [number, number, number][]; // [lat, lng, intensity]
    show: boolean;
}

export default function HeatmapLayer({ points, show }: HeatmapLayerProps) {
    const map = useMap();
    const heatLayerRef = useRef<L.HeatLayer | null>(null);

    useEffect(() => {
        if (!show) {
            if (heatLayerRef.current) {
                map.removeLayer(heatLayerRef.current);
                heatLayerRef.current = null;
            }
            return;
        }

        if (points.length === 0) return;

        // Remove existing layer
        if (heatLayerRef.current) {
            map.removeLayer(heatLayerRef.current);
        }

        // Create new heatmap layer
        heatLayerRef.current = (L as any).heatLayer(points, {
            radius: 25,
            blur: 35,
            maxZoom: 10,
            max: 1.0,
            gradient: {
                0.0: 'blue',
                0.5: 'yellow',
                0.8: 'orange',
                1.0: 'red'
            }
        }).addTo(map);

        return () => {
            if (heatLayerRef.current) {
                map.removeLayer(heatLayerRef.current);
                heatLayerRef.current = null;
            }
        };
    }, [map, points, show]);

    return null;
}
