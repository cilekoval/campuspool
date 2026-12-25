"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function RidesPage() {
  const [rides, setRides] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("rides")
        .select("*, profiles!host_id(name)")
        .eq("status", "open")
        .order("depart_at", { ascending: true });
      setRides(data ?? []);
    }
    load();
  }, []);

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>Open rides</h1>
      <a href="/rides/new">+ Post a ride</a>
      {rides.length === 0 && <p>No rides yet. Post the first one.</p>}
      {rides.map((ride) => (
        <div key={ride.id} style={{ border: "1px solid #ccc", padding: 16, marginTop: 16 }}>
          <a href={"/rides/" + ride.id}>
            <strong>{ride.from_place} to {ride.to_place}</strong>
          </a>
          <p>{ride.type === "offer" ? "Driver offer" : "Uber-share request"} - {new Date(ride.depart_at).toLocaleString()}</p>
          <p>Host: {ride.profiles?.name ?? "Berkeley student"} - Seats: {ride.seats_total}</p>
          <p>{ride.type === "offer"
            ? "$" + ride.price_per_seat + " per seat"
            : "Est. total $" + ride.estimated_total}</p>
        </div>
      ))}
    </main>
  );
}

