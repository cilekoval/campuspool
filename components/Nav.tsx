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
      <nav className="topnav">
        <a href="/" className="logo">CampusPool</a>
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
      <nav className="bottomnav">
        <a href="/rides">Rides</a>
        <a href="/rides/new">Post</a>
        {loggedIn ? (
          <>
            <a href="/my-trips">My trips</a>
            <a href="/profile">Profile</a>
          </>
        ) : (
          <>
            <a href="/safety">Safety</a>
            <a href="/login">Log in</a>
          </>
        )}
      </nav>
    </>
  );
}
