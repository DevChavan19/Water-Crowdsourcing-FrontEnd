import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Report } from '../types/models';

// Fix for default marker icons in Leaflet with React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface DashboardMapProps {
    reports?: Report[];
    onPinClick?: (report: Report) => void;
}

// Center the map based on reports if available
const ChangeView = ({ center, zoom }: { center: [number, number], zoom: number }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
};

const DashboardMap = ({ reports = [], onPinClick }: DashboardMapProps) => {
    const [heatmap, setHeatmap] = useState(false);

    // Default center (can be tuned to the actual area of operations)
    const defaultCenter: [number, number] = [20.5937, 78.9629]; // India center
    const [center, setCenter] = useState<[number, number]>(defaultCenter);
    const [zoom, setZoom] = useState(5);

    useEffect(() => {
        if (reports.length > 0) {
            const firstWithCoords = reports.find(r => r.latitude && r.longitude);
            if (firstWithCoords) {
                setCenter([firstWithCoords.latitude, firstWithCoords.longitude]);
                setZoom(10);
            }
        }
    }, [reports]);

    const getPinIcon = (status: string) => {
        let color = '#3B82F6';
        switch (status) {
            case 'SUBMITTED': color = '#EF4444'; break;
            case 'VERIFIED': color = '#F59E0B'; break;
            case 'IN_PROGRESS': color = '#3B82F6'; break;
            case 'RESOLVED': color = '#10B981'; break;
        }

        return L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [14, 14],
            iconAnchor: [7, 14]
        });
    };

    return (
        <div className="glass-panel" style={{
            position: 'relative',
            height: '100%',
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.03)',
            padding: 0,
            border: '1px solid rgba(255, 255, 255, 0.1)',
            zIndex: 1
        }}>
            {/* Header / Legend */}
            <div style={{
                position: 'absolute',
                top: '1rem',
                left: '1rem',
                right: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 1000, // Above leaflet
                pointerEvents: 'none'
            }}>
                <div style={{ pointerEvents: 'auto' }}>
                    <div className="glass-panel" style={{
                        padding: '0.5rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        background: 'rgba(15, 23, 42, 0.8)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(8px)'
                    }}>
                        {['SUBMITTED', 'VERIFIED', 'IN_PROGRESS', 'RESOLVED'].map(s => (
                            <span key={s} style={{ fontSize: '0.7rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                <div style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    background: s === 'SUBMITTED' ? '#EF4444' : s === 'VERIFIED' ? '#F59E0B' : s === 'IN_PROGRESS' ? '#3B82F6' : '#10B981'
                                }}></div>
                                {s.replace('_', ' ')}
                            </span>
                        ))}
                    </div>
                </div>

                <div style={{ pointerEvents: 'auto' }}>
                    <div className="glass-panel" style={{
                        padding: '0.5rem 1rem',
                        background: 'rgba(15, 23, 42, 0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(8px)'
                    }}>
                        <span style={{ fontSize: '0.8rem', color: 'white' }}>Heatmap</span>
                        <div
                            onClick={() => setHeatmap(!heatmap)}
                            style={{
                                width: '30px',
                                height: '16px',
                                borderRadius: '8px',
                                background: heatmap ? 'var(--secondary)' : 'rgba(255,255,255,0.2)',
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'background 0.3s'
                            }}
                        >
                            <div style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                background: 'white',
                                position: 'absolute',
                                top: '2px',
                                left: heatmap ? '16px' : '2px',
                                transition: 'left 0.2s'
                            }}></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Real Map Container */}
            <MapContainer
                center={center}
                zoom={zoom}
                style={{ height: '100%', width: '100%', filter: 'invert(100%) hue-rotate(180deg) brightness(0.9) contrast(0.9)', opacity: 0.8 }}
                zoomControl={false}
                attributionControl={false}
            >
                <ChangeView center={center} zoom={zoom} />
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />

                {reports.map((report) => (
                    (report.latitude && report.longitude) ? (
                        <Marker
                            key={report.reportId}
                            position={[report.latitude, report.longitude]}
                            icon={getPinIcon(report.status)}
                            eventHandlers={{
                                click: () => onPinClick?.(report)
                            }}
                        >
                            <Popup>
                                <div style={{ filter: 'none' }}>
                                    <strong>Report #{report.reportId}</strong><br />
                                    {report.description}<br />
                                    <span style={{ fontSize: '0.8rem', color: '#666' }}>{report.status}</span>
                                </div>
                            </Popup>
                        </Marker>
                    ) : null
                ))}
            </MapContainer>

            {/* Subtle Overlay to match glass aesthetic */}
            <div style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                boxShadow: 'inset 0 0 100px rgba(0,0,0,0.2)',
                background: heatmap ? 'radial-gradient(circle at center, rgba(59, 130, 246, 0.1) 0%, transparent 80%)' : 'none',
                zIndex: 2
            }}></div>
        </div>
    );
};

export default DashboardMap;
