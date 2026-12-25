"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function SignupPage() {
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [message, setMessage] = useState("");

async function handleSignup() {
if (!email.endsWith("@berkeley.edu")) {
setMessage("Please use your @berkeley.edu email.");
return;
}
const { error } = await supabase.auth.signUp({ email, password });
if (error) setMessage(error.message);
else setMessage("Check your Berkeley email and click the confirmation link.");
}

return (
<main style={{ padding: 40, fontFamily: "sans-serif" }}>
<h1>Sign up for CampusPool</h1>
<input placeholder="you@berkeley.edu" value={email}
onChange={(e) => setEmail(e.target.value)} />
<br /><br />
<input type="password" placeholder="Password" value={password}
onChange={(e) => setPassword(e.target.value)} />
<br /><br />
<button onClick={handleSignup}>Sign up</button>
<p>{message}</p>
</main>
);
}