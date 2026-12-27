"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

const INTEREST_TAGS = ["Tennis","Startups","AI","Music","Hiking","Coffee","Movies","Books","Fitness","Travel","Food","Photography","Coding","Finance","Biotech","Football","Art","Languages","Gaming","Volunteering"];

export default function ProfilePage() {
  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [major, setMajor] = useState("");
  const [interests, setInterests] = useState("");
  const [talkTopics, setTalkTopics] = useState("");
  const [usualRoutes, setUsualRoutes] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [pronouns, setPronouns] = useState("");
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
      const { data: profile } = await supabase
        .from("profiles").select("*").eq("id", data.user.id).single();
      if (profile) {
        setName(profile.name ?? "");
        setYear(profile.year ?? "");
        setMajor(profile.major ?? "");
        setInterests(profile.interests ?? "");
        setTalkTopics(profile.talk_topics ?? "");
        setUsualRoutes(profile.usual_routes ?? "");
        setAvatarUrl(profile.avatar_url ?? "");
        setPronouns(profile.pronouns ?? "");
        setInstagram(profile.instagram ?? "");
        setSnapchat(profile.snapchat ?? "");
        setLinkedin(profile.linkedin ?? "");
        setPhone(profile.phone ?? "");
      }
    }
    load();
  }, []);

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    setMessage("Uploading photo...");
    const ext = file.name.split(".").pop();
    const path = userId + "/avatar." + ext;
    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true });
    if (error) { setMessage(error.message); return; }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    setAvatarUrl(data.publicUrl + "?v=" + Date.now());
    setMessage("Photo uploaded. Now click Save profile.");
  }

  async function handleSave() {
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      name, year, major, interests,
      talk_topics: talkTopics,
      usual_routes: usualRoutes,
      avatar_url: avatarUrl,
      pronouns, instagram, snapchat, linkedin, phone,
    });
    setMessage(error ? error.message : "Profile saved.");
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>My profile</h1>
      {avatarUrl && (
        <img src={avatarUrl} alt="Profile"
          style={{ width: 120, height: 120, borderRadius: "50%", objectFit: "cover" }} />
      )}
      <br /><br />
      <label>Profile photo<br />
        <input type="file" accept="image/*" onChange={handlePhoto} />
      </label>
      <br /><br />
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} /><br /><br />
      <input placeholder="Pronouns, e.g. she/her" value={pronouns} onChange={(e) => setPronouns(e.target.value)} /><br /><br />
      <input placeholder="Year, e.g. Sophomore" value={year} onChange={(e) => setYear(e.target.value)} /><br /><br />
      <input placeholder="Major" value={major} onChange={(e) => setMajor(e.target.value)} /><br /><br />
      <p><strong>Interests</strong> <span style={{color:"#667085"}}>(tap up to 8 — shown as shared interests on rides)</span></p>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",maxWidth:560}}>
        {INTEREST_TAGS.map((tag) => {
          const selected = interests.split(",").map((s) => s.trim()).filter(Boolean);
          const active = selected.includes(tag);
          return (
            <button key={tag} type="button" onClick={() => {
              const next = active ? selected.filter((s) => s !== tag) : selected.length < 8 ? [...selected, tag] : selected;
              setInterests(next.join(", "));
            }} style={{padding:"7px 13px",borderRadius:999,cursor:"pointer",border:"1px solid #003262",background:active?"#003262":"#fff",color:active?"#FDB515":"#003262",fontWeight:700}}>
              {tag}
            </button>
          );
        })}
      </div>
      <p style={{color:"#667085"}}>{interests || "No interests picked yet"}</p>
      <input placeholder="I like talking about" value={talkTopics} onChange={(e) => setTalkTopics(e.target.value)} /><br /><br />
      <input placeholder="Usual routes" value={usualRoutes} onChange={(e) => setUsualRoutes(e.target.value)} /><br /><br />
      <input placeholder="Instagram username" value={instagram} onChange={(e) => setInstagram(e.target.value)} /><br /><br />
      <input placeholder="Snapchat username" value={snapchat} onChange={(e) => setSnapchat(e.target.value)} /><br /><br />
      <input placeholder="LinkedIn username or link" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} /><br /><br />
      <input placeholder="Phone (optional, only shown if you tick share on a ride)" value={phone} onChange={(e) => setPhone(e.target.value)} /><br /><br />
      <button onClick={handleSave}>Save profile</button>
      <p>{message}</p>
    </main>
  );
}