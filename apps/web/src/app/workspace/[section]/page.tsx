"use client";
import {useEffect,useMemo,useState} from "react";
import LessonStudio from "../lessons/LessonStudio";
import {useParams} from "next/navigation";
type Goal={id:string;title:string;done:boolean;created:string};
type SavedNote={id:string;title:string;body:string};
type SavedSet={id:string;kind:string;title:string;topic?:string;createdAt:string};
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const titles:Record<string,{eyebrow:string;title:string;desc:string}>={
 library:{eyebrow:"YOUR STUDY SPACE",title:"Your learning library",desc:"Keep your notes, quizzes and flashcard decks together."},
 planner:{eyebrow:"MAKE A PLAN",title:"A study plan that feels doable.",desc:"Set small goals, make time to focus, and keep your momentum."},
 progress:{eyebrow:"YOUR JOURNEY",title:"Progress you can actually see.",desc:"A clear snapshot of the work saved in this study space."},
 lessons:{eyebrow:"LESSON STUDIO",title:"Lesson Studio",desc:"Create narrated slide lessons and keep them in your study library."},
 courses:{eyebrow:"CURATED LEARNING",title:"Explore courses",desc:"Follow structured subject guides, one clear lesson at a time. Course progress is saved on this device."}
};

const courses=[
 {id:"algebra-foundations",subject:"Mathematics",level:"Beginner",title:"Algebra Foundations",description:"Build confidence with symbols, expressions, equations and graphs.",modules:[
  {title:"Getting started with algebra",lessons:[["Variables and expressions","Understand variables, constants and how expressions represent quantities."],["Simplifying expressions","Combine like terms and use the distributive property."]]},
  {title:"Equations and inequalities",lessons:[["One-step and two-step equations","Solve equations while keeping both sides balanced."],["Inequalities on a number line","Solve and represent simple inequalities."]]},
  {title:"Graphs and patterns",lessons:[["Coordinates and the Cartesian plane","Plot ordered pairs and read coordinates."],["Linear relationships","Connect tables, equations and straight-line graphs."]]}
 ]},
 {id:"physics-motion",subject:"Physics",level:"School",title:"Motion and Forces",description:"Explore motion, forces, Newton's laws and everyday mechanics.",modules:[
  {title:"Describing motion",lessons:[["Distance, displacement and speed","Distinguish scalar and vector quantities and calculate average speed."],["Velocity and acceleration","Interpret changes in velocity and acceleration."]]},
  {title:"Forces",lessons:[["Balanced and unbalanced forces","Use force diagrams to explain changes in motion."],["Newton's three laws","Apply the laws of motion to familiar situations."]]},
  {title:"Work and energy",lessons:[["Work and power","Calculate work done and power in simple systems."],["Kinetic and potential energy","Explain energy transfers and conservation."]]}
 ]},
 {id:"chemistry-essentials",subject:"Chemistry",level:"School",title:"Chemistry Essentials",description:"Learn atomic structure, bonding, reactions and chemical calculations.",modules:[
  {title:"Matter and atoms",lessons:[["Elements, compounds and mixtures","Classify substances and distinguish physical mixtures from compounds."],["Inside the atom","Explore protons, neutrons, electrons and isotopes."]]},
  {title:"Chemical bonding",lessons:[["Ionic and covalent bonding","Explain how atoms form ions and share electrons."],["Writing chemical formulae","Use ion charges and valencies to write formulae."]]},
  {title:"Chemical reactions",lessons:[["Balancing equations","Conserve atoms when balancing reaction equations."],["Acids, bases and salts","Understand pH, neutralisation and salt formation."]]}
 ]},
 {id:"biology-cells",subject:"Biology",level:"School",title:"Cells and Life",description:"Understand cell structures, transport, genetics and ecosystems.",modules:[
  {title:"Cell biology",lessons:[["Animal and plant cells","Identify organelles and relate structures to their functions."],["Specialised cells","Explain how cell adaptations support specific roles."]]},
  {title:"Movement and energy",lessons:[["Diffusion and osmosis","Predict how substances move across membranes."],["Photosynthesis and respiration","Compare the processes that transfer energy in living things."]]},
  {title:"Inheritance",lessons:[["DNA, genes and chromosomes","Connect genetic information to inherited characteristics."],["Simple genetic crosses","Use Punnett squares to predict inheritance patterns."]]}
 ]},
 {id:"english-writing",subject:"English",level:"All levels",title:"Clear English Writing",description:"Strengthen grammar, paragraph structure, arguments and academic writing.",modules:[
  {title:"Strong sentences",lessons:[["Parts of speech and sentence structure","Build clear sentences with accurate grammar."],["Punctuation and clarity","Use punctuation to make meaning easier to follow."]]},
  {title:"Paragraphs and essays",lessons:[["Writing a focused paragraph","Develop one main idea with evidence and explanation."],["Planning an essay","Create a clear introduction, body and conclusion."]]},
  {title:"Academic communication",lessons:[["Summarising and paraphrasing","Restate ideas accurately in your own words."],["Using evidence and citations","Support claims and acknowledge source material."]]}
 ]}
];

export default function WorkspaceSection(){
 const params=useParams<{section:string}>();const section=String(params.section||"library");
 const [dark,setDark]=useState(true),[goals,setGoals]=useState<Goal[]>([]),[goal,setGoal]=useState(""),[notes,setNotes]=useState<SavedNote[]>([]),[sets,setSets]=useState<SavedSet[]>([]),[chatCount,setChatCount]=useState(0),[minutes,setMinutes]=useState(25),[seconds,setSeconds]=useState(0),[running,setRunning]=useState(false),[doneSessions,setDoneSessions]=useState(0),[loaded,setLoaded]=useState(false),[cloudReady,setCloudReady]=useState(false),[cloudEnabled,setCloudEnabled]=useState(false),[cloudStatus,setCloudStatus]=useState("Checking planner sync…"),[completedLessons,setCompletedLessons]=useState<string[]>([]),[coursesLoaded,setCoursesLoaded]=useState(false),[expandedCourse,setExpandedCourse]=useState("algebra-foundations");
 useEffect(()=>{let alive=true;async function load(){try{const raw=JSON.parse(localStorage.getItem("alya.study.v1")||"{}");if(alive)setDark(raw.dark!==false);setNotes(Array.isArray(raw.notes)?raw.notes:[]);setChatCount(Array.isArray(raw.chats)?raw.chats.length:0);const p=JSON.parse(localStorage.getItem("alya.practice.v1")||"[]");setSets(Array.isArray(p)?p:[]);const courseProgress=JSON.parse(localStorage.getItem("alya.courses.v1")||"[]");setCompletedLessons(Array.isArray(courseProgress)?courseProgress:[]);setCoursesLoaded(true);const saved=JSON.parse(localStorage.getItem("alya.planner.v1")||"{}");setGoals(Array.isArray(saved.goals)?saved.goals:[]);setDoneSessions(Number(saved.doneSessions)||0);}catch{}try{const response=await fetch("/api/planner",{cache:"no-store"});if(response.ok){const data=await response.json();if(alive){setCloudEnabled(true);setCloudStatus("Cloud planner sync connected.");if(data.planner){setGoals(Array.isArray(data.planner.goals)?data.planner.goals:[]);setDoneSessions(Number(data.planner.doneSessions)||0);if(Array.isArray(data.planner.completedLessons)){const remoteLessons=data.planner.completedLessons.filter((id:any)=>typeof id==="string").slice(0,5000);setCompletedLessons(current=>Array.from(new Set([...current,...remoteLessons])));}}}}else if(response.status===401){if(alive)setCloudStatus("Sign in to sync goals and focus sessions across devices.");}else if(alive)setCloudStatus("Cloud sync unavailable; this device copy remains available.");}catch{if(alive)setCloudStatus("Offline: planner is saved on this device.");}if(alive){setCloudReady(true);setLoaded(true);}}void load();return()=>{alive=false}},[]);
 useEffect(()=>{if(coursesLoaded)localStorage.setItem("alya.courses.v1",JSON.stringify(completedLessons));},[completedLessons,coursesLoaded]);
 useEffect(()=>{if(!loaded)return;localStorage.setItem("alya.planner.v1",JSON.stringify({goals,doneSessions}));if(cloudReady&&cloudEnabled){fetch("/api/planner",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({goals,doneSessions,completedLessons})}).then(r=>{if(r.ok)setCloudStatus("Goals and focus sessions synced to your account.");else setCloudStatus("Cloud save failed; this device copy is safe.");}).catch(()=>setCloudStatus("Cloud save failed; this device copy is safe."));}},[goals,doneSessions,completedLessons,loaded,cloudReady,cloudEnabled]);
 useEffect(()=>{if(!running)return;const timer=setInterval(()=>{setSeconds(s=>{if(s>0)return s-1;if(minutes>0){setMinutes(m=>m-1);return 59;}setRunning(false);setDoneSessions(n=>n+1);return 0;});},1000);return()=>clearInterval(timer)},[running,minutes]);
 const meta=titles[section]||titles.library;const complete=goals.filter(g=>g.done).length;
 const addGoal=()=>{if(!goal.trim())return;setGoals(v=>[{id:uid(),title:goal.trim(),done:false,created:new Date().toISOString()},...v]);setGoal("");};
 const card={background:"var(--panel)",border:"1px solid var(--line)",borderRadius:18,padding:20} as const;
 const button={border:"1px solid var(--line)",background:"var(--panel2)",color:"var(--text)",borderRadius:11,padding:"10px 14px",fontWeight:600,cursor:"pointer"} as const;
 return <main className={"workspacePage "+(dark?"dark":"light")} style={{minHeight:"100dvh",background:"var(--bg)",color:"var(--text)",padding:"0 clamp(18px,5vw,64px) 60px"}}>
  <header style={{height:66,display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid var(--line)",marginBottom:34}}>
   <a href="/" style={{color:"var(--text)",textDecoration:"none",fontWeight:700}}>← Alya Study Club</a><button onClick={()=>{setDark(v=>!v);try{const raw=JSON.parse(localStorage.getItem("alya.study.v1")||"{}");raw.dark=!dark;localStorage.setItem("alya.study.v1",JSON.stringify(raw));}catch{}}} style={{border:"1px solid var(--line)",background:"var(--panel)",color:"var(--text)",borderRadius:10,padding:"8px 11px",cursor:"pointer"}}>{dark?"Light mode":"Dark mode"}</button>
  </header>
  <section style={{maxWidth:1000,margin:"0 auto"}}>
   <div style={{color:"var(--muted)",fontSize:11,letterSpacing:2,fontWeight:700}}>{meta.eyebrow}</div>
   <h1 style={{fontSize:"clamp(30px,5vw,46px)",letterSpacing:-1.5,margin:"12px 0"}}>{meta.title}</h1>
   <p style={{color:"var(--muted)",fontSize:15,margin:"0 0 30px"}}>{meta.desc}</p>
   {section==="library"&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:14}}>
    <section style={card}><h2 style={{fontSize:18,marginTop:0}}>Notes <small style={{color:"var(--muted)",fontSize:12}}>· {notes.length}</small></h2>{notes.length?notes.map(n=><article key={n.id} style={{borderTop:"1px solid var(--line)",padding:"12px 0"}}><b>{n.title}</b><p style={{color:"var(--muted)",fontSize:13,whiteSpace:"pre-wrap"}}>{n.body}</p></article>):<p style={{color:"var(--muted)",fontSize:13}}>Your saved notes will appear here. Save an Alya explanation or create a note from the Notes panel.</p>}<a href="/" style={{color:"var(--text)",fontSize:13}}>Open chat and notes →</a></section>
    <section style={card}><h2 style={{fontSize:18,marginTop:0}}>Quizzes & flashcards <small style={{color:"var(--muted)",fontSize:12}}>· {sets.length}</small></h2>{sets.length?sets.map(s=><article key={s.id} style={{borderTop:"1px solid var(--line)",padding:"12px 0"}}><b>{s.title}</b><p style={{color:"var(--muted)",fontSize:12}}>{s.kind==="quiz"?"Quiz":s.kind==="lesson"?"Lesson":"Flashcards"} · {s.topic||"Saved study set"}</p></article>):<p style={{color:"var(--muted)",fontSize:13}}>Create a quiz or flashcard deck in the Practice Lab to build your library.</p>}<a href="/practice" style={{color:"var(--text)",fontSize:13}}>Open Practice Lab →</a><span style={{margin:"0 10px",color:"var(--muted)"}}>·</span><a href="/workspace/lessons" style={{color:"var(--text)",fontSize:13}}>Create a lesson →</a></section>
   </div>}
   {section==="planner"&&<div style={{display:"grid",gridTemplateColumns:"minmax(0,1.4fr) minmax(250px,.8fr)",gap:16}}>
    <section style={card}><h2 style={{marginTop:0,fontSize:19}}>Study goals</h2><p style={{color:"var(--muted)",fontSize:12}}>{cloudStatus}</p><form onSubmit={e=>{e.preventDefault();addGoal()}} style={{display:"flex",gap:8,marginBottom:18}}><input value={goal} onChange={e=>setGoal(e.target.value)} placeholder="e.g. Revise algebra for 20 minutes" style={{flex:1,minWidth:0,padding:12,borderRadius:10,border:"1px solid var(--line)",background:"var(--bg)",color:"var(--text)"}}/><button style={button}>Add</button></form>{goals.length?goals.map(g=><div key={g.id} style={{display:"flex",gap:10,alignItems:"center",padding:"13px 0",borderTop:"1px solid var(--line)"}}><input type="checkbox" checked={g.done} onChange={e=>setGoals(v=>v.map(x=>x.id===g.id?{...x,done:e.target.checked}:x))}/><span style={{flex:1,textDecoration:g.done?"line-through":"none",color:g.done?"var(--muted)":"var(--text)"}}>{g.title}</span><button aria-label="Delete goal" onClick={()=>setGoals(v=>v.filter(x=>x.id!==g.id))} style={{...button,padding:"5px 9px"}}>×</button></div>):<p style={{color:"var(--muted)",fontSize:13}}>No goals yet. Add one small, specific task to get started.</p>}</section>
    <section style={card}><h2 style={{marginTop:0,fontSize:19}}>Focus timer</h2><div style={{fontSize:48,fontWeight:700,letterSpacing:-2,textAlign:"center",padding:"24px 0"}}>{String(minutes).padStart(2,"0")}:{String(seconds).padStart(2,"0")}</div><div style={{display:"flex",gap:8,justifyContent:"center"}}><button style={button} onClick={()=>setRunning(v=>!v)}>{running?"Pause":"Start focus"}</button><button style={button} onClick={()=>{setRunning(false);setMinutes(25);setSeconds(0)}}>Reset</button></div><p style={{color:"var(--muted)",fontSize:12,textAlign:"center"}}>Completed focus sessions: {doneSessions}</p></section>
   </div>}
   {section==="progress"&&<><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:16}}>{[{label:"Conversations",value:chatCount},{label:"Saved notes",value:notes.length},{label:"Study sets",value:sets.length},{label:"Goals completed",value:complete+"/"+goals.length},{label:"Focus sessions",value:doneSessions}].map(x=><div key={x.label} style={card}><div style={{color:"var(--muted)",fontSize:12}}>{x.label}</div><div style={{fontSize:32,fontWeight:700,marginTop:10}}>{x.value}</div></div>)}</div><section style={card}><h2 style={{marginTop:0}}>Your next steps</h2><p style={{color:"var(--muted)",fontSize:13}}>These counts come from study activity saved on this device. Cross-device analytics, mastery estimates, streaks and automatic weak-topic detection are not connected yet.</p><a href="/workspace/planner" style={{color:"var(--text)"}}>Set a study goal →</a></section></>}

   {section==="courses"&&<div style={{display:"grid",gap:14}}>
    <section style={{...card,display:"flex",justifyContent:"space-between",gap:14,alignItems:"center",flexWrap:"wrap"}}>
     <div><b style={{fontSize:14}}>Your course progress</b><p style={{color:"var(--muted)",fontSize:12,marginBottom:0}}> {completedLessons.length} lessons completed across this device.</p></div>
     <a href="/workspace/lessons" style={{...button,textDecoration:"none"}}>Create an AI lesson ↗</a>
    </section>
    {courses.map(course=>{const total=course.modules.reduce((n,m)=>n+m.lessons.length,0);const done=course.modules.reduce((n,m)=>n+m.lessons.filter((lesson,i)=>completedLessons.includes(course.id+":"+m.title+":"+lesson[0])).length,0);const open=expandedCourse===course.id;return <section key={course.id} style={card}>
     <button onClick={()=>setExpandedCourse(open?"":course.id)} aria-expanded={open} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,width:"100%",border:0,padding:0,textAlign:"left",background:"transparent",color:"var(--text)",cursor:"pointer"}}>
      <span><small style={{color:"var(--muted)",letterSpacing:1.3,fontSize:10}}>{course.subject.toUpperCase()} · {course.level}</small><b style={{display:"block",fontSize:19,margin:"7px 0"}}>{course.title}</b><span style={{color:"var(--muted)",fontSize:13}}>{course.description}</span></span><span style={{fontSize:13,whiteSpace:"nowrap"}}>{done}/{total} <span aria-hidden="true">{open?"−":"＋"}</span></span>
     </button>
     <div style={{height:6,background:"var(--panel2)",borderRadius:9,overflow:"hidden",marginTop:15}}><div style={{height:"100%",width:(done/total*100)+"%",background:"var(--text)",borderRadius:9}}/></div>
     {open&&<div style={{marginTop:16,display:"grid",gap:12}}>{course.modules.map(module=><div key={module.title} style={{borderTop:"1px solid var(--line)",paddingTop:12}}><b style={{fontSize:13}}>{module.title}</b>{module.lessons.map(lesson=>{const id=course.id+":"+module.title+":"+lesson[0];const isDone=completedLessons.includes(id);return <article key={id} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"12px 0"}}>
      <input type="checkbox" checked={isDone} onChange={e=>setCompletedLessons(v=>e.target.checked?[...v,id]:v.filter(x=>x!==id))} aria-label={"Mark "+lesson[0]+" complete"} style={{marginTop:3}}/>
      <div style={{flex:1,minWidth:0}}><b style={{fontSize:12}}>{lesson[0]}</b><p style={{fontSize:12,color:"var(--muted)",lineHeight:1.6,margin:"4px 0 0"}}>{lesson[1]}</p></div>
      <a href={"/?topic="+encodeURIComponent("Teach me "+lesson[0]+" from the "+course.title+" course. "+lesson[1]+" Explain step by step, then give me a short practice question.")} style={{...button,textDecoration:"none",fontSize:11,whiteSpace:"nowrap",padding:"8px 10px"}}>Study with Alya</a>
     </article>})}</div>)}</div>}
    </section>})}
    <p style={{color:"var(--muted)",fontSize:11,lineHeight:1.6}}>These are original starter course outlines, not accredited qualifications. Lesson completion is stored locally on this device; account-wide course sync is not connected yet.</p>
   </div>}

   {section==="lessons"&&<LessonStudio/>}
   <div style={{marginTop:24}}><a href="/" style={{color:"var(--muted)",fontSize:13}}>← Back to Alya chat</a></div>
  </section>
 </main>;
}
