"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function RidesPage() {
  const [rides, setRides] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [lookingFilter, setLookingFilter] = useState("all");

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
    const text = (ride.from_place + " " + ride.to_place).toLowerCase();
    if (!text.includes(search.toLowerCase())) return false;
    if (lookingFilter === "all") return true;
    if (lookingFilter === "offer") return ride.type === "offer";
    return ride.type === "request" &&
      (ride.looking_for === lookingFilter || ride.looking_for === "either");
  });

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 800, margin: "0 auto" }}>
      <h1>Rides</h1>
      <input placeholder="Search from or to, e.g. SFO"
        value={search} onChange={(e) => setSearch(e.target.value)} />
      {" "}
      <select value={lookingFilter} onChange={(e) => setLookingFilter(e.target.value)}>
        <option value="all">All rides</option>
        <option value="offer">Drivers with a car</option>
        <option value="driver">Looking for a driver</option>
        <option value="uber">Looking for Uber group</option>
      </select>

      {visible.length === 0 && <p>No rides match. Post one!</p>}

      {visible.map((ride) => {
        const joined = ride.ride_members?.length ?? 0;
        const people = joined + 1;
        const spotsLeft = (ride.seats_total ?? 4) - joined;
        return (
          <div key={ride.id} style={{ border: "1px solid #ccc", borderRadius: 12, padding: 16, marginTop: 16 }}>
            <p style={{ margin: 0 }}>
              <a href={"/rides/" + ride.id}>
                <strong>{ride.from_place} to {ride.to_place}</strong>
              </a>
            </p>
            <p style={{ margin: "6px 0" }}>
              {ride.type === "offer"
                ? "Driver offer"
                : ride.looking_for === "driver"
                  ? "Looking for someone with a car"
                  : ride.looking_for === "uber"
                    ? "Looking for Uber group"
                    : "Uber-share request"}
              {" - "}{ride.profiles?.name ?? "Berkeley student"}
            </p>
            <p style={{ margin: "6px 0" }}>
              {new Date(ride.depart_at).toLocaleString()}
              {ride.depart_latest_at
                ? " - flexible until " + new Date(ride.depart_latest_at).toLocaleTimeString()
                : ""}
            </p>
            <p style={{ margin: 0 }}>
              {ride.type === "offer"
                ? "$" + ride.price_per_seat + " per seat"
                : "$" + (ride.estimated_total / people).toFixed(2) + " each if you join now"}
              {" - "}{joined} joined, {spotsLeft} spots left
            </p>
          </div>
        );
      })}

      <p style={{ marginTop: 24 }}><a href="/rides/new">+ Post a ride</a></p>
    </main>
  );
}
