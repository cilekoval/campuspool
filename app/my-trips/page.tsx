"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function MyTripsPage() {
  const [hosted, setHosted] = useState<any[]>([]);
  const [joined, setJoined] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) { window.location.href = "/login"; return; }
      const { data: mine } = await supabase.from("rides")
        .select("*").eq("host_id", userData.user.id)
        .order("depart_at", { ascending: true });
      setHosted(mine ?? []);
      const { data: memberRows } = await supabase.from("ride_members")
        .select("rides(*)").eq("user_id", userData.user.id);
      setJoined((memberRows ?? []).map((r: any) => r.rides).filter(Boolean));
    }
    load();
  }, []);

  function rideCard(ride: any) {
    return (
      <div key={ride.id} style={{ border: "1px solid #ccc", padding: 16, marginTop: 16 }}>
        <a href={"/rides/" + ride.id}><strong>{ride.from_place} to {ride.to_place}</strong></a>
        <p>{new Date(ride.depart_at).toLocaleString()} - {ride.status}</p>
      </div>
    );
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>My trips</h1>
      <h2>Rides I posted</h2>
      {hosted.length === 0 && <p>None yet.</p>}
      {hosted.map(rideCard)}
      <h2>Rides I joined</h2>
      {joined.length === 0 && <p>None yet.</p>}
      {joined.map(rideCard)}
      <p><a href="/rides">All rides</a></p>
    </main>
  );
}