"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);

  async function load() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) { window.location.href = "/login"; return; }
    const { data } = await supabase.from("notifications")
      .select("*").eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });
    setItems(data ?? []);
  }

  useEffect(() => {
    load();
    const channel = supabase.channel("notifications")
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function markAllRead() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    await supabase.from("notifications").update({ is_read: true })
      .eq("user_id", userData.user.id).eq("is_read", false);
    load();
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 800, margin: "0 auto" }}>
      <h1>Notifications</h1>
      <button onClick={markAllRead}>Mark all read</button>
      {items.length === 0 && <p>Nothing yet. When someone joins your ride or messages, it shows here.</p>}
      {items.map((item) => (
        <div key={item.id} style={{ border: "1px solid #ccc", borderRadius: 12, padding: 16, marginTop: 16, opacity: item.is_read ? 0.6 : 1 }}>
          <p>{item.is_read ? "" : "NEW - "}{item.body}</p>
          <p>{new Date(item.created_at).toLocaleString()}</p>
          {item.ride_id && <a href={"/rides/" + item.ride_id}>Open ride</a>}
        </div>
      ))}
    </main>
  );
}
