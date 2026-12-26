"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return <span style={{ color: "#FDB515", letterSpacing: 2 }}>{"★".repeat(full)}{"☆".repeat(5 - full)}</span>;
}

export default function MyTripsPage() {
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [past, setPast] = useState<any[]>([]);
  const [myRatings, setMyRatings] = useState<any[]>([]);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) { window.location.href = "/login"; return; }
      const uid = userData.user.id;

      const { data: hosted } = await supabase
        .from("rides").select("*").eq("host_id", uid)
        .order("depart_at", { ascending: true });
      const { data: joinedRows } = await supabase
        .from("ride_members").select("ride_id").eq("user_id", uid);
      const joinedIds = (joinedRows ?? []).map((r: any) => r.ride_id);
      const { data: joined } = joinedIds.length
        ? await supabase.from("rides").select("*").in("id", joinedIds)
        : { data: [] };

      const all = [...(hosted ?? []), ...(joined ?? [])]
        .filter((r, i, arr) => arr.findIndex((x) => x.id === r.id) === i)
        .map((r) => ({ ...r, mine: r.host_id === uid }));
      const now = new Date();
      setUpcoming(all.filter((r) => new Date(r.depart_at) >= now && r.status !== "cancelled"));
      setPast(all.filter((r) => new Date(r.depart_at) < now)
        .sort((a, b) => +new Date(b.depart_at) - +new Date(a.depart_at)));

      const { data: ratings } = await supabase
        .from("ratings")
        .select("*, profiles!rater_id(name)")
        .eq("ratee_id", uid);
      setMyRatings(ratings ?? []);

      const hostedIds = (hosted ?? []).map((r: any) => r.id);
      if (hostedIds.length) {
        const { data: reqs } = await supabase
          .from("ride_requests").select("id")
          .in("ride_id", hostedIds).eq("status", "pending");
        setPendingCount(reqs?.length ?? 0);
      }
    }
    load();
  }, []);

  function rideCard(ride: any, isPast: boolean) {
    const ratingsForRide = myRatings.filter((r) => r.ride_id === ride.id);
    return (
      <div key={ride.id} className="card">
        <a href={"/rides/" + ride.id} style={{ fontSize: 18, fontWeight: 700 }}>
          {ride.from_place} to {ride.to_place}
        </a>{" "}
        <span className="badge badge-navy">{ride.mine ? "You host" : "You joined"}</span>
        {ride.status === "cancelled" && <span className="badge" style={{ background: "#fdeceb", color: "#d73027" }}>Cancelled</span>}
        <p className="muted" style={{ margin: "6px 0" }}>
          {new Date(ride.depart_at).toLocaleString()}
          {ride.depart_latest_at ? " · flexible until " + new Date(ride.depart_latest_at).toLocaleTimeString() : ""}
        </p>
        {isPast && ratingsForRide.map((r) => (
          <p key={r.id} style={{ margin: "6px 0" }}>
            <Stars value={r.stars} /> from {r.profiles?.name}
            {r.comment ? <><br />“{r.comment}”</> : null}
          </p>
        ))}
        {isPast && ride.status !== "cancelled" && (
          <p><a href={"/rides/" + ride.id + "/rate"} className="btn btn-gold" style={{ padding: "8px 16px" }}>
            Rate this ride
          </a></p>
        )}
      </div>
    );
  }

  return (
    <main className="page">
      <h1>My trips</h1>
      {pendingCount > 0 && (
        <p className="toast">
          {pendingCount} join request{pendingCount > 1 ? "s" : ""} waiting for your approval — open the ride to approve.
        </p>
      )}
      <h2>Upcoming</h2>
      {upcoming.length === 0 && (
        <div className="empty">
          <p>No upcoming trips yet.</p>
          <a href="/rides" className="btn">Find a ride</a>
        </div>
      )}
      {upcoming.map((r) => rideCard(r, false))}

      <h2>Past rides</h2>
      {past.length === 0 && <p className="muted">No past rides yet.</p>}
      {past.map((r) => rideCard(r, true))}
    </main>
  );
}