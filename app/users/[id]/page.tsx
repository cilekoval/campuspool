"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return <span style={{ color: "#FDB515", letterSpacing: 2, fontSize: 20 }}>{"★".repeat(full)}{"☆".repeat(5 - full)}</span>;
}

export default function UserProfilePage() {
  const [userId, setUserId] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [average, setAverage] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);
  const [reviews, setReviews] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [myInterests, setMyInterests] = useState<string[]>([]);

  useEffect(() => {
    const id = window.location.pathname.split("/").pop() ?? "";
    setUserId(id);
    async function load() {
      const { data } = await supabase
        .from("profiles").select("*").eq("id", id).single();
      setProfile(data);
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user && auth.user.id !== id) {
        const { data: mine } = await supabase.from("profiles").select("interests").eq("id", auth.user.id).single();
        setMyInterests((mine?.interests ?? "").split(",").map((s: string) => s.trim().toLowerCase()).filter(Boolean));
      }
      const { data: ratings } = await supabase
        .from("ratings")
        .select("*, profiles!rater_id(name)")
        .eq("ratee_id", id)
        .order("created_at", { ascending: false });
      const list = ratings ?? [];
      setRatingCount(list.length);
      setAverage(list.length ? list.reduce((s: number, r: any) => s + r.stars, 0) / list.length : 0);
      setReviews(list.filter((r: any) => r.comment));
    }
    load();
  }, []);

  async function handleReport() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const reason = prompt("Why are you reporting this person?");
    if (!reason) return;
    const { error } = await supabase.from("reports").insert({
      reporter_id: data.user.id, reported_id: userId, reason,
    });
    setMessage(error ? error.message : "Report sent. Thank you.");
  }

  async function handleBlock() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.from("blocks").insert({
      blocker_id: data.user.id, blocked_id: userId,
    });
    setMessage(error ? error.message : "User blocked.");
  }

  if (!profile) return <main className="page">Loading...</main>;

  return (
    <main className="page">
      <div className="card" style={{ textAlign: "center" }}>
        {profile.avatar_url && (
          <img src={profile.avatar_url} alt="Profile" className="avatar avatar-lg" />
        )}
        <h1>{profile.name} {profile.pronouns ? "(" + profile.pronouns + ")" : ""}</h1>
        <p><span className="badge">✓ Verified Berkeley student</span></p>
        {ratingCount > 0 ? (
          <p><Stars value={average} /> <strong>{average.toFixed(1)}</strong>
            <span className="muted"> ({ratingCount} rating{ratingCount > 1 ? "s" : ""})</span></p>
        ) : (
          <p className="muted">No ratings yet</p>
        )}
        <p className="muted">{profile.year} · {profile.major}</p>
      </div>

      <div className="card">
        {(() => {
          const theirs = (profile.interests ?? "").split(",").map((s: string) => s.trim()).filter(Boolean);
          const shared = theirs.filter((t: string) => myInterests.includes(t.toLowerCase()));
          return (<>
            {shared.length > 0 && <p><span className="badge badge-gold">You both like: {shared.join(", ")}</span></p>}
            <p><strong>Interests:</strong> {theirs.join(", ") || "—"}</p>
          </>);
        })()}
        <p><strong>Likes talking about:</strong> {profile.talk_topics}</p>
        <p><strong>Usual routes:</strong> {profile.usual_routes}</p>
        {profile.instagram && <p><strong>Instagram:</strong> @{profile.instagram}</p>}
        {profile.snapchat && <p><strong>Snapchat:</strong> {profile.snapchat}</p>}
        {profile.linkedin && <p><strong>LinkedIn:</strong> {profile.linkedin}</p>}
      </div>

      {reviews.length > 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Reviews</h2>
          {reviews.map((r) => (
            <p key={r.id}>
              <Stars value={r.stars} /> <strong>{r.profiles?.name}</strong>
              <br />“{r.comment}”
            </p>
          ))}
        </div>
      )}

      <p style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-ghost" onClick={handleReport}>Report</button>
        <button className="btn btn-ghost" onClick={handleBlock}>Block</button>
      </p>
      {message && <p className="toast">{message}</p>}
    </main>
  );
}
