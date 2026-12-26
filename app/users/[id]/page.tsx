"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function UserProfilePage() {
  const [userId, setUserId] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [average, setAverage] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const id = window.location.pathname.split("/").pop() ?? "";
    setUserId(id);
    async function load() {
      const { data } = await supabase
        .from("profiles").select("*").eq("id", id).single();
      setProfile(data);
      const { data: ratings } = await supabase
        .from("ratings").select("stars").eq("ratee_id", id);
      if (ratings && ratings.length > 0) {
        const avg = ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length;
        setAverage(avg.toFixed(1) + " stars (" + ratings.length + " ratings)");
      } else {
        setAverage("No ratings yet");
      }
    }
    load();
  }, []);

  async function handleReport() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const reason = prompt("Why are you reporting this person?");
    if (!reason) return;
    const { error } = await supabase.from("reports").insert({
      reporter_id: data.user.id,
      reported_id: userId,
      reason,
    });
    setMessage(error ? error.message : "Report sent. Thank you.");
  }

  async function handleBlock() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.from("blocks").insert({
      blocker_id: data.user.id,
      blocked_id: userId,
    });
    setMessage(error ? error.message : "User blocked.");
  }

  if (!profile) return <main style={{ padding: 40, fontFamily: "sans-serif" }}>Loading...</main>;

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      {profile.avatar_url && (
        <img src={profile.avatar_url} alt="Profile"
          style={{ width: 120, height: 120, borderRadius: "50%", objectFit: "cover" }} />
      )}
      <h1>{profile.name} {profile.pronouns ? "(" + profile.pronouns + ")" : ""}</h1>
      <p>{average}</p>
      <p>{profile.year} - {profile.major}</p>
      <p>Interests: {profile.interests}</p>
      <p>Likes talking about: {profile.talk_topics}</p>
      <p>Usual routes: {profile.usual_routes}</p>
      {profile.instagram && <p>Instagram: @{profile.instagram}</p>}
      {profile.snapchat && <p>Snapchat: {profile.snapchat}</p>}
      {profile.linkedin && <p>LinkedIn: {profile.linkedin}</p>}
      <button onClick={handleReport}>Report</button>{" "}
      <button onClick={handleBlock}>Block</button>
      <p>{message}</p>
    </main>
  );
}