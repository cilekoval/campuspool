"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

type Props = {
  label: string;
  pinColor: string;
  onPick: (name: string, lat: number, lng: number) => void;
};

export default function PlacePicker({ label, pinColor, onPick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [-122.2585, 37.8715],
      zoom: 12,
    });
    let marker: mapboxgl.Marker | null = null;

    map.on("click", async (e) => {
      const { lng, lat } = e.lngLat;
      if (marker) marker.remove();
      marker = new mapboxgl.Marker({ color: pinColor })
        .setLngLat([lng, lat])
        .addTo(map);
      const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
      const res = await fetch(
        "https://api.mapbox.com/geocoding/v5/mapbox.places/" +
          lng + "," + lat + ".json?access_token=" + token
      );
      const data = await res.json();
      const name = data.features?.[0]?.place_name ?? lat.toFixed(5) + ", " + lng.toFixed(5);
      onPick(name, lat, lng);
    });

    return () => map.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <p><strong>{label}</strong> - click the map to drop a pin, or type below</p>
      <div ref={containerRef} style={{ height: 260, borderRadius: 12, overflow: "hidden" }} />
    </div>
  );
}
