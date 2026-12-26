"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function Nav() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setLoggedIn(!!data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session?.user);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <>
      <nav style={{ display: "flex", gap: 16, padding: 16, borderBottom: "1px solid #ddd", fontFamily: "sans-serif", flexWrap: "wrap" }}>
        <a href="/"><strong>CampusPool</strong></a>
        <a href="/rides">Rides</a>
        <a href="/calendar">Calendar</a>
        <a href="/rides/new">Post a ride</a>
        {loggedIn ? (
          <>
            <a href="/my-trips">My trips</a>
            <a href="/notifications">Notifications</a>
            <a href="/profile">Profile</a>
          </>
        ) : (
          <>
            <a href="/safety">Safety</a>
            <a href="/login">Log in</a>
          </>
        )}
      </nav>
      <nav style={{ position: "fixed", left: 0, right: 0, bottom: 0, display: "flex", background: "white", borderTop: "1px solid #ddd", fontFamily: "sans-serif", zIndex: 10 }}>
        <a href="/rides" style={{ flex: 1, textAlign: "center", padding: 14 }}>Rides</a>
        <a href="/rides/new" style={{ flex: 1, textAlign: "center", padding: 14 }}>Post</a>
        {loggedIn ? (
          <>
            <a href="/my-trips" style={{ flex: 1, textAlign: "center", padding: 14 }}>My trips</a>
            <a href="/profile" style={{ flex: 1, textAlign: "center", padding: 14 }}>Profile</a>
          </>
        ) : (
          <>
            <a href="/safety" style={{ flex: 1, textAlign: "center", padding: 14 }}>Safety</a>
            <a href="/login" style={{ flex: 1, textAlign: "center", padding: 14 }}>Log in</a>
          </>
        )}
      </nav>
    </>
  );
}