"use client";
import {useEffect,useState} from "react";
import {ArrowUpRight,ArrowRight,MapPin,Layers,CalendarDays,SlidersHorizontal,Clock3,Search,Store,Ticket,Activity} from "lucide-react";
import cities from "../data/cities.json";
import sports from "../data/sports.json";
import Editor from "./editor";
import Account, {supabase} from "./account";
import type {User} from "@supabase/supabase-js";
import {brand,change,day,free,hour,hours,key,money,read,seed,start,Booking,State,Venue} from "./store";

const stripeTest=process.env.NEXT_PUBLIC_WORKSHOP_STRIPE_TEST==="true";
const labels={paid:"Confirmed",hold:"Awaiting payment",expired:"Hold expired",refunded:"Refunded · simulated",block:"Blocked"};
export default function Home(){
 const [s,state]=useState<State|null>(null),[page,view]=useState("browse"),[sport,filter]=useState("All sports"),[city,citySet]=useState(""),[area,areaSet]=useState(""),[date,dateSet]=useState(""),[vid,venueSet]=useState(""),[cid,courtSet]=useState(""),[slot,pick]=useState<number|null>(null),[msg,say]=useState(""),[editorMode,setEditorMode]=useState<"new"|"add"|"edit">("new");
 const [user,setUser]=useState<User|null>(null),[recovery,setRecovery]=useState(false),[authTarget,setAuthTarget]=useState("bookings"),[authMode,setAuthMode]=useState<"signin"|"signup">("signin");
 async function loadShared(){
   const {data,error}=await supabase!.rpc("workshop_read");
   if(error)throw Error(error.message);
   return data as State;
 }
 useEffect(()=>{
   dateSet(day(1));
   if(supabase){
     const url=new URL(location.href);
     if(stripeTest&&["return","cancel"].includes(url.searchParams.get("stripe")||"")){
       view("bookings");
       say("Check My bookings for the latest Stripe test payment status.");
       url.searchParams.delete("stripe");
       history.replaceState(null,"",url);
     }
     const problems=[url.searchParams,new URLSearchParams(url.hash.slice(1))];
     if(problems.some(params=>params.has("error_code")||params.has("error_description"))){
       setAuthTarget("bookings");view("account");
       say("That sign-in link could not be used. Sign in or request a new password reset link.");
       for(const key of ["error","error_code","error_description"])url.searchParams.delete(key);
       url.hash="";
       history.replaceState(null,"",url);
     }
     let active=true,request=0;
     const sync=async()=>{
       const current=++request;
       try{const data=await loadShared();if(active&&current===request)state(data)}
       catch{if(active&&current===request)say("Could not load the shared database. Refresh to retry.")}
     };
     const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
       setUser(session?.user||null);
       if(event==="SIGNED_OUT")state(null);
       if(event==="PASSWORD_RECOVERY"){setRecovery(true);view("account")}
       setTimeout(()=>{if(active)void sync()},0);
     });
     const timer=setInterval(sync,3000);
     return()=>{active=false;clearInterval(timer);subscription.unsubscribe()}
   }
   const sync=()=>{try{state(read())}catch{say("Browser storage is unavailable. Allow local storage to use the demo.")}};
   sync();window.addEventListener("storage",sync);const timer=setInterval(sync,1000);
   return()=>{clearInterval(timer);window.removeEventListener("storage",sync)}
 },[]);
 async function update(fn:(d:State)=>void,done?:()=>void,remote?:[string,Record<string,unknown>]){
   try{
     if(supabase){
       if(!remote)throw Error("This action is only available in the local demo.");
       const [action,payload]=remote;
       const {error}=action==="hold"
         ? await supabase.rpc("workshop_hold",{payload,quoted_price:payload.price})
         : action==="edit"
           ? await supabase.rpc("workshop_edit_court",{court_id:payload.id,changes:payload})
           : await supabase.rpc("workshop_write",{action,payload});
       if(error)throw Error(error.message);
       state(await loadShared());
     }else state(await change(fn));
     say("");done?.();
   }catch(e){say(e instanceof Error?e.message:"Could not save this change.")}
 }
 function enter(target:string){
   if(supabase&&!user){setAuthTarget(target);setAuthMode("signin");go("account");return}
   if(target==="owner"){venueSet(s?.venues.find(v=>v.owned)?.id||"");courtSet("")}
   go(target);
 }
 function go(p:string){view(p);say("");pick(null);setEditorMode("new");window.scrollTo(0,0)}
 const venue=s?.venues.find(v=>v.id===vid)||(page==="owner"?s?.venues.find(v=>v.owned):undefined),court=venue?.courts.find(c=>c.id===cid)||venue?.courts[0];
 function open(v:Venue){venueSet(v.id);courtSet((v.courts.find(c=>c.sport===sport)||v.courts[0]).id);go("detail")}
 const list=s?.venues.filter(v=>(!city||city===v.city)&&v.area.toLowerCase().includes(area.trim().toLowerCase())&&(sport==="All sports"||v.courts.some(c=>c.sport===sport)))||[];
 const owner=page==="owner"||page==="editor";
 const [stripeBusy,setStripeBusy]=useState("");
 async function stripeAction(booking:string, action:"checkout"|"cancel"|"refund"){
   if(stripeBusy)return;
   setStripeBusy(booking);say("");
   try{
     const response=await fetch("/api/stripe/"+action,{method:"POST",
       headers:{"Content-Type":"application/json"},body:JSON.stringify({booking})});
     const data=response.status===204?null:await response.json().catch(()=>null);
     if(!response.ok)throw Error(data?.error||"Stripe test checkout is temporarily unavailable.");
     if(action==="checkout"){
       const url=new URL(data?.url);
       if(url.origin!=="https://checkout.stripe.com")throw Error("Stripe returned an unexpected checkout address.");
       location.assign(url.href);
     }else if(supabase){
       state(await loadShared());
       if(action==="cancel")say("Stripe test checkout closed.");
       else if(data?.status==="succeeded")say("Stripe confirmed the test refund.");
       else if(data?.status==="failed")say("Stripe could not complete the refund. Contact the venue for help.");
       else say("Stripe is processing the test refund.");
     }
   }catch(error){say(error instanceof Error?error.message:"Could not reach Stripe test checkout.")}
   finally{setStripeBusy("")}
 }
 function records(rows:Booking[],manage=false){return rows.length?<div className="records">{rows.slice().reverse().map(b=>{
 const v=s!.venues.find(v=>v.id===b.venue)!,c=v.courts.find(c=>c.id===b.court)!;
 const hasStripe=b.paymentProvider==="stripe_test";
 const statusLabel=hasStripe&&b.status==="refunded"?"Refunded":hasStripe&&b.refundStatus==="failed"?"Refund needs attention":
   hasStripe&&(b.refundStatus==="requested"||b.refundStatus==="pending")?"Refund pending":labels[b.status];
 const act=(action:string)=>update(d=>{const r=d.bookings.find(x=>x.id===b.id)!;
 if(action==="pay"||action==="expire"){if(!r.mine||r.status!=="hold")throw Error("This hold is no longer available.");r.status=action==="pay"?"paid":"expired"}
 else if(action==="cancel"){if(r.status!=="paid"||start(r.date,r.h)<=Date.now())throw Error("This booking can no longer be cancelled.");r.status="refunded"}
 else if(action==="unblock"&&r.status==="block")d.bookings=d.bookings.filter(x=>x.id!==r.id)
 },undefined,[action,{id:b.id}]);
 return <article className="panel" key={b.id}><span className="pill">{statusLabel}{hasStripe?" · Stripe test":""}</span><h3>{v.name} · {c.name}</h3><p>{b.date} · {hour(b.h)} – {hour(b.h+1)} IST · {money(b.price)}</p><small>{b.id}</small>
 {manage&&b.status==="paid"&&<p>{b.name} {b.phone}</p>}
 {!manage&&b.status==="paid"&&<p>{v.address} {v.contact} {v.map&&<a href={v.map}>Directions</a>} {v.notes}</p>}
 {!manage&&b.status==="hold"&&<><p>Hold ends in {Math.max(0,Math.ceil((b.expires-Date.now())/1000))} seconds.</p><div className="actions">{stripeTest&&supabase?<><button className="primary" disabled={!!stripeBusy} onClick={()=>stripeAction(b.id,"checkout")}>Pay with Stripe test card</button>{hasStripe&&<button disabled={!!stripeBusy} onClick={()=>stripeAction(b.id,"cancel")}>Cancel Stripe checkout</button>}</>:!hasStripe&&<><button className="primary" onClick={()=>act("pay")}>Simulate successful payment</button><button onClick={()=>say("Simulated payment declined. You can retry while your hold is active.")}>Simulate decline</button><button onClick={()=>act("expire")}>Expire hold</button></>}</div></>}
 {hasStripe&&stripeTest&&b.status==="paid"&&b.refundStatus!=="failed"&&(!!b.refundStatus||start(b.date,b.h)>Date.now())&&<button disabled={!!stripeBusy} onClick={()=>{if(b.refundStatus||confirm("Cancel this booking and issue a full Stripe test refund?"))void stripeAction(b.id,"refund")}}>{b.refundStatus?"Check refund":"Cancel and refund"}</button>}
 {!hasStripe&&b.status==="paid"&&start(b.date,b.h)>Date.now()&&<button onClick={()=>{if(confirm("Cancel this booking and issue a full simulated refund?"))void act("cancel")}}>Cancel booking</button>}
 {manage&&b.status==="block"&&<button onClick={()=>act("unblock")}>Unblock hour</button>}</article>})}</div>:<p className="panel">No bookings here yet.</p>}
 const dateField=<label>Date (IST)<input type="date" value={date} min={day()} onChange={e=>{dateSet(e.target.value);pick(null)}}/></label>;
 return <><header><div className="nav"><button className="brand" onClick={()=>go("browse")}><span className="brandmark"><Activity size={24}/></span>{brand}</button><nav><button className={page==="browse"||page==="detail"?"on":""} onClick={()=>go("browse")}>Find courts</button><button className={page==="bookings"?"on":""} onClick={()=>enter("bookings")}>My bookings</button></nav><button className={"owner "+(owner?"on":"")} onClick={()=>enter("owner")}><Store size={16}/> Owner portal</button>{supabase&&!user&&<div className="player-account"><button onClick={()=>enter("bookings")}>Player sign in</button><button className="primary" onClick={()=>{setAuthTarget("bookings");setAuthMode("signup");go("account")}}>Player sign up</button></div>}{supabase&&user&&<button onClick={async()=>{const {error}=await supabase.auth.signOut();if(error){say(error.message);return}state(null);go("browse")}}>Sign out</button>}</div></header><main>
 {msg&&<div className="notice" role="status">{msg} <button onClick={()=>say("")}>Dismiss</button></div>}
 {page==="account"&&<Account key={authTarget+authMode} startMode={authMode} owner={authTarget==="owner"} recovery={recovery} done={()=>{if(recovery){setRecovery(false);return}if(authTarget==="detail"){view("detail");say("");return}go(authTarget)}}/>}
 {!s?<p>Loading courts…</p>:<>
 {page==="browse"&&<><section className="hero"><div className="heroart" aria-hidden="true"><div className="courtlines"><i/><b/></div><span/></div><div className="herocopy"><div className="over"><MapPin size={14}/> TAMIL NADU</div><h1>Find your <em>court.</em></h1><p>Book an hour of play at sports venues across Tamil Nadu.</p></div></section>
 <section className="filters"><div className="chips" aria-label="Filter by sport">{["All sports",...sports].map(x=><button aria-pressed={sport===x} className={sport===x?"chosen":""} onClick={()=>filter(x)} key={x}>{x==="All sports"&&<Layers size={14}/>} {x}</button>)}</div>
 <div className="filterfields"><label><span><MapPin/> City</span><select value={city} onChange={e=>citySet(e.target.value)}><option value="">All cities</option>{cities.map(x=><option key={x}>{x}</option>)}</select></label><label><span><Search/> Locality</span><input placeholder="Search a locality" value={area} onChange={e=>areaSet(e.target.value)}/></label>{dateField}</div></section>
 <div className="heading"><h2>Explore venues</h2><span>{list.length} venues</span></div><div className="grid">{list.map(v=>{
 const courts=v.courts.filter(c=>sport==="All sports"||c.sport===sport),first=courts[0];
 const next=Math.min(...courts.flatMap(c=>hours(c).filter(h=>free(s,c,date,h))));
 return <article className="card" key={v.id}><div className="pic"><img src={v.photo||first.image} alt={v.photo?v.name:first.sport+" court illustration"}/><span>{first.sport}{courts.some(c=>c.sport!==first.sport)?" + more":""}</span></div><div className="cardbody"><div className="loc"><MapPin size={13}/>{v.area}, {v.city}</div><h3>{v.name}</h3><p>{v.amenities.join(" · ")||first.setting}</p><small><Clock3 size={13}/> {Number.isFinite(next)?"Next slot "+hour(next):"No slots on this date"}</small><div className="cardfoot"><div><small>From</small> <strong>{money(Math.min(...courts.map(c=>c.price)))}</strong> / hr</div><button aria-label={"View courts at "+v.name} onClick={()=>open(v)}>View courts <ArrowUpRight size={15}/></button></div></div></article>})}</div>{!list.length&&<p className="panel">No venues match. Try another city, locality or sport.</p>}</>}
 {page==="editor"&&<><button onClick={()=>go("owner")}>← Owner calendar</button><Editor venue={editorMode!=="new"?venue:undefined} editing={editorMode==="edit"?court:undefined} save={(v,c)=>update(d=>{let target=d.venues.find(x=>x.id===v.id);if(!target){target=v;d.venues.unshift(target)}if(editorMode==="edit"){target.courts=target.courts.map(existing=>existing.id===c.id?c:existing)}else target.courts.push(c)},()=>{venueSet(v.id);courtSet(c.id);go("owner");say(editorMode==="edit"?"Court updated. Existing bookings keep their price.":"Court published. Players can now book it.")},editorMode==="edit"?["edit",c]:["publish",{listing:v,details:c}])}/></>}
 {page==="owner"&&(!supabase||user)&&<><div className="heading"><div><div className="over dark">VENUE OWNER</div><h1>Venue calendar</h1></div><button className="primary" onClick={async()=>{
   if(supabase&&user?.user_metadata.role!=="owner"){
     const {error}=await supabase.auth.updateUser({data:{role:"owner"}});
     if(error){say(error.message);return}
     const {error:refreshError}=await supabase.auth.refreshSession();
     if(refreshError){say(refreshError.message);return}
   }
   go("editor")
 }}>+ List a venue</button></div>{venue?.owned&&court&&<>
 <div className="panel filterfields"><label>My venues<select value={venue.id} onChange={e=>{venueSet(e.target.value);courtSet("")}}>{s.venues.filter(v=>v.owned).map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></label><label>Court<select value={court.id} onChange={e=>courtSet(e.target.value)}>{venue.courts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>{dateField}<button onClick={()=>{venueSet(venue.id);go("editor");setEditorMode("add")}}>+ Add court</button><button onClick={()=>{venueSet(venue.id);courtSet(court.id);go("editor");setEditorMode("edit")}}>Edit court</button></div>
 <section className="panel"><h2>{court.name}</h2><p>{money(court.price)} / hour · Select an available hour to block it.</p><div className="slots">{hours(court).map(h=><button disabled={!free(s,court,date,h)} key={h} onClick={()=>update(d=>{if(!free(d,court,date,h))throw Error("This hour is unavailable.");d.bookings.push({id:crypto.randomUUID(),venue:venue.id,court:court.id,date,h,price:0,mine:false,name:"",phone:"",status:"block",expires:0})},undefined,["block",{id:crypto.randomUUID(),venue:venue.id,court:court.id,date,h}])}>{hour(h)}</button>)}</div></section>
 <div className="heading"><h2>Calendar entries</h2><span>{stripeTest&&supabase?"Stripe test total":"Simulated total"} · {money(s.bookings.filter(b=>b.venue===venue.id&&b.status==="paid"&&(b.paymentProvider==="stripe_test")===!!(stripeTest&&supabase)).reduce((a,b)=>a+b.price,0))}</span></div>{records(s.bookings.filter(b=>b.id&&b.court===court.id&&b.date===date&&b.status!=="expired"),true)}</>}</>}
 {page==="detail"&&venue&&court&&<><button onClick={()=>go("browse")}>← Find courts</button><div className="heading"><div><div className="over dark">{venue.area} · {venue.city}</div><h1>{venue.name}</h1><p>{venue.amenities.join(" · ")}</p></div></div><div className="panel"><div className="filterfields"><label>Court<select value={court.id} onChange={e=>{courtSet(e.target.value);pick(null)}}>{venue.courts.map(c=><option key={c.id} value={c.id}>{c.name} · {money(c.price)}</option>)}</select></label>{dateField}</div><h2>Choose an hour</h2><p>{court.setting} · {money(court.price)} per hour · Indian Standard Time</p><div className="slots">{hours(court).map(h=><button key={h} disabled={!free(s,court,date,h)} className={slot===h?"chosen":""} onClick={()=>pick(h)}>{hour(h)}</button>)}</div></div>
 {slot!==null&&<form className="panel form" onSubmit={e=>{e.preventDefault();if(supabase&&!user){setAuthTarget("detail");setAuthMode("signin");view("account");say("Sign in to continue with your selected hour.");return}const f=new FormData(e.currentTarget);update(d=>{if(!free(d,court,date,slot))throw Error("Someone took this hour. Choose another slot.");d.bookings.push({id:"BK-"+crypto.randomUUID().toUpperCase(),venue:vid,court:court.id,date,h:slot,price:court.price,name:String(f.get("name")).trim(),phone:String(f.get("phone")),mine:true,status:"hold",expires:Math.min(Date.now()+300000,start(date,slot))})},()=>go("bookings"),["hold",{id:"BK-"+crypto.randomUUID().toUpperCase(),venue:vid,court:court.id,date,h:slot,price:court.price,name:String(f.get("name")).trim(),phone:String(f.get("phone"))}])}}>
 <h2>Review your booking</h2><p className="wide">{court.name} · {date} · {hour(slot)} – {hour(slot+1)} IST<br/>Total {money(court.price)}. {stripeTest&&supabase?"Stripe test payments use test cards.":"Cancel before the start for a full simulated refund."}</p><label>Player name<input name="name" required placeholder="Demo Player"/></label><label>Mobile number<input name="phone" type="tel" pattern="[0-9]{10}" required placeholder="10 demo digits"/></label><button className="primary">Hold slot and continue <ArrowRight size={16}/></button></form>}</>}
 {page==="bookings"&&(!supabase||user)&&<><div className="over dark">PLAYER PORTAL</div><h1>My bookings</h1><p>{stripeTest&&supabase?"Stripe sandbox · No money is collected.":"Simulated payments · No money is collected."}</p>{records(s.bookings.filter(b=>b.mine))}</>}
 </>}</main><footer><span><i/> {supabase?(stripeTest?"Shared workshop database · Stripe sandbox":"Shared workshop database · Simulated payments"):"Local demo · Fictional venues and simulated payments"}</span>{!supabase&&<button onClick={()=>{if(confirm("Reset this browser’s demo venues and bookings?"))update(d=>Object.assign(d,seed()),()=>{go("browse");filter("All sports");citySet("");areaSet("");dateSet(day(1))})}}>Reset demo</button>}</footer></>
}
