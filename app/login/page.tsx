"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function LoginPage() {
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [message, setMessage] = useState("");

async function handleLogin() {
const { error } = await supabase.auth.signInWithPassword({ email, password });
if (error) setMessage(error.message);
else window.location.href = "/profile";
}

return (
<main style={{ padding: 40, fontFamily: "sans-serif" }}>
<h1>Log in</h1>
<input placeholder="you@berkeley.edu" value={email}
onChange={(e) => setEmail(e.target.value)} />
<br /><br />
<input type="password" placeholder="Password" value={password}
onChange={(e) => setPassword(e.target.value)} />
<br /><br />
<button onClick={handleLogin}>Log in</button>
<p>{message}</p>
</main>
);
}