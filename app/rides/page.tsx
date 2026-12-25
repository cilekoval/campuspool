"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function RidesPage() {
  const [rides, setRides] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("rides")
        .select("*, profiles!host_id(name), ride_members(user_id)")
        .eq("status", "open")
        .gte("depart_at", new Date().toISOString())
        .order("depart_at", { ascending: true });
      setRides(data ?? []);
    }
    load();
  }, []);

  const visible = rides.filter((ride) => {
    const text = (ride.from_place + " " + ride.to_place + " " + (ride.meeting_point ?? "")).toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesType = type === "all" || ride.type === type;
    return matchesSearch && matchesType;
  });

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 800, margin: "0 auto" }}>
      <h1>Open rides</h1>
      <p><a href="/rides/new">+ Post a ride</a></p>
      <input placeholder="Search SFO, OAK, BART..." value={search}
        onChange={(e) => setSearch(e.target.value)} />
      <select value={type} onChange={(e) => setType(e.target.value)} style={{ marginLeft: 8 }}>
        <option value="all">All rides</option>
        <option value="request">Uber-share requests</option>
        <option value="offer">Driver offers</option>
      </select>
      {visible.length === 0 && <p>No rides match. Post the first one.</p>}
      {visible.map((ride) => {
        const joined = ride.ride_members?.length ?? 0;
        const people = joined + 1;
        const seatsLeft = Math.max(ride.seats_total - people, 0);
        return (
          <div key={ride.id} style={{ border: "1px solid #ccc", borderRadius: 12, padding: 16, marginTop: 16 }}>
            <a href={"/rides/" + ride.id}>
              <strong>{ride.from_place} to {ride.to_place}</strong>
            </a>
            <p>{ride.type === "offer" ? "Driver offer" : "Uber-share request"} - {new Date(ride.depart_at).toLocaleString()}</p>
            <p>Host: {ride.profiles?.name ?? "Berkeley student"} - {joined} joined - {seatsLeft} spots left</p>
            <p>{ride.type === "offer"
              ? "$" + ride.price_per_seat + " per seat"
              : "$" + (ride.estimated_total / people).toFixed(2) + " each if you join now"}</p>
          </div>
        );
      })}
    </main>
  );
}
