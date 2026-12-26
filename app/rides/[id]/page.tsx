"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import RideMap from "@/components/RideMap";

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return <span style={{ color: "#FDB515", letterSpacing: 2 }}>{"★".repeat(full)}{"☆".repeat(5 - full)}</span>;
}

export default function RideDetailPage() {
  const [ride, setRide] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [myRequest, setMyRequest] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [sharePhone, setSharePhone] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const rideId = window.location.pathname.split("/").pop() ?? "";
    const { data: userData } = await supabase.auth.getUser();
    setCurrentUserId(userData.user?.id ?? "");

    const { data: rideData } = await supabase
      .from("rides")
      .select("*, profiles!host_id(name, phone, avatar_url)")
      .eq("id", rideId)
      .single();
    setRide(rideData);

    const { data: memberData } = await supabase
      .from("ride_members")
      .select("*, profiles!user_id(name, phone, avatar_url)")
      .eq("ride_id", rideId);
    setMembers(memberData ?? []);

    if (userData.user) {
      const { data: reqs } = await supabase
        .from("ride_requests")
        .select("*, profiles!user_id(name, avatar_url)")
        .eq("ride_id", rideId)
        .eq("status", "pending");
      setRequests(reqs ?? []);
      setMyRequest((reqs ?? []).find((r: any) => r.user_id === userData.user.id) ?? null);
    }

    const { data: ratingData } = await supabase
      .from("ratings")
      .select("*, profiles!rater_id(name)")
      .eq("ride_id", rideId);
    setComments((ratingData ?? []).filter((r: any) => r.comment));

    if (rideData) {
      const dayStart = new Date(rideData.depart_at);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      const { data: matchData } = await supabase
        .from("rides")
        .select("*, profiles!host_id(name)")
        .eq("status", "open")
        .neq("id", rideId)
        .neq("type", rideData.type)
        .gte("depart_at", dayStart.toISOString())
        .lt("depart_at", dayEnd.toISOString())
        .order("depart_at", { ascending: true });
      const fromWord = rideData.from_place.split(" ")[0].toLowerCase();
      const toWord = rideData.to_place.split(" ")[0].toLowerCase();
      setMatches((matchData ?? []).filter((m: any) =>
        m.from_place.toLowerCase().includes(fromWord) ||
        m.to_place.toLowerCase().includes(toWord)
      ));
    }
  }

  useEffect(() => { load(); }, []);

  async function handleRequest() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) { window.location.href = "/login"; return; }
    const { error } = await supabase.from("ride_requests").insert({
      ride_id: ride.id,
      user_id: data.user.id,
      share_phone: sharePhone,
    });
    if (error) { setMessage(error.message); return; }
    setMessage("Request sent. The host has to approve you.");
    load();
  }

  async function handleCancelRequest() {
    await supabase.from("ride_requests").delete().eq("id", myRequest.id);
    setMessage("Request cancelled.");
    load();
  }

  async function handleApprove(req: any) {
    const { error: memberError } = await supabase.from("ride_members").insert({
      ride_id: ride.id,
      user_id: req.user_id,
      share_phone: req.share_phone,
    });
    if (memberError) { setMessage(memberError.message); return; }
    await supabase.from("ride_requests").update({ status: "approved" }).eq("id", req.id);
    setMessage("Approved. They are now in the ride.");
    load();
  }

  async function handleDecline(req: any) {
    await supabase.from("ride_requests").update({ status: "declined" }).eq("id", req.id);
    setMessage("Request declined.");
    load();
  }

  async function handleLeave() {
    await supabase.from("ride_members").delete()
      .eq("ride_id", ride.id).eq("user_id", currentUserId);
    load();
  }

  async function handleCancelRide() {
    await supabase.from("rides").update({ status: "cancelled" }).eq("id", ride.id);
    load();
  }

  if (!ride) return <main className="page">Loading...</main>;

  const isHost = currentUserId === ride.host_id;
  const isMember = members.some((m) => m.user_id === currentUserId);
  const spotsLeft = (ride.seats_total ?? 4) - members.length;
  const people = members.length + 1;
  const depart = new Date(ride.depart_at);
  const rideDone = depart < new Date();
  const refundDeadline = new Date(depart.getTime() - (ride.cancel_hours ?? 24) * 3600000);
  const inRefundWindow = new Date() < refundDeadline;

  return (
    <main className="page">
      <h1>{ride.from_place} to {ride.to_place}</h1>
      <p>
        <span className="badge badge-navy">
          {ride.type === "offer" ? "Driver offer"
            : ride.looking_for === "driver" ? "Looking for someone with a car"
            : ride.looking_for === "uber" ? "Looking for Uber group"
            : "Uber-share request"}
        </span>{" "}
        {ride.status === "cancelled" && <span className="badge" style={{ background: "#fdeceb", color: "#d73027" }}>Cancelled</span>}
        {rideDone && ride.status !== "cancelled" && <span className="badge badge-gold">Completed</span>}
      </p>

      <div className="card">
        <p style={{ marginTop: 0 }}>
          <strong>When:</strong> {depart.toLocaleString()}
          {ride.depart_latest_at ? " · flexible until " + new Date(ride.depart_latest_at).toLocaleTimeString() : ""}
        </p>
        <p>
          <strong>Host:</strong>{" "}
          <a href={"/users/" + ride.host_id}>{ride.profiles?.name}</a>{" "}
          <span className="badge">✓ Berkeley</span>
          {ride.share_phone && ride.profiles?.phone ? " · " + ride.profiles.phone : ""}
        </p>
        {ride.meeting_point && <p><strong>Pickup:</strong> {ride.meeting_point}</p>}
        {ride.luggage_space && <p><strong>Luggage:</strong> {ride.luggage_space}</p>}
        {ride.notes && <p><strong>Notes:</strong> {ride.notes}</p>}
        <p>
          <strong>Cancellation:</strong> cancel at least {ride.cancel_hours ?? 24} hours before
          departure for {ride.refund_percent ?? 100}% refund.{" "}
          {inRefundWindow
            ? "You are still inside the refund window (until " + refundDeadline.toLocaleString() + ")."
            : "The refund window has closed."}
        </p>
        <p style={{ fontWeight: 700, marginBottom: 0 }}>
          {ride.type === "offer"
            ? "$" + ride.price_per_seat + " per seat"
            : "$" + (ride.estimated_total / people).toFixed(2) + " each with " + people + " people"}
          <span className="muted" style={{ fontWeight: 500 }}> · {spotsLeft <= 0 ? "Full" : spotsLeft + " spots left"}</span>
        </p>
      </div>

      <div style={{ marginTop: 14 }}>
        <RideMap fromPlace={ride.from_place} toPlace={ride.to_place}
          fromLat={ride.from_lat} fromLng={ride.from_lng}
          toLat={ride.to_lat} toLng={ride.to_lng} />
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Joined ({members.length})</h2>
        {members.length === 0 && <p className="muted">Nobody yet. Be the first to request.</p>}
        {members.map((m) => (
          <p key={m.user_id}>
            <a href={"/users/" + m.user_id}>{m.profiles?.name}</a>
            {m.share_phone && m.profiles?.phone ? " · " + m.profiles.phone : ""}
          </p>
        ))}

        {isHost && requests.length > 0 && (
          <>
            <h2>Requests waiting for you ({requests.length})</h2>
            {requests.map((req) => (
              <div key={req.id} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
                <a href={"/users/" + req.user_id} style={{ fontWeight: 700 }}>{req.profiles?.name}</a>
                <span className="muted">wants to join</span>
                <button className="btn" style={{ padding: "8px 16px" }} onClick={() => handleApprove(req)}>Approve</button>
                <button className="btn btn-ghost" style={{ padding: "8px 16px" }} onClick={() => handleDecline(req)}>Decline</button>
              </div>
            ))}
          </>
        )}

        {!isHost && !isMember && ride.status === "open" && !rideDone && (
          myRequest ? (
            <p>
              <span className="badge badge-gold">Request pending — waiting for host approval</span>{" "}
              <button className="btn btn-ghost" style={{ padding: "8px 16px" }} onClick={handleCancelRequest}>
                Cancel request
              </button>
            </p>
          ) : spotsLeft > 0 ? (
            <>
              <label>
                <input type="checkbox" checked={sharePhone} onChange={(e) => setSharePhone(e.target.checked)} />
                Share my phone number if approved
              </label>
              <p>
                <button className="btn btn-gold btn-block" onClick={handleRequest}>
                  Request to join
                </button>
              </p>
              <p className="muted">You are not added automatically — the host approves first.</p>
            </>
          ) : (
            <p className="muted">This ride is full.</p>
          )
        )}

        {isMember && !rideDone && (
          <button className="btn btn-ghost" onClick={handleLeave}>Leave ride</button>
        )}
        {isHost && ride.status === "open" && !rideDone && (
          <button className="btn btn-ghost" onClick={handleCancelRide}>Cancel this ride</button>
        )}
        {message && <p className="toast">{message}</p>}
      </div>

      <p style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {(isHost || isMember) && (
          <a href={"/rides/" + ride.id + "/chat"} className="btn">Open ride chat</a>
        )}
        {rideDone && (isHost || isMember) && (
          <a href={"/rides/" + ride.id + "/rate"} className="btn btn-gold">Rate this ride</a>
        )}
      </p>

      {comments.length > 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Reviews of this ride</h2>
          {comments.map((c) => (
            <p key={c.id}>
              <Stars value={c.stars} /> <strong>{c.profiles?.name}</strong>
              <br />{c.comment}
            </p>
          ))}
        </div>
      )}

      {matches.length > 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>
            {ride.type === "request" ? "Drivers going this way" : "People looking for a driver this way"}
          </h2>
          {matches.map((m) => (
            <p key={m.id}>
              <a href={"/rides/" + m.id}>{m.from_place} to {m.to_place}</a>
              {" · "}{new Date(m.depart_at).toLocaleTimeString()}
              {" · "}{m.profiles?.name}
            </p>
          ))}
        </div>
      )}
    </main>
  );
}
