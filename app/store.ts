import venues from "../data/venues.json";
import samples from "../data/sample-bookings.json";

export const brand = "PlaySlot";
export const key = "tn-courts-demo-v1";
export const money = (paise: number) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2,minimumFractionDigits:0}).format(paise/100);
export const day = (offset=0) => new Date(Date.now()+19800000+offset*86400000).toISOString().slice(0,10);
export const start = (date:string,h:number) => Date.parse(date+"T"+String(h).padStart(2,"0")+":00:00+05:30");
export const hour = (h:number) => (h%12||12)+":00 "+(h<12?"AM":"PM");
export type Court = {id:string,name:string,sport:string,setting:string,price:number,open:number,close:number,blocked:number[],image:string};
export type Venue = {id:string,name:string,city:string,area:string,address:string,contact:string,map:string,notes:string,amenities:string[],photo:string,owned:boolean,courts:Court[]};
export type Booking = {id:string,venue:string,court:string,date:string,h:number,price:number,name:string,phone:string,mine:boolean,status:"hold"|"paid"|"refunded"|"expired"|"block",expires:number,paymentProvider?:"simulated"|"stripe_test",refundStatus?:"requested"|"pending"|"succeeded"|"failed"|null};
export type State = {venues:Venue[], bookings:Booking[]};
export function seed():State {
 const list=venues.map((v,i)=>({...v,owned:i===0,address:v.area+", "+v.city,contact:"",notes:"",map:"",photo:"",courts:v.courts.map((c,j)=>({...c,name:c.sport+" Court "+(j+1),price:c.weekdayPaise,open:Number(v.opensIST.slice(0,2)),close:Number(v.closesIST.slice(0,2)),blocked:c.blockedHoursIST}))}));
 return {venues:list,bookings:samples.map(s=>{
 const v=list.find(v=>v.courts.some(c=>c.id===s.courtId))!;
 return {id:s.reference,venue:v.id,court:s.courtId,date:day(s.dayOffset),h:s.hourIST,price:v.courts.find(c=>c.id===s.courtId)!.price,name:s.playerAlias,phone:"",mine:false,status:"paid",expires:0};
 })};
}
export function read():State {
 const saved=localStorage.getItem(key);
 const state:State=saved?JSON.parse(saved):seed();
 for(const b of state.bookings) if(b.status==="hold" && b.expires<=Date.now()) b.status="expired";
 return state;
}
export async function change(fn:(s:State)=>void) {
 return navigator.locks.request(key,()=>{const s=read();fn(s);localStorage.setItem(key,JSON.stringify(s));return s});
}
export function free(s:State,c:Court,date:string,h:number) {
 return h>=c.open && h<c.close && start(date,h)>Date.now() && !c.blocked.includes(h) && !s.bookings.some(b=>b.court===c.id && b.date===date && b.h===h && ["hold","paid","block"].includes(b.status));
}
export const hours=(c:Court)=>Array.from({length:c.close-c.open},(_,i)=>i+c.open);
