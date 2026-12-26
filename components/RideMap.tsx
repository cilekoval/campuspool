"use client";

import { useEffect, useState } from "react";

export default function RideMap({ fromPlace, toPlace }: { fromPlace: string; toPlace: string }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    async function load() {
      const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
      if (!token || !fromPlace || !toPlace) return;
      async function geocode(place: string) {
        const query = encodeURIComponent(place + ", Berkeley, CA");
        const res = await fetch(
          "https://api.mapbox.com/geocoding/v5/mapbox.places/" + query +
          ".json?access_token=" + token + "&limit=1"
        );
        const data = await res.json();
        return data.features?.[0]?.center as [number, number] | undefined;
      }
      const from = await geocode(fromPlace);
      const to = await geocode(toPlace);
      if (!from || !to) return;
      const pins =
        "pin-s-a+2ecc71(" + from[0] + "," + from[1] + ")," +
        "pin-s-b+e74c3c(" + to[0] + "," + to[1] + ")";
      setSrc(
        "https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/" +
        pins + "/auto/800x400@2x?access_token=" + token
      );
    }
    load();
  }, [fromPlace, toPlace]);

  if (!src) return null;
  return (
    <img src={src} alt={"Map from " + fromPlace + " to " + toPlace}
      style={{ width: "100%", maxWidth: 800, borderRadius: 12, marginTop: 16 }} />
  );
}
