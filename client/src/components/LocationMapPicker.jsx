import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import siteConfig from '../config/siteConfig';

const DEFAULT_CENTER = siteConfig.contact.mapCenter || {
  lat: 16.5761797,
  lng: 82.0094637,
  zoom: 17,
};

const STUDIO_MAPS_URL =
  siteConfig.contact.googleMapsUrl ||
  `https://www.google.com/maps/search/?api=1&query=${DEFAULT_CENTER.lat},${DEFAULT_CENTER.lng}`;

const PIN_ICON = L.divIcon({
  className: 'custom-map-pin',
  html: `
    <svg width="32" height="42" viewBox="0 0 32 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 11.045 14.33 24.716 14.94 25.29a1.55 1.55 0 0 0 2.12 0C17.67 40.716 32 27.045 32 16 32 7.163 24.837 0 16 0Z" fill="#9D7648"/>
      <circle cx="16" cy="15.5" r="6" fill="#FFFFFF"/>
    </svg>
  `,
  iconSize: [32, 42],
  iconAnchor: [16, 42],
});

async function reverseGeocode(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}`
    );
    if (!response.ok) return null;
    const data = await response.json();
    return data?.display_name || null;
  } catch {
    return null;
  }
}

async function forwardGeocode(query) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        query
      )}`
    );
    if (!response.ok) return null;
    const results = await response.json();
    if (!Array.isArray(results) || results.length === 0) return null;
    return {
      lat: Number(results[0].lat),
      lng: Number(results[0].lon),
      displayName: results[0].display_name,
    };
  } catch {
    return null;
  }
}

export default function LocationMapPicker({ address, onAddressSelect }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onAddressSelectRef = useRef(onAddressSelect);

  const [coords, setCoords] = useState({
    lat: DEFAULT_CENTER.lat,
    lng: DEFAULT_CENTER.lng,
  });
  const [hasCustomPoint, setHasCustomPoint] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    `${siteConfig.brandName} · Click the map or pin to open Google Maps in a new tab.`
  );
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const activeMapsUrl = hasCustomPoint
    ? `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`
    : STUDIO_MAPS_URL;

  const activeMapsUrlRef = useRef(activeMapsUrl);
  useEffect(() => {
    activeMapsUrlRef.current = activeMapsUrl;
  }, [activeMapsUrl]);

  useEffect(() => {
    onAddressSelectRef.current = onAddressSelect;
  }, [onAddressSelect]);

  const openGoogleMapsPage = () => {
    window.open(activeMapsUrlRef.current, '_blank', 'noopener,noreferrer');
  };

  const updatePoint = async (lat, lng, knownAddress = null) => {
    const roundedLat = Number(lat.toFixed(7));
    const roundedLng = Number(lng.toFixed(7));
    setCoords({ lat: roundedLat, lng: roundedLng });
    setHasCustomPoint(true);

    if (markerRef.current) {
      markerRef.current.setLatLng([roundedLat, roundedLng]);
      markerRef.current.setTooltipContent('Selected Location ↗');
    }
    if (mapRef.current) {
      mapRef.current.setView([roundedLat, roundedLng], Math.max(mapRef.current.getZoom(), 16), {
        animate: true,
      });
    }

    if (knownAddress) {
      setStatusMessage('Location pinned. Click the map to open in Google Maps.');
      onAddressSelectRef.current(knownAddress);
      return;
    }

    setStatusMessage('Fetching address for selected point...');
    const resolved = await reverseGeocode(roundedLat, roundedLng);
    if (resolved) {
      setStatusMessage('Location pinned. Click the map to open in Google Maps.');
      onAddressSelectRef.current(resolved);
    } else {
      const fallback = `Pinned Location (${roundedLat}, ${roundedLng})`;
      setStatusMessage('Point pinned. Click the map to open in Google Maps.');
      onAddressSelectRef.current(fallback);
    }
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng],
      zoom: DEFAULT_CENTER.zoom,
      scrollWheelZoom: false,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([DEFAULT_CENTER.lat, DEFAULT_CENTER.lng], {
      icon: PIN_ICON,
      draggable: false,
    })
      .addTo(map)
      .bindTooltip(`${siteConfig.brandName} ↗`, {
        permanent: true,
        direction: 'top',
        offset: [0, -40],
        className: 'map-pin-tooltip',
      });

    marker.on('click', () => {
      openGoogleMapsPage();
    });

    map.on('click', () => {
      openGoogleMapsPage();
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setStatusMessage('Location access is not supported by this browser.');
      return;
    }

    setIsLocating(true);
    setStatusMessage('Getting your current location...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await updatePoint(position.coords.latitude, position.coords.longitude);
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setStatusMessage('Could not access GPS. Click the map to view location in Google Maps.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleLocateTypedAddress = async () => {
    const query = address.trim();
    if (!query) {
      setStatusMessage('Enter an address above first, or click the map to open Google Maps.');
      return;
    }

    setIsSearching(true);
    setStatusMessage('Searching address on map...');
    const found = await forwardGeocode(query);
    setIsSearching(false);

    if (!found) {
      setStatusMessage('Address not found on preview. Try Google Maps directly.');
      return;
    }

    await updatePoint(found.lat, found.lng, found.displayName);
  };

  return (
    <div className="map-picker">
      <div className="map-toolbar">
        <button
          type="button"
          className="map-action-btn"
          onClick={handleUseMyLocation}
          disabled={isLocating}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          <span>{isLocating ? 'Locating...' : 'Use My Location'}</span>
        </button>

        <button
          type="button"
          className="map-action-btn"
          onClick={handleLocateTypedAddress}
          disabled={isSearching}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <span>{isSearching ? 'Searching...' : 'Find on Map'}</span>
        </button>

        <a
          href={activeMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="map-action-btn map-open-gmaps-btn"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <path d="M15 3h6v6" />
            <path d="M10 14L21 3" />
          </svg>
          <span>Open Google Maps</span>
        </a>
      </div>

      <div className="map-canvas-wrap">
        <div
          ref={containerRef}
          className="map-canvas is-clickable"
          aria-label="Studio map location — click to open Google Maps in a new tab"
        />
      </div>

      <div className="map-footer">
        <span className="map-status">{statusMessage}</span>
        <a
          href={activeMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="map-external-link"
        >
          Open Google Maps ({coords.lat}, {coords.lng}) &#8599;
        </a>
      </div>
    </div>
  );
}
