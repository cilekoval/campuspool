"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function RidesPage() {
  const [rides, setRides] = useState<any[]>([]);
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [lookingFilter, setLookingFilter] = useState("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTo(params.get("to") ?? "");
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
    if (!ride.to_place.toLowerCase().includes(to.trim().toLowerCase())) return false;
    if (date && new Date(ride.depart_at).toLocaleDateString("en-CA") !== date) return false;
    if (lookingFilter === "all") return true;
    if (lookingFilter === "offer") return ride.type === "offer";
    return ride.type === "request" &&
      (ride.looking_for === lookingFilter || ride.looking_for === "either");
  });

  const postHref = "/rides/new?type=request&to=" + encodeURIComponent(to) +
    (date ? "&date=" + date : "");

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 800, margin: "0 auto" }}>
      <h1>Rides</h1>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input placeholder="Where to? Try SFO" value={to}
          onChange={(e) => setTo(e.target.value)} style={{ flex: 1, minWidth: 180 }} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <select value={lookingFilter} onChange={(e) => setLookingFilter(e.target.value)}>
          <option value="all">All rides</option>
          <option value="offer">Drivers with a car</option>
          <option value="driver">Looking for a driver</option>
          <option value="uber">Looking for Uber group</option>
        </select>
      </div>

      {visible.length === 0 && (
        <div style={{ border: "1px dashed #999", borderRadius: 12, padding: 24, textAlign: "center", marginTop: 24 }}>
          <p>No upcoming rides{to ? " to " + to : ""}{date ? " on that date" : ""} yet.</p>
          <a href={postHref} style={{ display: "inline-block", background: "#003262", color: "white", borderRadius: 8, padding: "10px 18px", textDecoration: "none" }}>
            Post this trip
          </a>
        </div>
      )}

      {visible.map((ride) => {
        const joined = ride.ride_members?.length ?? 0;
        const people = joined + 1;
        const spotsLeft = (ride.seats_total ?? 4) - joined;
        const firstName = (ride.profiles?.name ?? "Berkeley student").split(" ")[0];
        return (
          <div key={ride.id} style={{ border: "1px solid #ccc", borderRadius: 12, padding: 16, marginTop: 16 }}>
            <p style={{ margin: 0 }}>
              <a href={"/rides/" + ride.id}><strong>{ride.from_place} to {ride.to_place}</strong></a>
            </p>
            <p style={{ margin: "6px 0" }}>
              {ride.type === "offer" ? "Driver offer"
                : ride.looking_for === "driver" ? "Looking for someone with a car"
                : ride.looking_for === "uber" ? "Looking for Uber group"
                : "Uber-share request"}
              {" - "}{firstName} verified Berkeley
            </p>
            <p style={{ margin: "6px 0" }}>
              {new Date(ride.depart_at).toLocaleString()}
              {ride.depart_latest_at ? " - flexible until " + new Date(ride.depart_latest_at).toLocaleTimeString() : ""}
            </p>
            {ride.meeting_point && <p style={{ margin: "6px 0" }}>Pickup: {ride.meeting_point}</p>}
            {ride.luggage_space && <p style={{ margin: "6px 0" }}>Luggage: {ride.luggage_space}</p>}
            <p style={{ margin: 0 }}>
              {ride.type === "offer"
                ? "$" + ride.price_per_seat + " per seat"
                : "$" + (ride.estimated_total / people).toFixed(2) + " each if you join now"}
              {" - "}{spotsLeft <= 0 ? "Full" : spotsLeft + " spots left"}
            </p>
          </div>
        );
      })}

      <p style={{ marginTop: 24 }}><a href="/rides/new">+ Post a ride</a></p>
    </main>
  );
}