"use client";
import "./login.css";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin"|"signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: mode === "signup" ? "signup" : "signin", email, password, name }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not complete account request.");
      if (data.requiresEmailConfirmation) { setNotice(data.message); setMode("signin"); }
      else router.replace("/");
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <main className="authPage"><form className="authCard" onSubmit={submit}>
    <Link className="authBack" href="/">← Back to Alya</Link>
    <div className="authMark">❄</div><span className="authEyebrow">ALYA STUDY CLUB</span>
    <h1>{mode === "signin" ? "Welcome back." : "Create your study space."}</h1>
    <p>Your conversations, notes and learning progress — kept together.</p>
    {mode === "signup" && <label>Your name<input value={name} onChange={e=>setName(e.target.value)} maxLength={80} autoComplete="name" placeholder="How should Alya call you?" /></label>}
    <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" /></label>
    <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} maxLength={128} autoComplete={mode==="signin"?"current-password":"new-password"} placeholder="At least 8 characters" /></label>
    {mode === "signin" && <button type="button" className="authForgot" disabled={busy||!email.trim()} onClick={async()=>{setBusy(true);setError("");setNotice("");try{const response=await fetch("/api/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"recover",email})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not send a recovery email.");setNotice(data.message||"Check your email for a password reset link.");}catch(e){setError(e instanceof Error?e.message:"Could not send a recovery email.");}finally{setBusy(false);}}}>Forgot password?</button>}
    {error && <div className="authError" role="alert">{error}</div>}
    {notice && <div className="authNotice" role="status">{notice}</div>}
    <button className="authSubmit" disabled={busy}>{busy?"Please wait…":mode==="signin"?"Sign in":"Create free account"}</button>
    <div className="authSwitch">{mode==="signin"?"New to Alya?":"Already have an account?"} <button type="button" onClick={()=>{setMode(mode==="signin"?"signup":"signin");setError("");setNotice("");}}>{mode==="signin"?"Create an account":"Sign in"}</button></div>
    <small>No subscription or payment details required.</small>
  </form></main>;
}
