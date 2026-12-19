"use client";
import {useState} from "react";
import {createBrowserClient} from "@supabase/ssr";

export const shared = process.env.NEXT_PUBLIC_WORKSHOP_DATABASE === "true";
export const supabase = shared ? createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
) : undefined;

export default function Account({owner, recovery, startMode="signin", done}:{owner:boolean;recovery:boolean;startMode?:"signin"|"signup";done:()=>void}){
  const [mode,setMode]=useState<"signin"|"signup"|"reset">(startMode), [message,setMessage]=useState(""), [busy,setBusy]=useState(false);
  return <form className="panel form" onSubmit={async e=>{
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    const email=String(form.get("email")||""), password=String(form.get("password")||"");
    if(!supabase||busy)return;
    setBusy(true);setMessage("");
    try {
      if(recovery){
        const {error}=await supabase.auth.updateUser({password});
        if(error)throw error;
        await supabase.auth.signOut();
        done();setMessage("Password updated. Sign in with your new password.");
      } else if(mode==="reset"){
        const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin});
        if(error&&["over_email_send_rate_limit","unexpected_failure","request_timeout"].includes(error.code||"")){
          setMessage("Could not send a reset link right now. Wait a moment and try again.");
        }else{
          setMessage("If that address can receive account email, a password reset link will arrive shortly.");
        }
      } else if(mode==="signup"){
        const {data,error}=await supabase.auth.signUp({email,password,options:{data:{role:owner?"owner":"player"},emailRedirectTo:location.origin}});
        if(error)throw error;
        if(data.session)done();
        else setMessage("Check your email for a confirmation link before signing in.");
      } else {
        const {error}=await supabase.auth.signInWithPassword({email,password});
        if(error)throw error;
        done();
      }
    }catch(error){setMessage(error instanceof Error?error.message:"Could not complete the request. Try again.")}
    finally{setBusy(false)}
  }}>
    <h2>{recovery?"Choose a new password":mode==="reset"?"Reset password":mode==="signup"?"Create "+(owner?"an owner":"a player")+" account":"Sign in to the "+(owner?"owner":"player")+" portal"}</h2>
    {!recovery&&<label>Email<input type="email" name="email" autoComplete="email" required/></label>}
    {mode!=="reset"&&<label>{recovery?"New password":"Password"}<input type="password" name="password" minLength={mode==="signin"&&!recovery?undefined:8} autoComplete={mode==="signin"&&!recovery?"current-password":"new-password"} required/></label>}
    <button className="primary" disabled={busy}>{busy?"Please wait…":recovery?"Save new password":mode==="reset"?"Send reset link":mode==="signup"?"Create account":"Sign in"}</button>
    {!recovery&&<div className="actions wide">
      {mode!=="signin"&&<button type="button" onClick={()=>{setMode("signin");setMessage("")}}>Back to sign in</button>}
      {mode==="signin"&&<><button type="button" onClick={()=>{setMode("signup");setMessage("")}}>Create an account</button><button type="button" onClick={()=>{setMode("reset");setMessage("")}}>Forgot password?</button></>}
    </div>}
    {message&&<p className="wide" role="status">{message}</p>}
  </form>;
}
