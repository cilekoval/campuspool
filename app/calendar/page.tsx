"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

function startOfWeek(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function dayKey(date: Date) {
  return date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
}

export default function CalendarPage() {
  const [rides, setRides] = useState<any[]>([]);
  const [weekStart, setWeekStart] = useState<Date>(startOfWeek(new Date()));

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("rides")
        .select("*, profiles!host_id(name), ride_members(user_id)")
        .eq("status", "open")
        .order("depart_at", { ascending: true });
      setRides(data ?? []);
    }
    load();
  }, []);

  const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(weekStart, i));
  const todayKey = dayKey(new Date());

  function ridesOnDay(day: Date) {
    return rides
      .filter((ride) => dayKey(new Date(ride.depart_at)) === dayKey(day))
      .sort((a, b) => new Date(a.depart_at).getTime() - new Date(b.depart_at).getTime());
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 1100, margin: "0 auto" }}>
      <h1>Ride calendar</h1>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={() => setWeekStart(addDays(weekStart, -7))}>Previous week</button>
        <button onClick={() => setWeekStart(startOfWeek(new Date()))}>This week</button>
        <button onClick={() => setWeekStart(addDays(weekStart, 7))}>Next week</button>
        <strong>
          {days[0].toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          {" - "}
          {days[6].toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
        </strong>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 24 }}>
        {days.map((day) => {
          const dayRides = ridesOnDay(day);
          const isToday = dayKey(day) === todayKey;
          return (
            <section key={dayKey(day)}
              style={{ border: isToday ? "2px solid #2ecc71" : "1px solid #ccc", borderRadius: 12, padding: 12 }}>
              <h2 style={{ marginTop: 0, fontSize: 16 }}>
                {day.toLocaleDateString(undefined, { weekday: "short" })}{" "}
                {day.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                {isToday ? " - Today" : ""}
              </h2>
              {dayRides.length === 0 && <p style={{ color: "#777" }}>No rides</p>}
              {dayRides.map((ride) => {
                const joined = ride.ride_members?.length ?? 0;
                const people = joined + 1;
                return (
                  <div key={ride.id} style={{ borderTop: "1px solid #eee", padding: "10px 0" }}>
                    <p style={{ margin: 0 }}>
                      <strong>
                        {new Date(ride.depart_at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                      </strong>
                    </p>
                    <p style={{ margin: "4px 0" }}>
                      <a href={"/rides/" + ride.id}>{ride.from_place} to {ride.to_place}</a>
                    </p>
                    <p style={{ margin: 0, color: "#555" }}>
                      {ride.type === "offer" ? "Driver offer" : "Uber-share"} - {ride.profiles?.name ?? "Berkeley student"}
                    </p>
                    <p style={{ margin: 0, color: "#555" }}>
                      {ride.type === "offer"
                        ? "$" + ride.price_per_seat + " per seat"
                        : "$" + (ride.estimated_total / people).toFixed(2) + " each"}
                      {" - "}{joined} joined
                    </p>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>

      <p style={{ marginTop: 24 }}><a href="/rides/new">+ Post a ride</a></p>
    </main>
  );
}
