"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function RideChatPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [body, setBody] = useState("");
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");
  const parts = typeof window !== "undefined" ? window.location.pathname.split("/") : [];
  const rideId = parts[2] ?? "";

  async function load() {
    const { data, error } = await supabase
      .from("messages")
      .select("*, profiles!sender_id(name)")
      .eq("ride_id", rideId)
      .order("created_at", { ascending: true });
    if (error) setError(error.message);
    setMessages(data ?? []);
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = "/login"; return; }
      setUserId(data.user.id);
    });
    load();
    const channel = supabase
      .channel("ride-" + rideId)
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: "ride_id=eq." + rideId },
        () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function handleSend() {
    if (!body.trim()) return;
    const { error } = await supabase.from("messages")
      .insert({ ride_id: rideId, sender_id: userId, body });
    if (error) setError(error.message);
    else { setBody(""); load(); }
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>Ride chat</h1>
      <p><a href={"/rides/" + rideId}>Back to ride</a></p>
      {messages.length === 0 && <p>No messages yet. Say hi and confirm the meeting point.</p>}
      {messages.map((m) => (
        <p key={m.id}>
          <strong>{m.profiles?.name ?? "Berkeley student"}:</strong> {m.body}
        </p>
      ))}
      <input placeholder="Message..." value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }} />
      <button onClick={handleSend} style={{ marginLeft: 8 }}>Send</button>
      <p>{error}</p>
    </main>
  );
}