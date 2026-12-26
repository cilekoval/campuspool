"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import RideMap from "@/components/RideMap";

export default function RideDetailPage() {
  const [ride, setRide] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");
  const [sharePhone, setSharePhone] = useState(false);

  const rideId = typeof window !== "undefined"
    ? window.location.pathname.split("/").pop() : "";

  async function load() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) { window.location.href = "/login"; return; }
    setUserId(userData.user.id);

    const { data: rideData } = await supabase
      .from("rides").select("*, profiles!host_id(name, phone)")
      .eq("id", rideId).single();
    setRide(rideData);

    const { data: memberData } = await supabase
      .from("ride_members").select("*, profiles!user_id(name, phone)")
      .eq("ride_id", rideId);
    setMembers(memberData ?? []);

    if (rideData) {
      const wantType = rideData.type === "request" ? "offer" : "request";
      const dayStart = new Date(rideData.depart_at);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const { data: matchData } = await supabase
        .from("rides")
        .select("*, profiles!host_id(name)")
        .eq("status", "open")
        .eq("type", wantType)
        .neq("id", rideData.id)
        .gte("depart_at", dayStart.toISOString())
        .lt("depart_at", dayEnd.toISOString())
        .order("depart_at", { ascending: true });

      const fromWords = rideData.from_place.toLowerCase();
      const toWords = rideData.to_place.toLowerCase();
      const filtered = (matchData ?? []).filter((r) =>
        r.from_place.toLowerCase().includes(fromWords) ||
        r.to_place.toLowerCase().includes(toWords) ||
        fromWords.includes(r.from_place.toLowerCase()) ||
        toWords.includes(r.to_place.toLowerCase())
      );
      setMatches(filtered);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleJoin() {
    const { error } = await supabase.from("ride_members")
      .insert({ ride_id: rideId, user_id: userId, share_phone: sharePhone });
    if (error) setMessage(error.message); else load();
  }

  async function handleLeave() {
    const { error } = await supabase.from("ride_members")
      .delete().eq("ride_id", rideId).eq("user_id", userId);
    if (error) setMessage(error.message); else load();
  }

  async function handleCancel() {
    const { error } = await supabase.from("rides")
      .update({ status: "cancelled" }).eq("id", rideId);
    if (error) setMessage(error.message);
    else window.location.href = "/rides";
  }

  if (!ride) return <main style={{ padding: 40 }}><p>Loading...</p></main>;

  const isHost = ride.host_id === userId;
  const isMember = members.some((m) => m.user_id === userId);
  const people = members.length + 1;
  const split = ride.type === "request" && ride.estimated_total
    ? (ride.estimated_total / people).toFixed(2) : null;

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>{ride.from_place} to {ride.to_place}</h1>
      <p>
        {ride.type === "offer"
          ? "Driver offer"
          : ride.looking_for === "driver"
            ? "Looking for someone with a car going this route"
            : ride.looking_for === "uber"
              ? "Looking for people to share an Uber"
              : "Uber-share request"}
      </p>
      <p>When: {new Date(ride.depart_at).toLocaleString()}</p>
      {ride.depart_latest_at && (
        <p>
          Flexible: can leave any time between{" "}
          {new Date(ride.depart_at).toLocaleString()} and{" "}
          {new Date(ride.depart_latest_at).toLocaleString()}
        </p>
      )}
      {ride.share_phone && ride.profiles?.phone && (
        <p>Host phone: {ride.profiles.phone}</p>
      )}
      <p>Host: <a href={"/users/" + ride.host_id}>{ride.profiles?.name ?? "Berkeley student"}</a></p>
      <p>Meeting point: {ride.meeting_point}</p>
      <p>Notes: {ride.notes}</p>
      <p>
        Cancellation: cancel at least {ride.cancel_hours ?? 24} hours before
        departure for {ride.refund_percent ?? 100}% refund. Later = no refund.
      </p>
      <p>
        {new Date(ride.depart_at).getTime() - Date.now() >
          (ride.cancel_hours ?? 24) * 60 * 60 * 1000
          ? "You are still inside the refund window."
          : "Refund window has closed for this ride."}
      </p>

      <RideMap fromPlace={ride.from_place} toPlace={ride.to_place} fromLat={ride.from_lat} fromLng={ride.from_lng} toLat={ride.to_lat} toLng={ride.to_lng} />

      <p><a href={"/rides/" + ride.id + "/chat"}>Open ride chat</a></p>
      <p><a href={"/rides/" + ride.id + "/rate"}>Rate this ride</a></p>
      {split && <p><strong>${split} each</strong> ({people} people splitting ${ride.estimated_total})</p>}
      {ride.type === "offer" && <p><strong>${ride.price_per_seat} per seat</strong></p>}

      <h2>Joined ({members.length})</h2>
      {members.map((m) => (
        <p key={m.user_id}>
          <a href={"/users/" + m.user_id}>{m.profiles?.name}</a>
          {m.share_phone && m.profiles?.phone ? " - " + m.profiles.phone : ""}
        </p>
      ))}

      {matches.length > 0 && (
        <>
          <h2>{ride.type === "request" ? "Drivers going this way" : "People looking for a driver this way"}</h2>
          {matches.map((r) => (
            <p key={r.id}>
              <a href={"/rides/" + r.id}>{r.from_place} to {r.to_place}</a>
              {" - "}{new Date(r.depart_at).toLocaleString()}
              {r.depart_latest_at ? " to " + new Date(r.depart_latest_at).toLocaleTimeString() : ""}
              {" - "}{r.profiles?.name ?? "Berkeley student"}
              {r.type === "offer" ? " - $" + r.price_per_seat + " per seat" : ""}
            </p>
          ))}
        </>
      )}

      {!isHost && !isMember && (
        <>
          <label>
            <input type="checkbox" checked={sharePhone}
              onChange={(e) => setSharePhone(e.target.checked)} />
            {" "}Share my phone number with this ride group
          </label>
          <br /><br />
          <button onClick={handleJoin}>Join this ride</button>
        </>
      )}
      {!isHost && isMember && <button onClick={handleLeave}>Leave ride</button>}
      {isHost && <p>This is your ride. <button onClick={handleCancel}>Cancel ride</button></p>}
      <p>{message}</p>
      <p><a href="/rides">All rides</a></p>
    </main>
  );
}
