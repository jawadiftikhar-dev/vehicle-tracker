import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SITE } from '../../lib/site.js';

const STATUS_COLOR = {
  active: '#4fd18b',
  idle: '#f2b134',
  maintenance: '#b18cf2',
  offline: '#e0574a',
};

const TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

export default function FleetMap({ vehicles, selectedId, onSelect }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(new Map());
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const map = L.map(container, {
      center: [SITE.centre.lat, SITE.centre.lng],
      zoom: 11,
      zoomControl: true,
      attributionControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer(TILE_URL, {
      attribution: ATTRIBUTION,
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);

    mapRef.current = map;
    const markers = markersRef.current;

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      markers.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const markers = markersRef.current;
    const visible = new Set();

    for (const vehicle of vehicles) {
      visible.add(vehicle.id);
      const position = [vehicle.lat, vehicle.lng];
      let marker = markers.get(vehicle.id);

      if (!marker) {
        marker = L.circleMarker(position, {
          radius: 5,
          weight: 1.5,
          color: '#0f1216',
          fillColor: STATUS_COLOR[vehicle.status] ?? '#8b939e',
          fillOpacity: 0.95,
          className: 'vehicle-marker',
        });
        marker.on('click', () => onSelectRef.current?.(vehicle.id));
        marker.addTo(map);
        markers.set(vehicle.id, marker);
      } else {
        marker.setLatLng(position);
        marker.setStyle({ fillColor: STATUS_COLOR[vehicle.status] ?? '#8b939e' });
      }

      if (!marker.getTooltip()) {
        marker.bindTooltip('', { direction: 'top', offset: [0, -6] });
      }
      marker.setTooltipContent(`${vehicle.id} · ${vehicle.status} · ${vehicle.speed.toFixed(0)} km/h`);
    }

    for (const [id, marker] of markers) {
      if (!visible.has(id)) {
        marker.remove();
        markers.delete(id);
      }
    }
  }, [vehicles]);

  useEffect(() => {
    const map = mapRef.current;
    const marker = selectedId ? markersRef.current.get(selectedId) : null;
    if (!map || !marker) return;
    map.panTo(marker.getLatLng(), { animate: true });
    marker.openTooltip();
  }, [selectedId]);

  return (
    <div className="console-map__canvas">
      <div ref={containerRef} role="region" aria-label="Live fleet map. The fleet table below provides the keyboard-accessible vehicle list." />
    </div>
  );
}
