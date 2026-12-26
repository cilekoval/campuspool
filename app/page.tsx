"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

const ROUTES = ["SFO", "OAK", "Downtown Berkeley BART", "Oakland", "San Francisco"];

export default function HomePage() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 800, margin: "0 auto" }}>
      <h1>CampusPool</h1>
      <p>Berkeley students sharing rides and splitting Ubers.</p>
      {email ? (
        <p>Logged in as {email} <button onClick={handleLogout}>Log out</button></p>
      ) : (
        <p><a href="/login">Log in</a> or <a href="/signup">sign up</a> with your Berkeley email.</p>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginTop: 24 }}>
        <a href="/rides/new?type=request" style={{ border: "2px solid #003262", borderRadius: 12, padding: 20, textDecoration: "none", color: "inherit" }}>
          <strong style={{ fontSize: 20 }}>I need a ride</strong>
          <p>Find someone with a car, or split an Uber.</p>
        </a>
        <a href="/rides/new?type=offer" style={{ border: "2px solid #FDB515", borderRadius: 12, padding: 20, textDecoration: "none", color: "inherit" }}>
          <strong style={{ fontSize: 20 }}>I have a car</strong>
          <p>Offer seats on your route and set a price.</p>
        </a>
        <a href="/calendar" style={{ border: "1px solid #ccc", borderRadius: 12, padding: 20, textDecoration: "none", color: "inherit" }}>
          <strong style={{ fontSize: 20 }}>Ride calendar</strong>
          <p>See rides by day and time.</p>
        </a>
      </div>

      <h2 style={{ marginTop: 32 }}>Leaving campus for</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {ROUTES.map((to) => (
          <a key={to} href={"/rides?to=" + encodeURIComponent(to)}
            style={{ border: "1px solid #003262", borderRadius: 999, padding: "8px 16px", textDecoration: "none" }}>
            {to}
          </a>
        ))}
      </div>
    </main>
  );
}