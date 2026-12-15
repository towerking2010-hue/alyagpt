"use client";
import {useEffect,useMemo,useState} from "react";
import {useParams} from "next/navigation";
type Goal={id:string;title:string;done:boolean;created:string};
type SavedNote={id:string;title:string;body:string};
type SavedSet={id:string;kind:string;title:string;topic?:string;createdAt:string};
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const titles:Record<string,{eyebrow:string;title:string;desc:string}>={
 library:{eyebrow:"YOUR STUDY SPACE",title:"Your learning library",desc:"Keep your notes, quizzes and flashcard decks together."},
 planner:{eyebrow:"MAKE A PLAN",title:"A study plan that feels doable.",desc:"Set small goals, make time to focus, and keep your momentum."},
 progress:{eyebrow:"YOUR JOURNEY",title:"Progress you can actually see.",desc:"A clear snapshot of the work saved in this study space."},
 lessons:{eyebrow:"LESSON STUDIO",title:"Video lessons",desc:"A home for lesson creation and saved replays."}
};
export default function WorkspaceSection(){
 const params=useParams<{section:string}>();const section=String(params.section||"library");
 const [goals,setGoals]=useState<Goal[]>([]),[goal,setGoal]=useState(""),[notes,setNotes]=useState<SavedNote[]>([]),[sets,setSets]=useState<SavedSet[]>([]),[chatCount,setChatCount]=useState(0),[minutes,setMinutes]=useState(25),[seconds,setSeconds]=useState(0),[running,setRunning]=useState(false),[doneSessions,setDoneSessions]=useState(0),[loaded,setLoaded]=useState(false);
 useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem("alya.study.v1")||"{}");setNotes(Array.isArray(raw.notes)?raw.notes:[]);setChatCount(Array.isArray(raw.chats)?raw.chats.length:0);const p=JSON.parse(localStorage.getItem("alya.practice.v1")||"[]");setSets(Array.isArray(p)?p:[]);const saved=JSON.parse(localStorage.getItem("alya.planner.v1")||"{}");setGoals(Array.isArray(saved.goals)?saved.goals:[]);setDoneSessions(Number(saved.doneSessions)||0);}catch{}setLoaded(true)},[]);
 useEffect(()=>{if(loaded)localStorage.setItem("alya.planner.v1",JSON.stringify({goals,doneSessions}));},[goals,doneSessions,loaded]);
 useEffect(()=>{if(!running)return;const timer=setInterval(()=>{setSeconds(s=>{if(s>0)return s-1;if(minutes>0){setMinutes(m=>m-1);return 59;}setRunning(false);setDoneSessions(n=>n+1);return 0;});},1000);return()=>clearInterval(timer)},[running,minutes]);
 const meta=titles[section]||titles.library;const complete=goals.filter(g=>g.done).length;
 const addGoal=()=>{if(!goal.trim())return;setGoals(v=>[{id:uid(),title:goal.trim(),done:false,created:new Date().toISOString()},...v]);setGoal("");};
 const card={background:"var(--panel)",border:"1px solid var(--line)",borderRadius:18,padding:20} as const;
 const button={border:"1px solid var(--line)",background:"var(--panel2)",color:"var(--text)",borderRadius:11,padding:"10px 14px",fontWeight:600,cursor:"pointer"} as const;
 return <main className="workspacePage" style={{minHeight:"100dvh",background:"var(--bg)",color:"var(--text)",padding:"0 clamp(18px,5vw,64px) 60px"}}>
  <header style={{height:66,display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid var(--line)",marginBottom:34}}>
   <a href="/" style={{color:"var(--text)",textDecoration:"none",fontWeight:700}}>← Alya Study Club</a><span style={{color:"var(--muted)",fontSize:12}}>STUDY WORKSPACE</span>
  </header>
  <section style={{maxWidth:1000,margin:"0 auto"}}>
   <div style={{color:"var(--muted)",fontSize:11,letterSpacing:2,fontWeight:700}}>{meta.eyebrow}</div>
   <h1 style={{fontSize:"clamp(30px,5vw,46px)",letterSpacing:-1.5,margin:"12px 0"}}>{meta.title}</h1>
   <p style={{color:"var(--muted)",fontSize:15,margin:"0 0 30px"}}>{meta.desc}</p>
   {section==="library"&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:14}}>
    <section style={card}><h2 style={{fontSize:18,marginTop:0}}>Notes <small style={{color:"var(--muted)",fontSize:12}}>· {notes.length}</small></h2>{notes.length?notes.map(n=><article key={n.id} style={{borderTop:"1px solid var(--line)",padding:"12px 0"}}><b>{n.title}</b><p style={{color:"var(--muted)",fontSize:13,whiteSpace:"pre-wrap"}}>{n.body}</p></article>):<p style={{color:"var(--muted)",fontSize:13}}>Your saved notes will appear here. Save an Alya explanation or create a note from the Notes panel.</p>}<a href="/" style={{color:"var(--text)",fontSize:13}}>Open chat and notes →</a></section>
    <section style={card}><h2 style={{fontSize:18,marginTop:0}}>Quizzes & flashcards <small style={{color:"var(--muted)",fontSize:12}}>· {sets.length}</small></h2>{sets.length?sets.map(s=><article key={s.id} style={{borderTop:"1px solid var(--line)",padding:"12px 0"}}><b>{s.title}</b><p style={{color:"var(--muted)",fontSize:12}}>{s.kind==="quiz"?"Quiz":"Flashcards"} · {s.topic||"Saved study set"}</p></article>):<p style={{color:"var(--muted)",fontSize:13}}>Create a quiz or flashcard deck in the Practice Lab to build your library.</p>}<a href="/practice" style={{color:"var(--text)",fontSize:13}}>Open Practice Lab →</a></section>
   </div>}
   {section==="planner"&&<div style={{display:"grid",gridTemplateColumns:"minmax(0,1.4fr) minmax(250px,.8fr)",gap:16}}>
    <section style={card}><h2 style={{marginTop:0,fontSize:19}}>Study goals</h2><form onSubmit={e=>{e.preventDefault();addGoal()}} style={{display:"flex",gap:8,marginBottom:18}}><input value={goal} onChange={e=>setGoal(e.target.value)} placeholder="e.g. Revise algebra for 20 minutes" style={{flex:1,minWidth:0,padding:12,borderRadius:10,border:"1px solid var(--line)",background:"var(--bg)",color:"var(--text)"}}/><button style={button}>Add</button></form>{goals.length?goals.map(g=><div key={g.id} style={{display:"flex",gap:10,alignItems:"center",padding:"13px 0",borderTop:"1px solid var(--line)"}}><input type="checkbox" checked={g.done} onChange={e=>setGoals(v=>v.map(x=>x.id===g.id?{...x,done:e.target.checked}:x))}/><span style={{flex:1,textDecoration:g.done?"line-through":"none",color:g.done?"var(--muted)":"var(--text)"}}>{g.title}</span><button aria-label="Delete goal" onClick={()=>setGoals(v=>v.filter(x=>x.id!==g.id))} style={{...button,padding:"5px 9px"}}>×</button></div>):<p style={{color:"var(--muted)",fontSize:13}}>No goals yet. Add one small, specific task to get started.</p>}</section>
    <section style={card}><h2 style={{marginTop:0,fontSize:19}}>Focus timer</h2><div style={{fontSize:48,fontWeight:700,letterSpacing:-2,textAlign:"center",padding:"24px 0"}}>{String(minutes).padStart(2,"0")}:{String(seconds).padStart(2,"0")}</div><div style={{display:"flex",gap:8,justifyContent:"center"}}><button style={button} onClick={()=>setRunning(v=>!v)}>{running?"Pause":"Start focus"}</button><button style={button} onClick={()=>{setRunning(false);setMinutes(25);setSeconds(0)}}>Reset</button></div><p style={{color:"var(--muted)",fontSize:12,textAlign:"center"}}>Completed focus sessions: {doneSessions}</p></section>
   </div>}
   {section==="progress"&&<><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:16}}>{[{label:"Conversations",value:chatCount},{label:"Saved notes",value:notes.length},{label:"Study sets",value:sets.length},{label:"Goals completed",value:complete+"/"+goals.length},{label:"Focus sessions",value:doneSessions}].map(x=><div key={x.label} style={card}><div style={{color:"var(--muted)",fontSize:12}}>{x.label}</div><div style={{fontSize:32,fontWeight:700,marginTop:10}}>{x.value}</div></div>)}</div><section style={card}><h2 style={{marginTop:0}}>Your next steps</h2><p style={{color:"var(--muted)",fontSize:13}}>These counts come from study activity saved on this device. Cross-device analytics, mastery estimates, streaks and automatic weak-topic detection are not connected yet.</p><a href="/workspace/planner" style={{color:"var(--text)"}}>Set a study goal →</a></section></>}
   {section==="lessons"&&<section style={card}><div style={{fontSize:42,marginBottom:12}}>▻</div><h2 style={{marginTop:0}}>Lesson library</h2><p style={{color:"var(--muted)",lineHeight:1.7}}>The lesson area is reserved for generated lessons, transcripts, captions and saved replays. Those video-generation and playback services are not connected in this build, so I won't show fake videos or pretend this feature is ready.</p><div style={{border:"1px dashed var(--line)",borderRadius:14,padding:18,color:"var(--muted)",fontSize:13}}>Coming next: lesson script generation, visual slides, narration, captions and replay storage — using a provider with a genuinely free path.</div></section>}
   <div style={{marginTop:24}}><a href="/" style={{color:"var(--muted)",fontSize:13}}>← Back to Alya chat</a></div>
  </section>
 </main>;
}
