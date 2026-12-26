"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function RateRidePage() {
  const [ride, setRide] = useState<any>(null);
  const [people, setPeople] = useState<any[]>([]);
  const [stars, setStars] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [currentUserId, setCurrentUserId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const rideId = window.location.pathname.split("/")[2];
      const { data: userData } = await supabase.auth.getUser();
      setCurrentUserId(userData.user?.id ?? "");

      const { data: rideData } = await supabase
        .from("rides")
        .select("*, profiles!host_id(name)")
        .eq("id", rideId)
        .single();
      setRide(rideData);

      const { data: memberData } = await supabase
        .from("ride_members")
        .select("user_id, profiles!user_id(name)")
        .eq("ride_id", rideId);

      const all = [
        { id: rideData.host_id, name: rideData.profiles?.name + " (host)" },
        ...(memberData ?? []).map((m: any) => ({ id: m.user_id, name: m.profiles?.name })),
      ].filter((p) => p.id !== userData.user?.id);
      setPeople(all);
    }
    load();
  }, []);

  async function handleSubmit() {
    const rows = people
      .filter((p) => stars[p.id])
      .map((p) => ({
        ride_id: ride.id,
        rater_id: currentUserId,
        ratee_id: p.id,
        stars: stars[p.id],
        comment: comments[p.id] || null,
      }));
    if (rows.length === 0) { setMessage("Pick stars for at least one person."); return; }
    const { error } = await supabase.from("ratings")
      .upsert(rows, { onConflict: "ride_id,rater_id,ratee_id" });
    setMessage(error ? error.message : "Thanks! Ratings saved.");
  }

  if (!ride) return <main className="page">Loading...</main>;
  const rideDone = new Date(ride.depart_at) < new Date();

  return (
    <main className="page">
      <h1>Rate this ride</h1>
      <p className="muted">{ride.from_place} to {ride.to_place} · {new Date(ride.depart_at).toLocaleString()}</p>

      {!rideDone && (
        <div className="empty">
          <p>You can rate after the ride happens.</p>
          <a href={"/rides/" + ride.id} className="btn">Back to ride</a>
        </div>
      )}

      {rideDone && people.map((p) => (
        <div key={p.id} className="card">
          <strong>{p.name}</strong>
          <div style={{ fontSize: 32, marginTop: 6 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setStars({ ...stars, [p.id]: n })}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 32, padding: 2,
                  color: (stars[p.id] ?? 0) >= n ? "#FDB515" : "#cbd5e1" }}>
                ★
              </button>
            ))}
          </div>
          <label className="field">Comment (optional)
            <input placeholder="e.g. On time, friendly, great music"
              value={comments[p.id] ?? ""}
              onChange={(e) => setComments({ ...comments, [p.id]: e.target.value })} />
          </label>
        </div>
      ))}

      {rideDone && (
        <p style={{ marginTop: 20 }}>
          <button className="btn btn-gold btn-block" onClick={handleSubmit}>Save ratings</button>
        </p>
      )}
      {message && <p className="toast">{message}</p>}
    </main>
  );
}
