import React, { useState, useEffect, useRef } from 'react';
import { projects, energyTypeColors } from '../constants';
import type { Project, TranslationFunction, Language, EnergyType, ProjectStatus } from '../types';

interface FilterPanelProps {
    t: TranslationFunction;
    language: Language;
    onFilterChange: (filters: { region: string; type: string; status: string }) => void;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ t, language, onFilterChange }) => {
    const [region, setRegion] = useState('all');
    const [type, setType] = useState('all');
    const [status, setStatus] = useState('all');

    const regions = ['all', ...Array.from(new Set(projects.map(p => p.region.en.toLowerCase().replace(/ /g, '_'))))];
    const types = ['all', 'solar', 'wind', 'hydro', 'thermal', 'nuclear'];
    const statuses = ['all', 'operational', 'under_construction'];

    useEffect(() => {
        onFilterChange({ region, type, status });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [region, type, status]);
    
    const Select: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }> = ({ label, value, onChange, options }) => (
        <div className="mb-4">
            <label className="block text-emerald-text text-sm font-bold mb-2">{label}</label>
            <select value={value} onChange={onChange} className="w-full bg-dark-primary border border-gray-600 rounded-md py-2 px-3 text-light-gray focus:outline-none focus:ring-2 focus:ring-emerald-glow/50">
                {options.map(opt => <option key={opt} value={opt}>{t(opt)}</option>)}
            </select>
        </div>
    );

    return (
        <div className="p-4 bg-dark-secondary/80 backdrop-blur-sm rounded-lg border border-gray-700/50 shadow-lg">
            <h2 className="text-xl font-bold text-emerald-glow mb-4 border-b-2 border-emerald-glow/30 pb-2">{t('filters')}</h2>
            <Select label={t('region')} value={region} onChange={e => setRegion(e.target.value)} options={regions} />
            <Select label={t('energyType')} value={type} onChange={e => setType(e.target.value)} options={types} />
            <Select label={t('status')} value={status} onChange={e => setStatus(e.target.value)} options={statuses} />
        </div>
    );
};

interface SummaryPanelProps {
    t: TranslationFunction;
    count: number;
    totalCapacity: number;
}

const SummaryPanel: React.FC<SummaryPanelProps> = ({ t, count, totalCapacity }) => (
    <div className="mt-4 p-4 bg-dark-secondary/80 backdrop-blur-sm rounded-lg border border-gray-700/50 shadow-lg">
        <h2 className="text-xl font-bold text-emerald-glow mb-4 border-b-2 border-emerald-glow/30 pb-2">{t('dynamicSummary')}</h2>
        <div className="space-y-2">
            <div className="flex justify-between items-center text-light-gray">
                <span>{t('totalProjects')}:</span>
                <span className="font-bold text-emerald-text text-lg">{count}</span>
            </div>
            <div className="flex justify-between items-center text-light-gray">
                <span>{t('totalCapacity')}:</span>
                <span className="font-bold text-emerald-text text-lg">{totalCapacity.toLocaleString()} MW</span>
            </div>
        </div>
    </div>
);

const ProjectMap: React.FC<{ t: TranslationFunction; language: Language }> = ({ t, language }) => {
    const mapRef = useRef<HTMLDivElement>(null);
    // Fix: Changed google.maps types to any to resolve namespace errors.
    const [map, setMap] = useState<any | null>(null);
    const markersRef = useRef<any[]>([]);
    const infoWindowRef = useRef<any | null>(null);
    const [filteredProjects, setFilteredProjects] = useState<Project[]>(projects);
    const [isApiLoaded, setIsApiLoaded] = useState(!!(window as any).google?.maps);

    useEffect(() => {
        const handleApiLoad = () => setIsApiLoaded(true);

        // If the Google Maps API is not loaded yet, add an event listener.
        if (!(window as any).google?.maps) {
            window.addEventListener('mapsApiLoaded', handleApiLoad);
        }

        // Cleanup: remove the event listener when the component unmounts.
        return () => {
            window.removeEventListener('mapsApiLoaded', handleApiLoad);
        };
    }, []);

    useEffect(() => {
        // Initialize the map only when the API is loaded and the map hasn't been created yet.
        if (mapRef.current && !map && isApiLoaded) {
            // Fix: Cast window to any to access google.maps, as types are not declared.
            const newMap = new (window as any).google.maps.Map(mapRef.current, {
                center: { lat: 26.8206, lng: 30.8025 },
                zoom: 6,
                mapId: "EGYPT_ENERGY_MAP",
                disableDefaultUI: true,
                styles: [
                    { elementType: "geometry", stylers: [{ color: "#161B22" }] },
                    { elementType: "labels.text.stroke", stylers: [{ color: "#0D1117" }] },
                    { elementType: "labels.text.fill", stylers: [{ color: "#6B7280" }] },
                    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#9CA3AF" }]},
                    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#6B7280" }]},
                    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#162b22" }] },
                    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6B887B" }] },
                    { featureType: "road", elementType: "geometry", stylers: [{ color: "#374151" }] },
                    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1F2937" }] },
                    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9CA3AF" }] },
                    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#34D399" }] },
                    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#0D1117" }] },
                    { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#F9FAFB" }] },
                    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
                    { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
                    { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
                    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#5074a1" }] },
                    { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] },
                ],
            });
            setMap(newMap);
            // Fix: Cast window to any to access google.maps, as types are not declared.
            infoWindowRef.current = new (window as any).google.maps.InfoWindow({
                content: '',
                // Fix: Cast window to any to access google.maps, as types are not declared.
                pixelOffset: new (window as any).google.maps.Size(0, -30),
            });
        }
    }, [map, isApiLoaded]);

    useEffect(() => {
        if (!map) return;

        markersRef.current.forEach(marker => marker.setMap(null));
        markersRef.current = [];

        filteredProjects.forEach(project => {
            // Fix: Cast window to any to access google.maps, as types are not declared.
            const marker = new (window as any).google.maps.Marker({
                position: project.coords,
                map: map,
                title: project.name[language],
                icon: {
                    // Fix: Cast window to any to access google.maps, as types are not declared.
                    path: (window as any).google.maps.SymbolPath.CIRCLE,
                    fillColor: energyTypeColors[project.type],
                    fillOpacity: 1,
                    strokeColor: '#fff',
                    strokeWeight: 1.5,
                    scale: 8
                }
            });

            marker.addListener('click', () => {
                if (infoWindowRef.current) {
                    const contentString = `
                    <div class="bg-dark-primary text-light-gray p-2 rounded-lg font-sans max-w-xs" dir="${language === 'ar' ? 'rtl' : 'ltr'}">
                        <img src="${project.image}" alt="${project.name[language]}" class="w-full h-24 object-cover rounded-t-md mb-2" />
                        <h3 class="text-lg font-bold text-emerald-text mb-1">${project.name[language]}</h3>
                        <p class="text-sm"><strong>${t('productionCapacity')}:</strong> ${project.capacity} MW</p>
                        <p class="text-sm"><strong>${t('status')}:</strong> ${t(project.status)}</p>
                        <p class="text-sm"><strong>${t('developer')}:</strong> ${project.developer}</p>
                        <p class="text-sm"><strong>${t('region')}:</strong> ${project.region[language]}</p>
                    </div>`;
                    infoWindowRef.current.setContent(contentString);
                    infoWindowRef.current.open(map, marker);
                }
            });
            markersRef.current.push(marker);
        });
    }, [map, filteredProjects, language, t]);

    const handleFilterChange = (filters: { region: string; type: string; status: string }) => {
        const newFilteredProjects = projects.filter(p => 
            (filters.region === 'all' || p.region.en.toLowerCase().replace(/ /g, '_') === filters.region) &&
            (filters.type === 'all' || p.type === filters.type) &&
            (filters.status === 'all' || p.status === filters.status)
        );
        setFilteredProjects(newFilteredProjects);
    };

    const totalCapacity = filteredProjects.reduce((sum, p) => sum + p.capacity, 0);

    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[calc(100vh-10rem)]">
            <div className="md:col-span-3 order-2 md:order-1 flex flex-col">
                <FilterPanel t={t} language={language} onFilterChange={handleFilterChange} />
                <SummaryPanel t={t} count={filteredProjects.length} totalCapacity={totalCapacity} />
            </div>
            <div className="md:col-span-9 order-1 md:order-2 h-full min-h-[300px] rounded-lg overflow-hidden shadow-emerald border border-gray-700/50">
                <div ref={mapRef} className="w-full h-full" />
            </div>
        </div>
    );
};

export default ProjectMap;