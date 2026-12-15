"use client";
import {useEffect,useMemo,useState} from "react";
type Card={front:string;back:string};
type Deck={id:string;kind:string;title:string;cards?:Card[]};
type Schedule={dueAt:string;interval:number;repetitions:number;ease:number;lastReviewed?:string};
type ReviewCard={key:string;deckId:string;deckTitle:string;index:number;front:string;back:string};
const STORE="alya.srs.v1";
const day=86400000;
export default function ReviewPage(){
 const [dark,setDark]=useState(true),[cards,setCards]=useState<ReviewCard[]>([]),[schedule,setSchedule]=useState<Record<string,Schedule>>({}),[current,setCurrent]=useState(0),[revealed,setRevealed]=useState(false),[loaded,setLoaded]=useState(false),[reviewed,setReviewed]=useState(0);
 useEffect(()=>{try{const prefs=JSON.parse(localStorage.getItem("alya.study.v1")||"{}");setDark(prefs.dark!==false);const decks=JSON.parse(localStorage.getItem("alya.practice.v1")||"[]") as Deck[];const saved=JSON.parse(localStorage.getItem(STORE)||"{}");setSchedule(saved&&typeof saved==="object"?saved:{});setCards((Array.isArray(decks)?decks:[]).filter(d=>d.kind==="flashcards"&&Array.isArray(d.cards)).flatMap(d=>(d.cards||[]).map((c,i)=>({key:d.id+":"+i,deckId:d.id,deckTitle:d.title,index:i,front:c.front,back:c.back}))));}catch{setCards([])}finally{setLoaded(true)}},[]);
 useEffect(()=>{if(loaded)try{localStorage.setItem(STORE,JSON.stringify(schedule))}catch{}},[schedule,loaded]);
 const due=useMemo(()=>cards.filter(c=>!schedule[c.key]||new Date(schedule[c.key].dueAt).getTime()<=Date.now()),[cards,schedule]);
 const active=due[Math.min(current,Math.max(0,due.length-1))];
 function rate(kind:"again"|"hard"|"good"|"easy"){
  if(!active)return;
  const old=schedule[active.key]||{dueAt:new Date().toISOString(),interval:0,repetitions:0,ease:2.5};
  let interval=old.interval,repetitions=old.repetitions,ease=old.ease;
  if(kind==="again"){interval=10/1440;repetitions=0;ease=Math.max(1.3,ease-.2);}
  if(kind==="hard"){interval=Math.max(1,interval?interval*1.2:1);repetitions+=1;ease=Math.max(1.3,ease-.15);}
  if(kind==="good"){interval=repetitions===0?1:repetitions===1?3:Math.max(1,interval*ease);repetitions+=1;}
  if(kind==="easy"){interval=Math.max(4,interval?interval*ease*1.3:4);repetitions+=1;ease=Math.min(3.2,ease+.15);}
  setSchedule(v=>({...v,[active.key]:{interval,repetitions,ease,dueAt:new Date(Date.now()+interval*day).toISOString(),lastReviewed:new Date().toISOString()}}));
  setReviewed(v=>v+1);setRevealed(false);
  if(current>=due.length-1)setCurrent(0);
 }
 const dueNow=due.length;
 return <main className={"reviewPage "+(dark?"dark":"light")}><header><a href="/">← Alya Study</a><div><b>SPACED REPETITION</b><small>Remember more with short daily reviews</small></div><button onClick={()=>{setDark(v=>!v);try{const p=JSON.parse(localStorage.getItem("alya.study.v1")||"{}");p.dark=!dark;localStorage.setItem("alya.study.v1",JSON.stringify(p))}catch{}}}>{dark?"Light":"Dark"}</button></header>
 <section className="reviewMain"><div className="reviewEyebrow">YOUR DAILY REVIEW</div><h1>Make it stick.</h1><p className="reviewLead">Review cards when they're due. Alya spaces them out as you remember them.</p>
 <div className="reviewStats"><div><strong>{dueNow}</strong><span>Due now</span></div><div><strong>{reviewed}</strong><span>Reviewed this session</span></div><div><strong>{cards.length}</strong><span>Total cards</span></div></div>
 {!loaded?<p>Loading your cards…</p>:!cards.length?<div className="reviewEmpty"><h2>No flashcards yet</h2><p>Create a flashcard deck in Practice Lab. Your cards will appear here automatically.</p><a href="/practice">Create flashcards →</a></div>:!dueNow?<div className="reviewEmpty"><h2>You're all caught up ✨</h2><p>There are no cards due right now. Come back later for your next review.</p><a href="/practice">Make another deck →</a></div>:active?<><div className="reviewProgress"><span>{current+1} of {dueNow} due</span><span>{active.deckTitle}</span></div><button className={"reviewCard "+(revealed?"revealed":"")} onClick={()=>setRevealed(v=>!v)}><span>{revealed?"ANSWER":"QUESTION"}</span><strong>{revealed?active.back:active.front}</strong><small>{revealed?"Choose how well you remembered":"Tap to reveal the answer"}</small></button>{revealed?<div className="reviewRatings"><button onClick={()=>rate("again")}><b>Again</b><small>10 min</small></button><button onClick={()=>rate("hard")}><b>Hard</b><small>1 day</small></button><button onClick={()=>rate("good")}><b>Good</b><small>Next interval</small></button><button onClick={()=>rate("easy")}><b>Easy</b><small>Longer interval</small></button></div>:<button className="revealReview" onClick={()=>setRevealed(true)}>Show answer</button>}</>:null}
 <p className="reviewFootnote">Your review schedule is saved on this device. Cross-device scheduling sync is not connected yet.</p></section></main>;
}
