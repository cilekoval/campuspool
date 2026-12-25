"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function RateRidePage() {
  const [people, setPeople] = useState<any[]>([]);
  const [stars, setStars] = useState<any>({});
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");
  const parts = typeof window !== "undefined" ? window.location.pathname.split("/") : [];
  const rideId = parts[2] ?? "";

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) { window.location.href = "/login"; return; }
      setUserId(userData.user.id);

      const { data: ride } = await supabase.from("rides")
        .select("host_id, profiles!host_id(name)").eq("id", rideId).single();
      const { data: members } = await supabase.from("ride_members")
        .select("user_id, profiles!user_id(name)").eq("ride_id", rideId);

      const all: any[] = [];
      if (ride) all.push({ id: ride.host_id, name: (ride as any).profiles?.name });
      (members ?? []).forEach((m: any) => all.push({ id: m.user_id, name: m.profiles?.name }));
      setPeople(all.filter((p) => p.id !== userData.user.id));
    }
    load();
  }, []);

  async function handleSubmit() {
    for (const person of people) {
      const value = Number(stars[person.id] ?? 5);
      const { error } = await supabase.from("ratings").upsert({
        ride_id: rideId, rater_id: userId, ratee_id: person.id, stars: value,
      }, { onConflict: "ride_id,rater_id,ratee_id" });
      if (error) { setMessage(error.message); return; }
    }
    setMessage("Thanks, ratings saved.");
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>Rate this ride</h1>
      {people.length === 0 && <p>Nobody else was on this ride yet.</p>}
      {people.map((person) => (
        <p key={person.id}>
          {person.name ?? "Berkeley student"}{" "}
          <select value={stars[person.id] ?? "5"}
            onChange={(e) => setStars({ ...stars, [person.id]: e.target.value })}>
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </select>
        </p>
      ))}
      {people.length > 0 && <button onClick={handleSubmit}>Save ratings</button>}
      <p>{message}</p>
      <p><a href={"/rides/" + rideId}>Back to ride</a></p>
    </main>
  );
}
