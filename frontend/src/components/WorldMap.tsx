import { useState } from "react";
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { useStamps } from "../context/StampsContext";

type Props = {
  activeCode: string | null;
  onSelect: (code: string) => void;
  show: { visited: boolean; wishlist: boolean; none: boolean };
};

export default function WorldMap({ activeCode, onSelect, show }: Props) {
  const { stamps } = useStamps();
  const [position, setPosition] = useState<{ coordinates: [number, number]; zoom: number }>({
    coordinates: [0, 0],
    zoom: 1,
  });

  return (
    <div className="box mapbox">
      <div className="zoomctl">
        <button onClick={() => setPosition((pos) => ({ ...pos, zoom: Math.min(pos.zoom * 1.5, 8) }))} aria-label="Zoom in">+</button>
        <button onClick={() => setPosition((pos) => ({ ...pos, zoom: Math.max(pos.zoom / 1.5, 1) }))} aria-label="Zoom out">-</button>
        <button onClick={() => setPosition({ coordinates: [0, 0], zoom: 1 })} aria-label="Reset zoom">⟲</button>
      </div>

      <ComposableMap projection="geoEqualEarth" projectionConfig={{ scale: 147 }}>
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates}
          minZoom={1}
          maxZoom={8}
          onMoveEnd={(p) => setPosition((pos) => ({
            coordinates: p.coordinates ?? pos.coordinates,
            zoom: p.zoom ?? pos.zoom,
          }))}
          filterZoomEvent={(e) => e.type !== "wheel"}
        >
          <Geographies geography="/countries.geojson">
            {({ geographies }) =>
              geographies.map((geo) => {
                const code: string | undefined = geo.properties?.["ISO3166-1-Alpha-2"];
                const status = code ? stamps[code] : undefined; // 'visited' | 'wishlist' | undefined
                const active = code !== undefined && code === activeCode;

                // Rəng: yalnız uyğun düymə açıqdırsa
                let fill = 'rgba(128,128,128,.35)';
                if (status === 'visited' && show.visited) fill = '#e11d48';
                else if (status === 'wishlist' && show.wishlist) fill = '#f59e0b';
                else if (status === undefined && show.none) fill = 'rgba(128,128,128,.7)'; // aydın

                // "Not stamped" açıqdırsa, stamp vurulmuşlar solğunlaşır
                const dim = show.none && status !== undefined;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    className="geo"
                    onClick={() => code && onSelect(code)}
                    style={{
                      fill,
                      opacity: dim ? 0.25 : 1,
                      outline: 'none',
                      cursor: 'pointer',
                      stroke: active ? '#ffffff' : 'rgba(255,255,255,.25)',
                      strokeWidth: active ? 1.2 : 0.4,
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}