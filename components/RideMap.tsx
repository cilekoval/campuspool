"use client";

import { useEffect, useState } from "react";

type Props = {
  fromPlace: string;
  toPlace: string;
  fromLat?: number | null;
  fromLng?: number | null;
  toLat?: number | null;
  toLng?: number | null;
};

export default function RideMap({ fromPlace, toPlace, fromLat, fromLng, toLat, toLng }: Props) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
    async function geocode(place: string) {
      const q = encodeURIComponent(place + ", Berkeley, CA");
      const res = await fetch(
        "https://api.mapbox.com/geocoding/v5/mapbox.places/" + q +
          ".json?access_token=" + token + "&limit=1"
      );
      const data = await res.json();
      return data.features?.[0]?.center as [number, number] | undefined;
    }
    async function load() {
      const a: [number, number] | undefined =
        fromLat != null && fromLng != null ? [fromLng, fromLat] : await geocode(fromPlace);
      const b: [number, number] | undefined =
        toLat != null && toLng != null ? [toLng, toLat] : await geocode(toPlace);
      if (!a || !b) return;
      setSrc(
        "https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/" +
          "pin-s-a+1a9850(" + a[0] + "," + a[1] + ")," +
          "pin-s-b+d73027(" + b[0] + "," + b[1] + ")/auto/600x300@2x?access_token=" + token
      );
    }
    load();
  }, [fromPlace, toPlace, fromLat, fromLng, toLat, toLng]);

  if (!src) return null;
  return <img src={src} alt="Ride route map" style={{ width: "100%", borderRadius: 12 }} />;
}
