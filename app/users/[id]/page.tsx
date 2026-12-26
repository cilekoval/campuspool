"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function UserProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [avg, setAvg] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const userId = typeof window !== "undefined"
    ? window.location.pathname.split("/").pop() : "";

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("profiles")
        .select("*").eq("id", userId).single();
      setProfile(data);
      const { data: ratings } = await supabase.from("ratings")
        .select("stars").eq("ratee_id", userId);
      if (ratings && ratings.length > 0) {
        const sum = ratings.reduce((a, r) => a + r.stars, 0);
        setAvg((sum / ratings.length).toFixed(1) + " stars from " + ratings.length + " ratings");
      } else setAvg("No ratings yet");
    }
    load();
  }, []);

  async function handleReport() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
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

  if (!profile) return <main style={{ padding: 40 }}><p>Loading...</p></main>;

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>{profile.name}</h1>
      <p>{avg}</p>
      <p>Year: {profile.year}</p>
      <p>Major: {profile.major}</p>
      <p>Interests: {profile.interests}</p>
      <p>Likes talking about: {profile.talk_topics}</p>
      <p>Usual routes: {profile.usual_routes}</p>
      {profile.avatar_url && (
  <img src={profile.avatar_url} alt="Profile"
    style={{ width: 120, height: 120, borderRadius: "50%", objectFit: "cover" }} />
)}
{profile.pronouns && <p>{profile.pronouns}</p>}
{profile.instagram && <p>Instagram: @{profile.instagram.replace("@", "")}</p>}
{profile.snapchat && <p>Snapchat: {profile.snapchat}</p>}
{profile.linkedin && <p><a href={profile.linkedin}>LinkedIn</a></p>}
      <h2>Safety</h2>
      <input placeholder="Reason for report" value={reason}
        onChange={(e) => setReason(e.target.value)} />
      <button onClick={handleReport} style={{ marginLeft: 8 }}>Report</button>
      <button onClick={handleBlock} style={{ marginLeft: 8 }}>Block</button>
      <p>{message}</p>
    </main>
  );
}