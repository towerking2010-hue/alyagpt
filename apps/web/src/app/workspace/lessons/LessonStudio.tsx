"use client";
import {useEffect,useState} from "react";
type Slide={heading:string;body:string;keyPoint:string;visual:string;narration:string;checkQuestion:string;answer:string};
type Lesson={id:string;title:string;summary:string;topic:string;language:string;level:string;slides:Slide[];createdAt:string;format:string};
const STORE="alya.lessons.v1";
const makeId=()=>crypto.randomUUID();
export default function LessonStudio(){
 const [topic,setTopic]=useState("Photosynthesis");const [language,setLanguage]=useState("English");const [level,setLevel]=useState("School student");const [duration,setDuration]=useState("6");const [provider,setProvider]=useState<any>(null);
 const [lessons,setLessons]=useState<Lesson[]>([]);const [lesson,setLesson]=useState<Lesson|null>(null);const [slide,setSlide]=useState(0);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");const [playing,setPlaying]=useState(false);const [dark,setDark]=useState(true);const [answerOpen,setAnswerOpen]=useState(false);
 useEffect(()=>{let alive=true;async function load(){try{const raw=JSON.parse(localStorage.getItem(STORE)||"[]");if(Array.isArray(raw)&&alive)setLessons(raw);const p=localStorage.getItem("alya.provider.v1")||sessionStorage.getItem("alya.provider.v1");if(p&&alive)setProvider(JSON.parse(p));const prefs=JSON.parse(localStorage.getItem("alya.study.v1")||"{}");if(alive)setDark(prefs.dark!==false);}catch{}try{const response=await fetch("/api/library",{cache:"no-store"});if(response.ok){const data=await response.json();const remote=(Array.isArray(data.sets)?data.sets:[]).filter((row:any)=>row.kind==="lesson"&&row.content&&Array.isArray(row.content.slides)).map((row:any)=>({...row.content,id:row.id,title:row.title,topic:row.source_text||row.content.topic||""}));if(alive&&remote.length){setLessons(local=>{const map=new Map<string,Lesson>();for(const item of local)map.set(item.id,item);for(const item of remote)map.set(item.id,item);return [...map.values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));});}}}catch{} }void load();return()=>{alive=false}},[]);
 useEffect(()=>{try{localStorage.setItem(STORE,JSON.stringify(lessons.slice(0,40)));}catch{}},[lessons]);
 useEffect(()=>()=>{if("speechSynthesis"in window)window.speechSynthesis.cancel();},[]);
 const stop=()=>{if("speechSynthesis"in window)window.speechSynthesis.cancel();setPlaying(false);};
 async function generate(){
  if(!topic.trim()||busy)return;stop();setBusy(true);setNotice("");
  try{const response=await fetch("/api/lessons",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic:topic.trim(),language,level,duration:Number(duration),provider})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Lesson generation failed.");
   const made:Lesson={...data.lesson,id:makeId()};setLessons(v=>[made,...v]);setLesson(made);setSlide(0);setAnswerOpen(false);setNotice("Lesson created and saved on this device.");
   const cloud=await fetch("/api/library",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({studySets:[{id:made.id,kind:"lesson",title:made.title,topic:made.topic,content:{...made},createdAt:made.createdAt}]})});
   if(cloud.ok)setNotice("Lesson created and synced to your Alya account.");else if(cloud.status===401)setNotice("Lesson saved on this device. Sign in to sync it across devices.");else setNotice("Lesson saved on this device; cloud sync could not be completed.");
  }catch(e){setNotice(e instanceof Error?e.message:"Could not generate lesson.");}finally{setBusy(false);}
 }
 function say(index:number){
  if(!lesson||!("speechSynthesis"in window)){setNotice("Speech playback is not supported in this browser.");return;}
  window.speechSynthesis.cancel();const current=lesson.slides[index];const utterance=new SpeechSynthesisUtterance(current.narration||current.body);utterance.lang=({"English":"en-US","Sinhala":"si-LK","Tamil":"ta-LK","Japanese":"ja-JP","Spanish":"es-ES","French":"fr-FR","German":"de-DE","Hindi":"hi-IN"} as Record<string,string>)[lesson.language]||"en-US";utterance.rate=0.94;
  utterance.onend=()=>{if(index<lesson.slides.length-1){setSlide(index+1);setTimeout(()=>say(index+1),350);}else setPlaying(false);};utterance.onerror=()=>setPlaying(false);setPlaying(true);window.speechSynthesis.speak(utterance);
 }
 function play(){if(!lesson)return;const synth=window.speechSynthesis;if(synth.paused){synth.resume();setPlaying(true);return;}if(synth.speaking){synth.pause();setPlaying(false);return;}say(slide);}
 function choose(item:Lesson){stop();setLesson(item);setSlide(0);setAnswerOpen(false);}
 const current=lesson?.slides[slide];
 return <div className={"lessonStudio "+(dark?"dark":"light")}>
  <div className="lessonIntro"><div className="lessonEyebrow">ALYA · LESSON STUDIO</div><h2>Learn it, not just watch it.</h2><p>Create a structured lesson from a topic or your own study notes. Alya builds teaching slides, examples, knowledge checks and spoken narration.</p></div>
  <div className="lessonGrid">
   <section className="lessonPanel lessonGenerator"><h3>Create a lesson</h3><label>Topic or study material<textarea value={topic} onChange={e=>setTopic(e.target.value)} rows={4} placeholder="What should Alya teach?"/></label><div className="lessonFields"><label>Language<select value={language} onChange={e=>setLanguage(e.target.value)}>{["English","Sinhala","Tamil","Japanese","Spanish","French","German","Hindi"].map(x=><option key={x}>{x}</option>)}</select></label><label>Level<select value={level} onChange={e=>setLevel(e.target.value)}>{["Beginner","School student","University","Advanced"].map(x=><option key={x}>{x}</option>)}</select></label><label>Length<select value={duration} onChange={e=>setDuration(e.target.value)}><option value="3">3 min</option><option value="6">6 min</option><option value="10">10 min</option><option value="15">15 min</option></select></label></div><button className="lessonPrimary" disabled={busy||!topic.trim()} onClick={()=>void generate()}>{busy?"Alya is preparing your lesson…":"✦ Generate lesson"}</button><small className="lessonHint">Uses the provider configured in Account settings. Your provider may apply its own usage limits or charges.</small>{notice&&<p className="lessonNotice" role="status">{notice}</p>}</section>
   <section className="lessonPanel lessonLibrary"><div className="lessonLibraryHead"><h3>Saved lessons</h3><span>{lessons.length}</span></div>{lessons.length?lessons.map(item=><button className={"lessonSaved "+(lesson?.id===item.id?"active":"")} key={item.id} onClick={()=>choose(item)}><b>{item.title}</b><small>{item.slides.length} slides · {item.language} · {new Date(item.createdAt).toLocaleDateString()}</small></button>):<div className="lessonEmpty">Your generated lessons will appear here. Create one to get started.</div>}</section>
  </div>
  {lesson&&current&&<section className="lessonPlayer">
   <div className="lessonPlayerTop"><div><div className="lessonEyebrow">YOUR LESSON</div><h3>{lesson.title}</h3><p>{lesson.summary}</p></div><button onClick={stop}>Stop narration</button></div>
   <div className="lessonProgress"><span>Slide {slide+1} of {lesson.slides.length}</span><div><i style={{width:((slide+1)/lesson.slides.length*100)+"%"}}/></div></div>
   <article className="lessonSlide"><div className="lessonSlideIndex">LESSON {String(slide+1).padStart(2,"0")}</div><h2>{current.heading}</h2><p className="lessonBody">{current.body}</p>{current.visual&&<div className="lessonVisual"><b>Visual guide</b><p>{current.visual}</p></div>}{current.keyPoint&&<div className="lessonKeyPoint"><b>Remember this</b><p>{current.keyPoint}</p></div>}{current.checkQuestion&&<div className="lessonCheck"><b>Quick check</b><p>{current.checkQuestion}</p><button onClick={()=>setAnswerOpen(v=>!v)}>{answerOpen?"Hide answer":"Reveal answer"}</button>{answerOpen&&<p className="lessonAnswer">{current.answer}</p>}</div>}</article>
   <div className="lessonControls"><button disabled={slide===0} onClick={()=>{stop();setSlide(v=>Math.max(0,v-1));setAnswerOpen(false);}}>← Previous</button><button className="lessonPlay" onClick={play}>{playing?"Pause narration":window.speechSynthesis?.paused?"Resume narration":"▶ Play narration"}</button><button disabled={slide===lesson.slides.length-1} onClick={()=>{stop();setSlide(v=>Math.min(lesson.slides.length-1,v+1));setAnswerOpen(false);}}>Next →</button></div>
   <p className="lessonDisclosure">This is an AI-generated narrated slide lesson using your browser's speech engine, not a rendered MP4 video. Slides and lesson content are saved; voice availability depends on your device and selected language.</p>
  </section>}
 </div>;
}
