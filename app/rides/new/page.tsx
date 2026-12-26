"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase/client";

const PlacePicker = dynamic(() => import("@/components/PlacePicker"), { ssr: false });

export default function NewRidePage() {
  const [type, setType] = useState("request");
  const [lookingFor, setLookingFor] = useState("driver");
  const [fromPlace, setFromPlace] = useState("");
  const [toPlace, setToPlace] = useState("");
  const [fromLat, setFromLat] = useState<number | null>(null);
  const [fromLng, setFromLng] = useState<number | null>(null);
  const [toLat, setToLat] = useState<number | null>(null);
  const [toLng, setToLng] = useState<number | null>(null);
  const [departAt, setDepartAt] = useState("");
  const [departLatestAt, setDepartLatestAt] = useState("");
  const [flexible, setFlexible] = useState(false);
  const [seats, setSeats] = useState("");
  const [price, setPrice] = useState("");
  const [meetingPoint, setMeetingPoint] = useState("");
  const [luggageSpace, setLuggageSpace] = useState("");
  const [notes, setNotes] = useState("");
  const [cancelHours, setCancelHours] = useState("24");
  const [refundPercent, setRefundPercent] = useState("100");
  const [sharePhone, setSharePhone] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("type") === "offer") setType("offer");
    if (params.get("type") === "request") setType("request");
    if (params.get("to")) setToPlace(params.get("to") ?? "");
    if (params.get("date")) setDepartAt(params.get("date") + "T12:00");
  }, []);

  async function handlePost() {
    if (!fromPlace || !toPlace) { setMessage("Pick or type From and To."); return; }
    if (!departAt) { setMessage("Pick a departure date and time."); return; }
    if (flexible && !departLatestAt) { setMessage("Pick the latest time in your range."); return; }
    if (flexible && new Date(departLatestAt) <= new Date(departAt)) {
      setMessage("Latest time must be after earliest time.");
      return;
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) { window.location.href = "/login"; return; }

    const { data: ride, error } = await supabase.from("rides").insert({
      host_id: data.user.id,
      type,
      looking_for: type === "request" ? lookingFor : null,
      from_place: fromPlace,
      to_place: toPlace,
      from_lat: fromLat,
      from_lng: fromLng,
      to_lat: toLat,
      to_lng: toLng,
      depart_at: new Date(departAt).toISOString(),
      depart_latest_at: flexible ? new Date(departLatestAt).toISOString() : null,
      seats_total: Number(seats) || 4,
      price_per_seat: type === "offer" ? Number(price) : null,
      estimated_total: type === "request" ? Number(price) : null,
      meeting_point: meetingPoint,
      luggage_space: luggageSpace,
      notes,
      cancel_hours: Number(cancelHours),
      refund_percent: Number(refundPercent),
      share_phone: sharePhone,
    }).select().single();

    if (error) { setMessage(error.message); return; }
    window.location.href = "/rides/" + ride.id;
  }

  return (
    <main className="page">
      <h1>{type === "offer" ? "Offer seats in your car" : "Post a ride request"}</h1>

      <div className="card">
        <label className="field" style={{ marginTop: 0 }}>I am
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="request">Looking for a ride</option>
            <option value="offer">Offering seats in my car</option>
          </select>
        </label>
        {type === "request" && (
          <label className="field">I am looking for
            <select value={lookingFor} onChange={(e) => setLookingFor(e.target.value)}>
              <option value="driver">someone with a car going this route</option>
              <option value="uber">people to share an Uber</option>
              <option value="either">either, driver or Uber group</option>
            </select>
          </label>
        )}
      </div>

      <div className="card">
        <PlacePicker
          label="From"
          pinColor="#1a9850"
          onPick={(name, lat, lng) => { setFromPlace(name); setFromLat(lat); setFromLng(lng); }}
        />
        <label className="field">From
          <input placeholder="e.g. Unit 1" value={fromPlace}
            onChange={(e) => { setFromPlace(e.target.value); setFromLat(null); setFromLng(null); }} />
        </label>
        <div style={{ height: 18 }} />
        <PlacePicker
          label="To"
          pinColor="#d73027"
          onPick={(name, lat, lng) => { setToPlace(name); setToLat(lat); setToLng(lng); }}
        />
        <label className="field">To
          <input placeholder="e.g. SFO" value={toPlace}
            onChange={(e) => { setToPlace(e.target.value); setToLat(null); setToLng(null); }} />
        </label>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>When?</h2>
        <label>
          <input type="checkbox" checked={flexible} onChange={(e) => setFlexible(e.target.checked)} />
          I am flexible, use a time range
        </label>
        <label className="field">{flexible ? "Earliest departure" : "Departure"}
          <input type="datetime-local" value={departAt} onChange={(e) => setDepartAt(e.target.value)} />
        </label>
        {flexible && (
          <label className="field">Latest departure
            <input type="datetime-local" value={departLatestAt} onChange={(e) => setDepartLatestAt(e.target.value)} />
          </label>
        )}
        <label className="field">Seats total
          <input placeholder="e.g. 4" value={seats} onChange={(e) => setSeats(e.target.value)} />
        </label>
        <label className="field">{type === "offer" ? "Price per seat ($)" : "Estimated Uber total ($)"}
          <input placeholder="e.g. 70" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="field">Pickup spot / meeting point
          <input placeholder="e.g. Unit 1 front entrance" value={meetingPoint} onChange={(e) => setMeetingPoint(e.target.value)} />
        </label>
        <label className="field">Luggage space
          <input placeholder="e.g. 2 large suitcases" value={luggageSpace} onChange={(e) => setLuggageSpace(e.target.value)} />
        </label>
        <label className="field">Notes
          <input placeholder="Anything riders should know" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Cancellation policy</h2>
        <p>
          Riders who cancel at least{" "}
          <select value={cancelHours} onChange={(e) => setCancelHours(e.target.value)} style={{ width: "auto", display: "inline-block" }}>
            <option value="2">2 hours</option>
            <option value="6">6 hours</option>
            <option value="12">12 hours</option>
            <option value="24">24 hours</option>
            <option value="48">48 hours</option>
          </select>{" "}
          before departure get{" "}
          <select value={refundPercent} onChange={(e) => setRefundPercent(e.target.value)} style={{ width: "auto", display: "inline-block" }}>
            <option value="100">100% refund</option>
            <option value="50">50% refund</option>
            <option value="0">no refund</option>
          </select>.
        </p>
        <label>
          <input type="checkbox" checked={sharePhone} onChange={(e) => setSharePhone(e.target.checked)} />
          Share my phone number with people who join this ride
        </label>
      </div>

      <p style={{ marginTop: 20 }}>
        <button className="btn btn-gold btn-block" onClick={handlePost}>Post ride</button>
      </p>
      {message && <p className="toast error">{message}</p>}
    </main>
  );
}
