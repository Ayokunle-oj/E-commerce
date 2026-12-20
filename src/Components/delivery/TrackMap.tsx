import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng, Place } from "../../types/delivery";
import "./trackMap.css";

const pair = (p: LatLng): [number, number] => [p.lat, p.lng];

const pin = (kind: "rider" | "store" | "home") =>
  L.divIcon({
    className: "",
    html: `<span class="track-map__pin track-map__pin--${kind}"></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
const ICONS = { rider: pin("rider"), store: pin("store"), home: pin("home") };

/** Keeps the rider in view without re-centring on every tick. */
function FollowRider({ position }: { position: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (position && !map.getBounds().contains(pair(position))) {
      map.panTo(pair(position));
    }
  }, [map, position]);
  return null;
}

interface TrackMapProps {
  route: LatLng[];
  pickup: Place;
  dropoff: Place;
  position: LatLng | null;
}

function TrackMap({ route, pickup, dropoff, position }: TrackMapProps) {
  return (
    <div
      className="track-map"
      role="region"
      aria-label="Map of the package's location"
    >
      <MapContainer
        bounds={L.latLngBounds(route.map(pair))}
        boundsOptions={{ padding: [32, 32] }}
        scrollWheelZoom={false}
        className="track-map__canvas"
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
          maxZoom={19}
        />
        <Polyline
          positions={route.map(pair)}
          pathOptions={{ className: "track-map__route", weight: 4 }}
        />
        <Marker position={pair(pickup)} icon={ICONS.store} keyboard={false} />
        <Marker position={pair(dropoff)} icon={ICONS.home} keyboard={false} />
        {position && (
          <Marker
            position={pair(position)}
            icon={ICONS.rider}
            keyboard={false}
            zIndexOffset={1000}
          />
        )}
        <FollowRider position={position} />
      </MapContainer>
    </div>
  );
}

export default TrackMap;
