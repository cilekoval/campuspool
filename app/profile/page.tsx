"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function ProfilePage() {
const [userId, setUserId] = useState("");
const [name, setName] = useState("");
const [year, setYear] = useState("");
const [major, setMajor] = useState("");
const [interests, setInterests] = useState("");
const [talkTopics, setTalkTopics] = useState("");
const [usualRoutes, setUsualRoutes] = useState("");
const [message, setMessage] = useState("");

useEffect(() => {
async function load() {
const { data } = await supabase.auth.getUser();
if (!data.user) {
window.location.href = "/login";
return;
}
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
}
}
load();
}, []);

async function handleSave() {
const { error } = await supabase.from("profiles").upsert({
id: userId, name, year, major, interests,
talk_topics: talkTopics, usual_routes: usualRoutes,
});
if (error) setMessage(error.message);
else setMessage("Profile saved.");
}

return (
<main style={{ padding: 40, fontFamily: "sans-serif" }}>
<h1>Your profile</h1>
<input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} /><br /><br />
<input placeholder="Year, e.g. Sophomore" value={year} onChange={(e) => setYear(e.target.value)} /><br /><br />
<input placeholder="Major" value={major} onChange={(e) => setMajor(e.target.value)} /><br /><br />
<input placeholder="Interests" value={interests} onChange={(e) => setInterests(e.target.value)} /><br /><br />
<input placeholder="I like talking about..." value={talkTopics} onChange={(e) => setTalkTopics(e.target.value)} /><br /><br />
<input placeholder="Usual routes, e.g. Campus to SFO" value={usualRoutes} onChange={(e) => setUsualRoutes(e.target.value)} /><br /><br />
<button onClick={handleSave}>Save profile</button>
<p>{message}</p>
</main>
);
}