import React, { useState, useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for default marker icon
const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LocationPickerProps {
    onConfirm: (lat: number, lng: number, address: string) => void;
    onCancel: () => void;
}

const LocationPicker: React.FC<LocationPickerProps> = ({ onConfirm, onCancel }) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);

    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [address, setAddress] = useState<string>("");
    const [loadingAddress, setLoadingAddress] = useState(false);

    // Search state
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    // Initialize map
    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5);

        L.tileLayer('http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
            maxZoom: 20,
            subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
            attribution: '&copy; <a href="https://www.google.com/maps">Google Maps</a>',
        }).addTo(map);

        map.on('click', (e: L.LeafletMouseEvent) => {
            const { lat, lng } = e.latlng;
            setPosition({ lat, lng });
        });

        mapInstanceRef.current = map;

        // Try to get user location
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    map.setView([latitude, longitude], 15);
                },
                () => {
                    // Keep default view on error
                }
            );
        }

        // Fix map size after mount
        setTimeout(() => {
            map.invalidateSize();
        }, 200);

        return () => {
            map.remove();
            mapInstanceRef.current = null;
        };
    }, []);

    // Update marker when position changes
    useEffect(() => {
        if (!mapInstanceRef.current || !position) return;

        if (markerRef.current) {
            markerRef.current.setLatLng([position.lat, position.lng]);
        } else {
            markerRef.current = L.marker([position.lat, position.lng]).addTo(mapInstanceRef.current);
        }

        mapInstanceRef.current.setView([position.lat, position.lng], mapInstanceRef.current.getZoom());
    }, [position]);

    // Fetch address when position changes
    useEffect(() => {
        if (!position) {
            setAddress("");
            return;
        }

        setLoadingAddress(true);
        const fetchAddress = async () => {
            try {
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.lat}&lon=${position.lng}`
                );
                const data = await response.json();
                if (data && data.display_name) {
                    setAddress(data.display_name);
                } else {
                    setAddress("Address not found");
                }
            } catch (error) {
                console.error("Error fetching address:", error);
                setAddress("Error fetching address");
            } finally {
                setLoadingAddress(false);
            }
        };
        fetchAddress();
    }, [position]);

    const handleConfirm = () => {
        if (position) {
            onConfirm(position.lat, position.lng, address);
        }
    };



    // ... (keep existing useEffects)

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();
            setSearchResults(data);
        } catch (error) {
            console.error("Error searching location:", error);
        } finally {
            setIsSearching(false);
        }
    };

    const selectResult = (result: any) => {
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);
        setPosition({ lat, lng });
        setSearchResults([]);
        if (mapInstanceRef.current) {
            mapInstanceRef.current.setView([lat, lng], 16);
        }
    };

    return (
        <div className="h-full w-full flex flex-col gap-4">
            <div className="flex-1 rounded-md overflow-hidden border relative z-0">
                <div ref={mapRef} style={{ height: '100%', width: '100%' }} />

                {/* Search Bar Overlay */}
                <div className="absolute top-4 left-4 right-4 z-[1000] flex flex-col gap-2">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Search for a location..."
                            className="flex-1 px-4 py-2 border rounded shadow-md outline-none focus:ring-2 focus:ring-primary"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button
                            onClick={handleSearch}
                            className="px-4 py-2 bg-primary text-primary-foreground rounded shadow-md hover:bg-primary/90"
                            disabled={isSearching}
                        >
                            {isSearching ? "..." : "Search"}
                        </button>
                    </div>

                    {searchResults.length > 0 && (
                        <div className="bg-white rounded-md shadow-lg border max-h-[200px] overflow-y-auto">
                            {searchResults.map((result, index) => (
                                <div
                                    key={index}
                                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0 text-sm"
                                    onClick={() => selectResult(result)}
                                >
                                    {result.display_name}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {position && (
                    <div className="absolute bottom-4 left-4 right-4 z-[1000] bg-white p-3 rounded-lg shadow-md border">
                        <p className="text-sm font-medium text-gray-900">
                            {loadingAddress ? "📍 Fetching address..." : `📍 ${address}`}
                        </p>
                    </div>
                )}
            </div>
            <div className="flex justify-end gap-2 px-4 pb-4">
                <button
                    className="px-4 py-2 border rounded hover:bg-gray-100"
                    onClick={onCancel}
                >
                    Cancel
                </button>
                <button
                    className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50"
                    onClick={handleConfirm}
                    disabled={!position || loadingAddress}
                >
                    {loadingAddress ? "Loading..." : "Confirm Location"}
                </button>
            </div>
        </div>
    );
};

export default LocationPicker;
