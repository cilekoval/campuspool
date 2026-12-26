"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function ProfilePage() {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [year, setYear] = useState("");
  const [major, setMajor] = useState("");
  const [interests, setInterests] = useState("");
  const [talkTopics, setTalkTopics] = useState("");
  const [usualRoutes, setUsualRoutes] = useState("");
  const [instagram, setInstagram] = useState("");
  const [snapchat, setSnapchat] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { window.location.href = "/login"; return; }
      setUserId(data.user.id);
      setEmail(data.user.email ?? "");
      const { data: profile } = await supabase
        .from("profiles").select("*").eq("id", data.user.id).single();
      if (profile) {
        setName(profile.name ?? "");
        setPronouns(profile.pronouns ?? "");
        setAvatarUrl(profile.avatar_url ?? "");
        setYear(profile.year ?? "");
        setMajor(profile.major ?? "");
        setInterests(profile.interests ?? "");
        setTalkTopics(profile.talk_topics ?? "");
        setUsualRoutes(profile.usual_routes ?? "");
        setInstagram(profile.instagram ?? "");
        setSnapchat(profile.snapchat ?? "");
        setLinkedin(profile.linkedin ?? "");
        setPhone(profile.phone ?? "");
      }
    }
    load();
  }, []);

  async function handleSave() {
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      name,
      pronouns,
      avatar_url: avatarUrl,
      year,
      major,
      interests,
      talk_topics: talkTopics,
      usual_routes: usualRoutes,
      instagram,
      snapchat,
      linkedin,
      phone,
    });
    setMessage(error ? error.message : "Profile saved.");
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 640 }}>
      <h1>Your profile</h1>
      <p>{email}</p>
      {avatarUrl && (
        <img src={avatarUrl} alt="Profile"
          style={{ width: 120, height: 120, borderRadius: "50%", objectFit: "cover" }} />
      )}
      <br /><br />
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} /><br /><br />
      <input placeholder="Pronouns, e.g. she/her" value={pronouns} onChange={(e) => setPronouns(e.target.value)} /><br /><br />
      <input placeholder="Profile pic image URL" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} style={{ width: "100%" }} />
      <p style={{ color: "#555" }}>Paste a direct image link ending in .jpg or .png. Upload button comes later.</p>
      <input placeholder="Year, e.g. Sophomore" value={year} onChange={(e) => setYear(e.target.value)} /><br /><br />
      <input placeholder="Major" value={major} onChange={(e) => setMajor(e.target.value)} /><br /><br />
      <input placeholder="Interests" value={interests} onChange={(e) => setInterests(e.target.value)} style={{ width: "100%" }} /><br /><br />
      <input placeholder="I like talking about" value={talkTopics} onChange={(e) => setTalkTopics(e.target.value)} style={{ width: "100%" }} /><br /><br />
      <input placeholder="Usual routes" value={usualRoutes} onChange={(e) => setUsualRoutes(e.target.value)} style={{ width: "100%" }} /><br /><br />
      <h2>Social media</h2>
      <input placeholder="Instagram handle" value={instagram} onChange={(e) => setInstagram(e.target.value)} /><br /><br />
      <input placeholder="Snapchat handle" value={snapchat} onChange={(e) => setSnapchat(e.target.value)} /><br /><br />
      <input placeholder="LinkedIn URL" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} style={{ width: "100%" }} /><br /><br />
      <h2>Phone</h2>
      <input placeholder="Phone number, optional" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <p style={{ color: "#555" }}>Only shown on a ride if you tick share phone for that ride.</p>
      <button onClick={handleSave}>Save profile</button>
      <p>{message}</p>
    </main>
  );
}
