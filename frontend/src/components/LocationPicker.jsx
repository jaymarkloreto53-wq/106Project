import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const PH_CENTER = [12.5, 122.5];
const PH_ZOOM = 6;

const pin = L.divIcon({
  className: "wl-pin-wrap",
  html: '<span class="wl-pin active"></span>',
  iconSize: [28, 36],
  iconAnchor: [14, 34],
});

const round = (n) => Math.round(n * 1e6) / 1e6;

// Click the map (or drag the pin) to choose a location. `lat` / `lng` may be "" or numbers.
export default function LocationPicker({ lat, lng, onChange }) {
  const el = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  });

  // Create the map once.
  useEffect(() => {
    const m = L.map(el.current, { scrollWheelZoom: true }).setView(PH_CENTER, PH_ZOOM);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m);
    m.on("click", (e) => cb.current(round(e.latlng.lat), round(e.latlng.lng)));
    map.current = m;
    const t = setTimeout(() => m.invalidateSize(), 150);
    return () => {
      clearTimeout(t);
      m.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  // Keep the pin in sync with the lat/lng fields (typed or clicked).
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const la = lat === "" || lat == null ? NaN : Number(lat);
    const ln = lng === "" || lng == null ? NaN : Number(lng);
    if (Number.isNaN(la) || Number.isNaN(ln) || Math.abs(la) > 90 || Math.abs(ln) > 180) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    if (!marker.current) {
      marker.current = L.marker([la, ln], { icon: pin, draggable: true }).addTo(m);
      marker.current.on("dragend", () => {
        const p = marker.current.getLatLng();
        cb.current(round(p.lat), round(p.lng));
      });
      m.setView([la, ln], Math.max(m.getZoom(), 8));
    } else {
      marker.current.setLatLng([la, ln]);
    }
  }, [lat, lng]);

  return (
    <div>
      <div ref={el} className="picker-map" role="region" aria-label="Click the map to choose the destination's location" />
      <p className="hint">Click the map to drop the pin. Drag the pin to fine-tune it.</p>
    </div>
  );
}
