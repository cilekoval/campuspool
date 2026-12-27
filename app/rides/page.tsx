"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return <span style={{ color: "#FDB515", letterSpacing: 1 }}>{"★".repeat(full)}{"☆".repeat(5 - full)}</span>;
}

export default function RidesPage() {
  const [rides, setRides] = useState<any[]>([]);
  const [hostStars, setHostStars] = useState<Record<string, { avg: number; count: number }>>({});
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [lookingFilter, setLookingFilter] = useState("all");
  const [myInterests, setMyInterests] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTo(params.get("to") ?? "");
    async function load() {
      const { data } = await supabase
        .from("rides")
        .select("*, profiles!host_id(name, avatar_url, interests), ride_members(user_id)")
        .eq("status", "open")
        .gte("depart_at", new Date().toISOString())
        .order("depart_at", { ascending: true });
      setRides(data ?? []);
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        const { data: mine } = await supabase.from("profiles").select("interests").eq("id", auth.user.id).single();
        setMyInterests((mine?.interests ?? "").split(",").map((s: string) => s.trim().toLowerCase()).filter(Boolean));
      }

      const hostIds = [...new Set((data ?? []).map((r: any) => r.host_id))];
      if (hostIds.length) {
        const { data: ratings } = await supabase
          .from("ratings").select("ratee_id, stars").in("ratee_id", hostIds);
        const map: Record<string, { avg: number; count: number }> = {};
        (ratings ?? []).forEach((r: any) => {
          const cur = map[r.ratee_id] ?? { avg: 0, count: 0 };
          cur.avg = (cur.avg * cur.count + r.stars) / (cur.count + 1);
          cur.count += 1;
          map[r.ratee_id] = cur;
        });
        setHostStars(map);
      }
    }
    load();
  }, []);

  const visible = [...rides].sort((a, b) => {
    const count = (r: any) => (r.profiles?.interests ?? "").split(",").map((s: string) => s.trim().toLowerCase()).filter((t: string) => myInterests.includes(t)).length;
    return count(b) - count(a);
  }).filter((ride) => {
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
        const hs = hostStars[ride.host_id];
        const hostInterests = (ride.profiles?.interests ?? "").split(",").map((s: string) => s.trim()).filter(Boolean);
        const shared = hostInterests.filter((t: string) => myInterests.includes(t.toLowerCase()));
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
                  {hs
                    ? <><Stars value={hs.avg} /> {hs.avg.toFixed(1)} ({hs.count})</>
                    : <span>No ratings yet</span>}{" "}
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
            {shared.length > 0 && <p style={{ margin: "6px 0" }}><span className="badge badge-gold">You both like: {shared.join(", ")}</span></p>}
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
