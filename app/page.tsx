"use client";

import InstallButton from "@/components/InstallButton";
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
    <main className="page">
      <div className="hero">
        <h1>CampusPool</h1>
        <p>Berkeley students sharing rides and splitting Ubers.</p>
        {email ? (
          <p style={{ marginTop: 12 }}>
            Logged in as {email}{" "}
            <button className="btn btn-gold" onClick={handleLogout} style={{ padding: "6px 14px", fontSize: 14 }}>
              Log out
            </button>
          </p>
        ) : (
          <p style={{ marginTop: 14 }}>
            <a href="/login" className="btn btn-gold">Log in</a>{" "}
            <a href="/signup" className="btn btn-ghost">Sign up with Berkeley email</a>
          </p>
        )}
      </div>
      <p style={{ marginTop: 14 }}><InstallButton /></p>

      <div className="grid2">
        <a href="/rides/new?type=request" className="choice">
          <strong>I need a ride</strong>
          <p>Find someone with a car, or split an Uber.</p>
        </a>
        <a href="/rides/new?type=offer" className="choice">
          <strong>I have a car</strong>
          <p>Offer seats on your route and set a price.</p>
        </a>
        <a href="/calendar" className="choice">
          <strong>Ride calendar</strong>
          <p>See rides by day and time.</p>
        </a>
      </div>

      <h2>Leaving campus for</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {ROUTES.map((to) => (
          <a key={to} href={"/rides?to=" + encodeURIComponent(to)} className="pill">
            {to}
          </a>
        ))}
      </div>
    </main>
  );
}
