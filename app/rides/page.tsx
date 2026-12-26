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
        .select("*, profiles!host_id(name, avatar_url), ride_members(user_id)")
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
    <main className="page">
      <h1>Rides</h1>
      <p className="muted">Upcoming rides from verified Berkeley students.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input placeholder="Where to? Try SFO" value={to}
          onChange={(e) => setTo(e.target.value)} style={{ flex: 2, minWidth: 180 }} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ flex: 1 }} />
        <select value={lookingFilter} onChange={(e) => setLookingFilter(e.target.value)} style={{ flex: 1 }}>
          <option value="all">All rides</option>
          <option value="offer">Drivers with a car</option>
          <option value="driver">Looking for a driver</option>
          <option value="uber">Looking for Uber group</option>
        </select>
      </div>

      {visible.length === 0 && (
        <div className="empty">
          <p>No upcoming rides{to ? " to " + to : ""}{date ? " on that date" : ""} yet.</p>
          <a href={postHref} className="btn">Post this trip</a>
        </div>
      )}

      {visible.map((ride) => {
        const joined = ride.ride_members?.length ?? 0;
        const people = joined + 1;
        const spotsLeft = (ride.seats_total ?? 4) - joined;
        const firstName = (ride.profiles?.name ?? "Berkeley student").split(" ")[0];
        return (
          <div key={ride.id} className="card">
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              {ride.profiles?.avatar_url ? (
                <img src={ride.profiles.avatar_url} alt="" className="avatar" />
              ) : (
                <div className="avatar" style={{ display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#003262" }}>
                  {firstName[0]}
                </div>
              )}
              <div>
                <a href={"/rides/" + ride.id} style={{ fontSize: 18, fontWeight: 700 }}>
                  {ride.from_place} to {ride.to_place}
                </a>
                <div className="muted">
                  {firstName} <span className="badge">✓ Berkeley</span>{" "}
                  <span className="badge badge-navy">
                    {ride.type === "offer" ? "Driver offer"
                      : ride.looking_for === "driver" ? "Looking for a car"
                      : ride.looking_for === "uber" ? "Uber group"
                      : "Uber-share"}
                  </span>
                </div>
              </div>
            </div>
            <p style={{ margin: "12px 0 4px" }}>
              {new Date(ride.depart_at).toLocaleString()}
              {ride.depart_latest_at ? " · flexible until " + new Date(ride.depart_latest_at).toLocaleTimeString() : ""}
            </p>
            {ride.meeting_point && <p className="muted" style={{ margin: "4px 0" }}>Pickup: {ride.meeting_point}</p>}
            {ride.luggage_space && <p className="muted" style={{ margin: "4px 0" }}>Luggage: {ride.luggage_space}</p>}
            <p style={{ margin: "8px 0 0", fontWeight: 700 }}>
              {ride.type === "offer"
                ? "$" + ride.price_per_seat + " per seat"
                : "$" + (ride.estimated_total / people).toFixed(2) + " each if you join now"}
              <span className="muted" style={{ fontWeight: 500 }}>
                {" · "}{spotsLeft <= 0 ? "Full" : spotsLeft + " spots left"}
              </span>
            </p>
          </div>
        );
      })}

      <p style={{ marginTop: 24 }}>
        <a href="/rides/new" className="btn btn-block">+ Post a ride</a>
      </p>
    </main>
  );
}
