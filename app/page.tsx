"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function HomePage() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setEmail(data.user.email ?? "");
    });
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 800, margin: "0 auto" }}>
      <h1 style={{ fontSize: 42 }}>CampusPool</h1>
      <p style={{ fontSize: 20 }}>
        Berkeley students sharing rides. Offer a seat in your car, or find
        people heading your way and split an Uber together.
      </p>
      {email ? (
        <p>Logged in as {email}. <button onClick={handleLogout}>Log out</button></p>
      ) : (
        <p><a href="/signup">Sign up with your Berkeley email</a> or <a href="/login">log in</a>.</p>
      )}
      <div style={{ display: "flex", gap: 16, marginTop: 32, flexWrap: "wrap" }}>
        <a href="/rides/new" style={{ border: "1px solid #ccc", borderRadius: 12, padding: 20, minWidth: 220 }}>
          <strong>I need a ride</strong>
          <p>Post where you are going and split an Uber with other students.</p>
        </a>
        <a href="/rides/new" style={{ border: "1px solid #ccc", borderRadius: 12, padding: 20, minWidth: 220 }}>
          <strong>I have a car</strong>
          <p>Offer seats on your trip and set your price per seat.</p>
        </a>
        <a href="/rides" style={{ border: "1px solid #ccc", borderRadius: 12, padding: 20, minWidth: 220 }}>
          <strong>Browse open rides</strong>
          <p>See trips other Berkeley students already posted.</p>
        </a>
      </div>
      <h2 style={{ marginTop: 40 }}>Popular routes</h2>
      <p>Campus to SFO - Campus to OAK - Campus to Downtown Berkeley BART - Campus to Oakland - Campus to San Francisco</p>
    </main>
  );
}
