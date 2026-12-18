/* Remote Pilot Prep · professional course tools. All study data stays on-device. */
const PRO_VERSION='9.0';
const PRO_DATE='December 17, 2026';
const PRO_ISSUES='https://github.com/wdmarshall-gif/FAA-part-107/issues/new';
function pro(){if(!state.pro||typeof state.pro!=='object')state.pro={};const x=state.pro;x.bookmarks=x.bookmarks||{};x.lessonBookmarks=x.lessonBookmarks||{};x.notes=x.notes||{};x.lessonNotes=x.lessonNotes||{};x.reports=Array.isArray(x.reports)?x.reports:[];x.settings=x.settings||{theme:'system',font:'normal'};x.plan=x.plan||{};return x}
function proSave(){save()}
function goTop(){window.scrollTo(0,0)}
function todayKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function dateFor(key){return new Date(key+'T12:00:00')}
function daysUntil(key){if(!/^\d{4}-\d\d-\d\d$/.test(key||''))return null;return Math.round((dateFor(key)-dateFor(todayKey()))/86400000)}
function pageTop(title,back='Home',route='home'){return `<div class="pro-page-head"><button class="quiet" data-pro="${route}">← ${back}</button><h1>${esc(title)}</h1></div>`}
function proTile(page,title,desc){return `<button class="tooltile" data-pro="${page}"><strong>${esc(title)}</strong><span>${esc(desc)}</span><span class="tilearrow" aria-hidden="true">›</span></button>`}
function bindPro(root=app){root.querySelectorAll('[data-pro]').forEach(b=>b.onclick=()=>proNavigate(b.dataset.pro));root.querySelectorAll('[data-pro-lesson]').forEach(b=>b.onclick=()=>{let [d,p]=b.dataset.proLesson.split(':').map(Number);openProLesson(d,p,screen)})}
let proReturn=null;
function proNavigate(page){proReturn=null;const pages={quick:()=>begin('study','Quick 10',10),weak:showWeakAreas,mocks:()=>studyRoute('exam'),due:reviewDue,studyHome:()=>switchHome('study'),pilotHome:()=>switchHome('pilot'),resume, pilot:showPilot,night:showNight,recurrent:showRecurrent,plan:showPlan,orientation:showOrientation,diagnostic:showDiagnostic,library:showSaved,settings:showSettings,glossary:showGlossary,standards:showStandards,explorer:showExplorer,symbols:showSymbols,traffic:showTraffic,weatherVisual:showWeatherVisual,scenarios:showScenarios,report:showReports,about:showAbout};if(pages[page])pages[page]();else navigate(page)}
function openProLesson(d,p,from){proReturn=from; tutorialBack=null;showTutorialCard(d,p)}
function proBackFromLesson(){const dest=proReturn;proReturn=null;const routes={proPlan:showPlan,proStandards:showStandards,proSaved:showSaved,proGlossary:showGlossary,proExplorer:showExplorer,proSymbols:showSymbols,proTraffic:showTraffic,proWeather:showWeatherVisual,proScenario:showMission,proDiagnostic:showDiagnostic,results:showResults,progress:showProgress,home:showHome};(routes[dest]||showTutorialHome)()}
function lessonStats(key){const [d,p]=key.split(':').map(Number);const ids=TUTORIALS[d]?.cards[p]?.practiceIds||[];const first=ids.map(id=>state.stats[id]).filter(s=>s&&typeof s.lastFirst==='boolean');return {n:first.length,k:first.filter(s=>s.lastFirst).length,miss:first.filter(s=>!s.lastFirst||s.confidence==='guess'||s.confidence==='unsure').length}}
function suggestedLessons(n=4){const result=[];TUTORIALS.forEach((deck,d)=>deck.cards.forEach((c,p)=>{const key=d+':'+p,st=lessonStats(key),learned=tutorialState.learned[key]===true;let score=st.miss*4+(st.n?((st.n-st.k)/st.n)*6:0)+(!learned?2:0);if(!learned&&st.n===0)score+=0.3;if(pro().diagnostic?.areas?.[d]){const x=pro().diagnostic.areas[d];score+=(1-x.k/x.n)*3}if(!learned||st.miss)result.push({key,title:c.title,deck:deck.title,score,learned,st})}));return result.sort((a,b)=>b.score-a.score||+a.key.split(':')[1]- +b.key.split(':')[1]).slice(0,n)}
function lessonSuggestions(n=3){const qs=suggestedLessons(n);return qs.length?`<div class="pro-list">${qs.map(l=>`<button class="pro-list-button" data-pro-lesson="${l.key}"><span><strong>${esc(l.title)}</strong><small>${esc(l.deck)} · ${l.st.miss?l.st.miss+' weak / uncertain':l.learned?'Refresh':'Learn next'}</small></span><span class="tilearrow">›</span></button>`).join('')}</div>`:'<p class="muted">All lessons are marked learned and no weak questions are recorded. Keep practicing fresh mocks.</p>'}
function showOrientation(){screen='proOrientation';app.innerHTML=pageTop('Start here')+`<section class="card homehero"><h2>A clear path to the remote pilot test</h2><p>Follow the course at your own pace, or jump directly to the topics you need. No account is required.</p><div class="pro-steps"><article><b>1</b><div><strong>Find your baseline</strong><p>Take a 25-question diagnostic, five per area. Learn what needs work.</p><button data-pro="diagnostic">Take diagnostic</button></div></article><article><b>2</b><div><strong>Set a study schedule</strong><p>Choose an exam date and daily study time. Get an achievable plan, including a practice goal.</p><button data-pro="plan">Set study plan</button></div></article><article><b>3</b><div><strong>Learn and review</strong><p>Work through visual lessons, practice linked questions, use smart review, then take full timed mocks.</p><button data-pro="learn">Open lessons</button></div></article></div><button class="primary wide" id="finishIntro">Go to dashboard</button></section>`+footer();bindPro();$('finishIntro').onclick=()=>{pro().onboarded=true;proSave();showHome()};goTop()}
function showPlan(){screen='proPlan';const p=pro(),plan=p.plan,days=daysUntil(plan.date),minutes=Number(plan.minutes)||25,remaining=tutorialTotal-tutorialLearnedTotal(),available=days!==null?Math.max(0,days)*minutes:0,pace=days&&days>0?Math.min(remaining,Math.max(1,Math.ceil(remaining/Math.max(1,days-2)))):Math.min(remaining,Math.max(1,Math.floor(minutes/5))),qCount=Math.min(30,Math.max(5,Math.round(minutes/2))),todayCompleted=hist.filter(h=>todayKey(new Date(h.date))===todayKey()).reduce((a,h)=>a+(h.seconds||0),0);const dateMin=todayKey();const upcoming=days!==null&&days>=0?Array.from({length:Math.min(7,days+1)},(_,j)=>{const d=dateFor(todayKey());d.setDate(d.getDate()+j);const late=days-j;return {name:j===0?'Today':d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}),action:late===0?'Exam day · light review':late<=2?'Review weak areas; reserve a mock if time allows':j%3===2?'Mixed practice + chart/weather drill':`${pace} lessons + ${qCount} practice questions`}}):[];app.innerHTML=pageTop('Study plan')+`<section class="card"><h2>Make a plan</h2><p class="muted">Use this as a flexible study guide, not a prediction of passing.</p><form id="planForm" class="stack"><label class="field">Exam date (optional)<input type="date" id="examDate" min="${dateMin}" value="${esc(plan.date||'')}"></label><label class="field">Time you can study per day<select id="planMinutes">${[10,15,20,25,30,45,60,90,120].map(v=>`<option value="${v}" ${v===minutes?'selected':''}>${v} minutes</option>`).join('')}</select></label><button class="primary" type="submit">Save study plan</button></form></section><section class="card" style="margin-top:14px"><div class="row between"><h2>Today</h2><span class="tag">${Math.floor(todayCompleted/60)} / ${minutes} min completed</span></div><p class="muted">${days===null?'No exam date set.':days<0?'Your saved exam date has passed. Set a new date.':days===0?'Exam day: focus on a short review, not last-minute cramming.':days+' days until your exam.'}</p>${days!==null&&days>0&&available<remaining*3+180?`<p class="pro-warning">Your time budget is tight for the remaining lessons and mocks. Prioritize weak areas, or allow more study time.</p>`:''}<div class="pro-list"><button class="pro-list-button" data-pro="diagnostic"><span><strong>${p.diagnostic?'Retake baseline if needed':'Start 25-question diagnostic'}</strong><small>${p.diagnostic?'Baseline completed':'Identify weak areas first'}</small></span><span class="tilearrow">›</span></button><div class="pro-action"><strong>Learn or refresh ${pace} lesson${pace===1?'':'s'}</strong><div>${lessonSuggestions(Math.max(1,Math.min(3,pace)))}</div></div><button class="pro-list-button" id="planPractice"><span><strong>Smart review · ${qCount} questions</strong><small>Overdue, mistaken and uncertain questions first</small></span><span class="tilearrow">›</span></button><button class="pro-list-button" data-pro="drills"><span><strong>Visual practice</strong><small>Chart, weather and mission drills</small></span><span class="tilearrow">›</span></button><button class="pro-list-button" data-pro="mocks"><span><strong>Reserve two hours for a full mock</strong><small>Separate from short daily practice</small></span><span class="tilearrow">›</span></button></div></section>${upcoming.length?`<section class="card" style="margin-top:14px"><h2>Next seven days</h2><div class="pro-list">${upcoming.map(x=>`<div class="pro-schedule"><strong>${esc(x.name)}</strong><span>${esc(x.action)}</span></div>`).join('')}</div></section>`:''}`+footer();$('planForm').onsubmit=e=>{e.preventDefault();const date=$('examDate').value;if(date&&daysUntil(date)<0){alert('Choose today or a future date.');return}p.plan={date,minutes:+$('planMinutes').value};p.onboarded=true;proSave();showPlan()};$('planPractice').onclick=()=>begin('study','smart',qCount);bindPro();goTop()}
function showDiagnostic(){screen='proDiagnostic';const p=pro();app.innerHTML=pageTop('Diagnostic assessment','Practice','practice')+`<section class="card homehero"><h2>Find your starting point</h2><p>25 questions: five per FAA knowledge area. You can change answers; explanations appear after submission. It is not a pass/fail mock exam.</p><p class="small muted">Questions come from the regular practice pool, not your reserved exams. Allow roughly 25–40 minutes.</p><button id="startDiag" class="primary wide">${p.diagnostic?'Retake diagnostic':'Start diagnostic'}</button></section>${p.diagnostic?`<section class="card" style="margin-top:14px"><h2>Last baseline</h2><p>${fmtPct(p.diagnostic.k,p.diagnostic.n)} · ${esc(new Date(p.diagnostic.date).toLocaleDateString())}</p>${p.diagnostic.areas.map((x,i)=>`<div class="barrow"><strong>${esc(CAT[i])}</strong><div class="progress"><div style="width:${100*x.k/x.n}%"></div></div><span>${x.k}/${x.n}</span></div>`).join('')}</section>`:''}<section class="card" style="margin-top:14px"><h2>What to study next</h2>${lessonSuggestions(5)}</section>`+footer();$('startDiag').onclick=()=>{if(session&&!session.done&&!confirm('Replace your unfinished session with a diagnostic?'))return;const qs=CAT.flatMap(c=>prioritize(practiceBank.filter(q=>q.cat===c)).slice(0,5));session={mode:'exam',kind:'diagnostic',items:shuffle(qs).map(q=>item(q,false)),pos:0,start:Date.now(),end:null,done:false};pro().onboarded=true;save();showQuestion()};bindPro();goTop()}
const baseFinish=finish;
finish=function(){if(session?.kind!=='diagnostic')return baseFinish();if(session.done)return;const s=session;s.end=Date.now();s.done=true;s.items.forEach(i=>record(i,i.answer===0,true));const r=scoring(s),areas=CAT.map(c=>{const qs=s.items.filter(i=>byId[i.id].cat===c);return {n:qs.length,k:qs.filter(i=>i.answer===0).length}});pro().diagnostic={date:s.end,k:r.correct,n:r.total,areas};hist.unshift({mode:'diagnostic',date:s.end,seconds:elapsed(s),correct:r.correct,total:r.total});hist=hist.slice(0,40);save();showResults()};
const baseSubmit=showSubmit;
showSubmit=function(){if(session?.kind!=='diagnostic')return baseSubmit();screen='submit';const answered=session.items.filter(i=>i.answer!==null).length;app.innerHTML=`<section class="card"><h1>Submit diagnostic?</h1><p>${answered}/${session.items.length} answered. Unanswered questions count as incorrect. You’ll see the result by topic and matching lessons.</p><div class="row"><button id="diagReturn">Return to questions</button><button class="primary" id="diagSubmit">Submit diagnostic</button></div></section>`+footer();$('diagReturn').onclick=()=>showQuestion();$('diagSubmit').onclick=finish;goTop()};
const baseResults=showResults;
showResults=function(){if(session?.kind==='recurrent'&&session.done)return recurrentResults();if(session?.kind==='diagnostic'&&session.done){screen='results';const s=session,r=scoring(s),areas=CAT.map(c=>{const qs=s.items.filter(i=>byId[i.id].cat===c);return {n:qs.length,k:qs.filter(i=>i.answer===0).length}});app.innerHTML=`<section class="card homehero"><p class="eyebrow">Baseline assessment</p><h1>Diagnostic results</h1><div class="score">${fmtPct(r.correct,r.total)}</div><p>${r.correct}/${r.total} correct · ${fmt(elapsed(s))} elapsed. This is a balanced assessment, not the weighted real-exam score.</p><button class="primary" id="diagReview">Review answers</button></section><section class="card" style="margin-top:14px"><h2>Knowledge areas</h2>${areas.map((x,i)=>`<div class="barrow"><strong>${esc(CAT[i])}</strong><div class="progress"><div style="width:${x.k/x.n*100}%"></div></div><span>${x.k}/${x.n}</span></div>`).join('')}</section><section class="card" style="margin-top:14px"><h2>Recommended lessons</h2>${lessonSuggestions(5)}<button data-pro="plan" class="primary wide" style="margin-top:12px">Create study plan</button></section>`+footer();$('diagReview').onclick=()=>jump(0);bindPro();goTop();return}baseResults();if(session?.done){app.querySelector('.footer')?.insertAdjacentHTML('beforebegin',`<section class="card" style="margin-top:14px"><h2>Recommended next steps</h2>${lessonSuggestions(3)}<button data-pro="plan" class="wide" style="margin-top:10px">View study plan</button></section>`);bindPro()}};
function questionLevel(q){if(q.fig||q.id>=401&&q.q.match(/\b(ft|lbs?|moment|runway|MSL|METAR|AGL|knots)\b/i))return 'technical';if(/^(what is|which (statement|term|airspace|symbol|category)|how many|how long|who (is|has|may|must)|what does)/i.test(q.q)&&q.q.length<115)return 'foundation';return 'application'}
const LEVELS={foundation:'Foundations',application:'Applied scenarios',technical:'Charts & calculations'};
const basePool=poolFor;
poolFor=function(kind){if(kind==='bookmarks')return practiceBank.filter(q=>pro().bookmarks[q.id]);if(kind.startsWith?.('level:'))return practiceBank.filter(q=>questionLevel(q)===kind.slice(6));return basePool(kind)};
function startCustom(ids,kind){if(session&&!session.done&&!confirm('Replace your unfinished study session?'))return;const qs=ids.map(id=>byId[id]).filter(q=>q&&!q.reserve);if(!qs.length){alert('No regular practice questions are saved in this selection.');return}session={mode:'study',kind,items:shuffle(qs).map(q=>item(q,false)),pos:0,start:Date.now(),end:null,done:false};save();showQuestion()}
const basePractice=showPractice;
showPractice=function(){basePractice();const top=app.querySelector('h1');top.insertAdjacentHTML('afterend',`<section class="card pro-compact"><div><h2>Diagnostic assessment</h2><p class="muted">Balanced baseline across all five knowledge areas.</p></div><button data-pro="diagnostic">Open diagnostic</button></section>`);const select=$('topic');if(select){const opt=document.createElement('optgroup');opt.label='By practice level';for(const [k,name] of Object.entries(LEVELS)){const option=document.createElement('option');option.value='level:'+k;option.textContent=name;opt.append(option)}select.append(opt);const o=document.createElement('option');o.value='bookmarks';o.textContent='Bookmarked questions';select.append(o)}app.querySelector('.footer')?.insertAdjacentHTML('beforebegin',`<div class="toolgrid" style="margin-top:14px">${proTile('library','Saved questions','Practice bookmarks and notes')}${proTile('plan','Study plan','Your recommended daily review')}</div>`);bindPro()};
const baseLearn=showTutorialHome;
showTutorialHome=function(){proReturn=null;baseLearn();app.querySelector('.homehero').insertAdjacentHTML('afterend',`<div class="toolgrid" style="margin:14px 0">${proTile('glossary','Aviation glossary','Search terms and abbreviations')}${proTile('standards','Course index','FAA ACS task groups')}${proTile('library','Saved lessons','Bookmarks and notes')}${proTile('plan','Study plan','Recommended learning path')}</div>`);bindPro()};
const baseShowQuestion=showQuestion;
showQuestion=function(keep=false){baseShowQuestion(keep);if(!session||screen!=='question')return;const s=session,i=s.items[s.pos],q=byId[i.id];if(s.kind==='diagnostic'&&!s.done){const tag=app.querySelector('.topline .eyebrow');if(tag)tag.textContent='Diagnostic · 25 questions'}if(s.mode==='exam'&&!s.done)return;const x=pro(),key=String(q.id),saved=!!x.bookmarks[key],note=x.notes[key]||'';const panel=`<section class="pro-question-tools"><div class="row between"><span class="small muted">Question #${q.id} · ${LEVELS[questionLevel(q)]}</span><button id="bookmarkQ" aria-pressed="${saved}">${saved?'★ Bookmarked':'☆ Bookmark'}</button></div><details ${note?'open':''}><summary>Personal note${note?' (saved)':''}</summary><label class="sr-only" for="qNote">Personal note for question ${q.id}</label><textarea id="qNote" rows="3" maxlength="2000" placeholder="What should you remember?">${esc(note)}</textarea><button id="saveQNote">Save note</button><span class="small muted" id="qNoteStatus" role="status"></span></details><div class="row"><button class="quiet small" id="reportQ">Report question</button>${q.reserve?'<span class="small muted">Reserved exam question</span>':''}</div></section>`;const card=$('questionCard');card.insertAdjacentHTML('beforeend',panel);$('bookmarkQ').onclick=()=>{if(x.bookmarks[key])delete x.bookmarks[key];else x.bookmarks[key]=true;proSave();$('bookmarkQ').textContent=x.bookmarks[key]?'★ Bookmarked':'☆ Bookmark';$('bookmarkQ').setAttribute('aria-pressed',String(!!x.bookmarks[key]))};$('saveQNote').onclick=()=>{const val=$('qNote').value.trim();if(val)x.notes[key]=val;else delete x.notes[key];proSave();$('qNoteStatus').textContent='Saved on this device.'};$('qNote').oninput=$('saveQNote').onclick;$('reportQ').onclick=()=>showQuestionReport(q);if(i.checked!==null||s.done){const fb=card.querySelector('.feedback');if(fb){const contrast=contrastFor(q);const alt=i.order.filter(a=>a!==0).map(a=>`<li><strong>${'ABC'[i.order.indexOf(a)]}. ${esc(q.a[a])}</strong>${contrast[a]?`<span>${esc(contrast[a])}</span>`:''}</li>`).join('');fb.insertAdjacentHTML('beforeend',`<details class="pro-why"><summary>Compare the other choices</summary><ul>${alt}</ul>${(!contrast[1]||!contrast[2])?`<p class="small">Use the governing principle above to rule out the alternatives. </p>`:''}</details><div class="small muted">ACS task group${standardsFor(q).length===1?'':'s'}: ${esc(standardsFor(q).join(', ')||'see lesson')} · independent study guidance.</div>`)}}};
const baseCard=showTutorialCard;
showTutorialCard=function(d,p){baseCard(d,p);if(screen!=='tutorialCard')return;const key=tutorialCardId(activeDeck,activeLesson),x=pro(),note=x.lessonNotes[key]||'',saved=!!x.lessonBookmarks[key],card=$('lessonSwipe');if(!tutorialBack&&x.lastLesson!==key){x.lastLesson=key;proSave()}card.insertAdjacentHTML('beforeend',`<section class="pro-question-tools"><div class="row between"><span class="small muted">Save this concept</span><button id="bookmarkLesson" aria-pressed="${saved}">${saved?'★ Bookmarked':'☆ Bookmark'}</button></div><details ${note?'open':''}><summary>Personal note${note?' (saved)':''}</summary><label class="sr-only" for="lessonNote">Personal lesson note</label><textarea id="lessonNote" rows="3" maxlength="2000" placeholder="Write a memory aid…">${esc(note)}</textarea><button id="saveLessonNote">Save note</button><span id="lessonNoteStatus" class="small muted" role="status"></span></details></section>`);$('bookmarkLesson').onclick=()=>{if(x.lessonBookmarks[key])delete x.lessonBookmarks[key];else x.lessonBookmarks[key]=true;proSave();$('bookmarkLesson').textContent=x.lessonBookmarks[key]?'★ Bookmarked':'☆ Bookmark';$('bookmarkLesson').setAttribute('aria-pressed',String(!!x.lessonBookmarks[key]))};$('saveLessonNote').onclick=()=>{const v=$('lessonNote').value.trim();if(v)x.lessonNotes[key]=v;else delete x.lessonNotes[key];proSave();$('lessonNoteStatus').textContent='Saved on this device.'};$('lessonNote').oninput=$('saveLessonNote').onclick;if(proReturn){$('allLessons').insertAdjacentHTML('afterend','<button id="backToPro" class="course-return">Back to study tool</button>');$('backToPro').onclick=proBackFromLesson}};
function showSaved(){screen='proSaved';const x=pro(),qids=[...new Set([...Object.keys(x.bookmarks),...Object.keys(x.notes)])].map(Number).filter(id=>byId[id]),ls=[...new Set([...Object.keys(x.lessonBookmarks),...Object.keys(x.lessonNotes)])].filter(k=>{const[d,p]=k.split(':').map(Number);return TUTORIALS[d]?.cards[p]});app.innerHTML=pageTop('Saved & notes','Learn','learn')+`<div class="stack"><section class="card"><h2>Saved questions</h2><p class="muted">${qids.length} bookmarked or annotated questions. Reserved questions can be reviewed after the exam that exposed them, but are excluded from regular practice.</p><button class="primary wide" id="startSaved" ${qids.some(id=>!byId[id].reserve)?'':'disabled'}>Practice saved questions</button><div class="pro-list">${qids.length?qids.map(id=>`<article class="pro-saved-item"><strong>#${id} · ${esc(byId[id].q)}</strong>${x.notes[id]?`<p class="pro-note">${esc(x.notes[id])}</p>`:''}<div class="row">${!byId[id].reserve?`<button data-practice-one="${id}">Practice</button>`:''}<button data-remove-q="${id}">Remove saved item</button></div></article>`).join(''):'<p class="muted">Bookmark a question or add a note while studying or reviewing answers.</p>'}</div></section><section class="card"><h2>Saved lessons</h2><div class="pro-list">${ls.length?ls.map(k=>{const[d,p]=k.split(':').map(Number);return `<article class="pro-saved-item"><strong>${esc(TUTORIALS[d].cards[p].title)}</strong>${x.lessonNotes[k]?`<p class="pro-note">${esc(x.lessonNotes[k])}</p>`:''}<div class="row"><button data-pro-lesson="${k}">Open lesson</button><button data-remove-lesson="${k}">Remove saved item</button></div></article>`}).join(''):'<p class="muted">Bookmark a course lesson or add a note to see it here.</p>'}</div></section></div>`+footer();$('startSaved').onclick=()=>startCustom(qids,'Saved questions');app.querySelectorAll('[data-practice-one]').forEach(b=>b.onclick=()=>startCustom([+b.dataset.practiceOne],'Saved question'));app.querySelectorAll('[data-remove-q]').forEach(b=>b.onclick=()=>{if(confirm('Remove this bookmark and its personal note?')){delete x.bookmarks[b.dataset.removeQ];delete x.notes[b.dataset.removeQ];proSave();showSaved()}});app.querySelectorAll('[data-remove-lesson]').forEach(b=>b.onclick=()=>{if(confirm('Remove this lesson bookmark and note?')){delete x.lessonBookmarks[b.dataset.removeLesson];delete x.lessonNotes[b.dataset.removeLesson];proSave();showSaved()}});bindPro();goTop()}
// FAA ACS task-level curriculum index: a course navigation map, not an FAA-issued grading record.
const STANDARDS=[
 ['UA.I.A','General requirements',['0:0','0:17','0:24','0:33']],
 ['UA.I.B','Operating rules',['0:2','0:3','0:5','0:6','0:7','0:8','0:9','0:13','0:15','0:16','0:18','0:26','4:1','4:26','4:27']],
 ['UA.I.C','Remote pilot certification',['0:1','0:23','0:24','0:31','0:32']],
 ['UA.I.D','Waivers',['0:14','1:10']],
 ['UA.I.E','Operations over people',['0:10','0:11','0:12','0:19','0:20','0:21','0:22','0:28','0:29','0:30']],
 ['UA.I.F','Remote identification',['0:4','0:25']],
 ['UA.II.A','Airspace classification',['1:0','1:1','1:2','1:3','1:4','1:5','1:6','1:7','1:8','1:9','1:17','1:18','1:19','1:24','1:25','1:29']],
 ['UA.II.B','Airspace operational requirements',['0:6','0:9','1:10','1:11','1:12','1:13','1:14','1:15','1:16','1:20','1:22','1:23','1:26','1:27','1:28','4:23']],
 ['UA.III.A','Sources of weather',['2:0','2:1','2:11','2:12','2:13']],
 ['UA.III.B','Effects of weather on performance',['2:2','2:3','2:4','2:5','2:6','2:7','2:8','2:9','2:10','2:14','2:15','2:16','2:17']],
 ['UA.IV.A','Loading and performance',Array.from({length:15},(_,i)=>'3:'+i)],
 ['UA.V.A','Radio communications',['1:21','4:5','4:16']],
 ['UA.V.B','Airport operations',['1:11','1:12','1:26','4:2','4:3','4:4','4:16','4:17','4:22','4:23']],
 ['UA.V.C','Emergency procedures',['0:16','0:17','0:27','3:10','4:6','4:7','4:19','4:20','4:21','4:25','4:29']],
 ['UA.V.D','Aeronautical decision-making',['0:27','4:0','4:8','4:9','4:10','4:11','4:14','4:15','0:34']],
 ['UA.V.E','Physiology',['0:18','4:9','4:13','4:18','4:20','4:24','4:28']],
 ['UA.V.F','Maintenance and inspection',['4:1','4:12','4:15','3:10','3:13']]
];
function standardsFor(q){const keys=QUESTION_LESSONS[q.id]||[];return STANDARDS.filter(t=>t[2].some(k=>keys.includes(k))).map(t=>t[0])}
function showStandards(){screen='proStandards';const groups=['Regulations','Airspace classification & operating requirements','Weather','Loading & performance','Operations'];app.innerHTML=pageTop('Course coverage','Learn','learn')+`<section class="card homehero"><h2>FAA ACS curriculum index</h2><p>Explore all 17 task groups in the published Remote Pilot Airman Certification Standards. The links below are our instructional mapping, not an official assignment of each question to an ACS knowledge element.</p><p class="small muted">Reference checked ${PRO_DATE}. <a href="${links.acs}" target="_blank" rel="noopener">Open FAA-S-ACS-10B</a></p></section><div class="stack" style="margin-top:14px">${groups.map((g,i)=>{const roman=['I','II','III','IV','V'][i];return `<section class="card"><h2>${esc(g)}</h2>${STANDARDS.filter(x=>x[0].split('.')[1]===roman).map(([code,title,keys])=>{const known=keys.filter(k=>tutorialState.learned[k]).length;return `<details class="pro-standard"><summary><span><b>${code}</b> · ${esc(title)}</span><span class="small muted">${known}/${keys.length}</span></summary><div class="progress"><div style="width:${100*known/keys.length}%"></div></div><div class="pro-list">${keys.map(k=>{const[d,p]=k.split(':').map(Number);return `<button class="pro-list-button" data-pro-lesson="${k}"><span>${esc(TUTORIALS[d].cards[p].title)}</span><span>${tutorialState.learned[k]?'✓':'›'}</span></button>`}).join('')}</div></details>`}).join('')}</section>`}).join('')}</div>`+footer();bindPro();goTop()}
const GLOSSARY=[
 ['ACS','Airman Certification Standards','FAA knowledge and performance framework used for the remote pilot exam.','0:1'],
 ['ADM','Aeronautical decision-making','Identify hazards, assess risk and choose a safe course of action.','4:11'],
 ['AGL','Above ground level','Height measured above the local terrain, not sea level.','1:1'],
 ['AIM','Aeronautical Information Manual','FAA operational guidance about airspace, procedures and aviation practices.','1:23'],
 ['AIRMET','Airmen’s meteorological information','Advisory for potentially hazardous weather affecting aircraft; check current products and applicability.','2:13'],
 ['AKTR','Airman Knowledge Test Report','Record of FAA knowledge test results and associated ACS codes.','0:23'],
 ['ATC','Air traffic control','Service that supports orderly, safe air traffic operations.','1:10'],
 ['ATIS','Automatic terminal information service','Recorded or broadcast airport information, including weather and active runways.','1:21'],
 ['BVLOS','Beyond visual line of sight','Operation beyond the required visual observation of the aircraft.','0:7'],
 ['CG','Center of gravity','Balance point of an aircraft; load must remain within limits.','3:8'],
 ['CTAF','Common traffic advisory frequency','Frequency used for airport traffic information, particularly when no tower is operating.','4:5'],
 ['CRM','Crew resource management','Effective use of people, communication and available resources.','4:8'],
 ['DOC','Declaration of compliance','Applicant statement identifying covered equipment and its compliance. Confirm FAA acceptance for the intended use.','0:29'],
 ['Density altitude','Pressure altitude adjusted for nonstandard temperature','Higher density altitude means less dense air and generally reduced aerodynamic performance.','2:9'],
 ['Dew point','Temperature at which air becomes saturated','A small temperature–dew point spread suggests potential fog or low clouds.','2:4'],
 ['FRIA','FAA-recognized identification area','Designated area where qualifying aircraft may operate without broadcasting Remote ID if all conditions are met.','0:4'],
 ['FTN','FAA Tracking Number','Identifier issued through IACRA before FAA testing.','0:1'],
 ['GNSS','Global navigation satellite system','Satellite navigation; GPS is one example.','3:4'],
 ['GPS','Global positioning system','Satellite positioning; loss may disable geographic navigation and position hold.','4:25'],
 ['Gust front','Outflow boundary','Leading edge of thunderstorm outflow; may bring sudden winds and shear.','2:16'],
 ['IACRA','Integrated Airman Certification and Rating Application','FAA online system used for airman certificate applications.','0:1'],
 ['IMSAFE','Illness, medication, stress, alcohol, fatigue, emotion','Self-assessment of pilot fitness before operating.','4:9'],
 ['LAANC','Low Altitude Authorization and Notification Capability','System for eligible controlled-airspace authorization requests. A grid is not permission.','1:10'],
 ['METAR','Aviation routine weather report','Observed weather at an airport or other station.','2:0'],
 ['MEF','Maximum elevation figure','Chart grid’s maximum elevation estimate, in hundreds or thousands of feet MSL; not a flight limit.','1:14'],
 ['MOA','Military operations area','Special-use airspace for military training activities.','1:17'],
 ['MOC','Means of compliance','Procedure for demonstrating compliance by test, analysis or inspection. Check FAA acceptance.','0:29'],
 ['MSL','Mean sea level','Reference elevation used for most sectional-chart airspace altitudes.','1:1'],
 ['Victor airway','VOR Federal airway','Blue V-numbered course. Class E normally begins at 1,200 ft AGL unless specified otherwise.','1:29'],
 ['CFIT','Controlled flight into terrain','Unintentional collision with terrain, water or an obstacle while the aircraft is under control.','4:6'],
 ['MTR','Military training route','Route used by military aircraft for training; charted IR or VR routes.','1:19'],
 ['NAS','National Airspace System','U.S. system of airspace, aviation facilities, rules and services.','1:8'],
 ['NM','Nautical mile','Distance of 1,852 meters; distinct from statute mile.','1:15'],
 ['NOTAM','Notice to Airmen','Time-sensitive information about aviation facilities, hazards or restrictions.','1:22'],
 ['PAVE','Pilot, aircraft, environment, external pressures','Common aviation risk assessment checklist.','4:9'],
 ['PHAK','Pilot’s Handbook of Aeronautical Knowledge','FAA handbook explaining core aeronautical concepts.','3:5'],
 ['PIC / RPIC','Pilot in command / remote pilot in command','Person responsible and authorized to conduct the flight safely.','0:2'],
 ['PSI','FAA knowledge testing provider','Provider of scheduled FAA knowledge tests at approved centers.','0:23'],
 ['RID','Remote ID','Identification and location broadcasting requirements for applicable UAS.','0:4'],
 ['SIDA','Security Identification Display Area','Airport ground security area with controlled access.','4:22'],
 ['SIGMET','Significant meteorological information','Advisory about significant hazardous aviation weather.','2:13'],
 ['SM','Statute mile','Distance unit used in specified U.S. weather visibility requirements.','0:6'],
 ['sUAS','Small unmanned aircraft system','Small unmanned aircraft and associated elements required for operation.','0:0'],
 ['TAF','Terminal aerodrome forecast','Forecast of expected weather near an airport during a specified period.','2:1'],
 ['TFR','Temporary flight restriction','Time-limited restriction on flight activity in defined airspace.','1:22'],
 ['TRSA','Terminal radar service area','Radar service area for participating aircraft; not itself a separate airspace class.','1:25'],
 ['UAG','Unmanned Aircraft General – Small','FAA initial remote pilot knowledge examination.','0:23'],
 ['UAS','Unmanned aircraft system','Aircraft without an onboard pilot and its supporting system.','3:4'],
 ['UNICOM','Universal communications','Non-government airport advisory radio station; not an air traffic control clearance.','1:21'],
 ['UTC / Zulu','Coordinated Universal Time','Time reference used in many aviation weather reports and NOTAMs.','2:0'],
 ['VFR','Visual flight rules','Rules governing flight using visual references under applicable conditions.','1:8'],
 ['VLOS','Visual line of sight','Unaided vision, other than corrective lenses, as required for safe operation.','0:7'],
 ['VO','Visual observer','Crew member who assists in maintaining awareness and observing flight hazards.','0:7'],
 ['VTOL','Vertical takeoff and landing','Aircraft capable of vertical launch and recovery.','3:2'],
 ['BKN','Broken cloud layer','Five to seven eighths sky coverage; lowest broken layer can define ceiling.','2:2'],
 ['OVC','Overcast cloud layer','Eight eighths sky coverage; lowest overcast layer can define ceiling.','2:2'],
 ['SCT','Scattered cloud layer','Three to four eighths sky coverage; not itself a ceiling.','2:2'],
 ['FEW','Few clouds','One to two eighths sky coverage.','2:2'],
 ['VV','Vertical visibility','Reported visibility upward into an obscuration; can define ceiling.','2:2'],
 ['TEMPO','Temporary forecast conditions','TAF group indicating temporary fluctuations during a specified interval.','2:1'],
 ['FM','From','TAF group marking a change beginning at a specified UTC date and time.','2:1'],
 ['Wind shear','Change in wind speed or direction over a short distance','May produce rapid changes in relative airflow and aircraft performance.','2:7'],
 ['Microburst','Concentrated convective downdraft','Intense outflow near the ground producing dangerous wind shear.','2:16'],
 ['Stall','Exceeding critical angle of attack','Loss of normal lift characteristics on a wing as flow separates.','3:6'],
 ['Load factor','Ratio of total aerodynamic load to weight','In a coordinated level turn, increases as bank angle increases.','3:14'],
 ['Moment','Weight multiplied by arm','Used in center-of-gravity calculations; e.g. pound-inches.','3:9'],
 ['Arm','Distance from a datum','Reference distance used with weight to compute moment.','3:9'],
 ['Airspeed','Speed relative to the surrounding air','Distinct from groundspeed, which is relative to the surface.','0:6'],
 ['Groundspeed','Speed relative to the ground','The ordinary Part 107 speed limit is expressed as groundspeed.','0:6'],
 ['Ceiling','Lowest BKN, OVC or vertical visibility layer','Cloud ceiling heights are reported in feet AGL.','2:2'],
 ['Class E surface area','Designated airport surface area','E2 requires authorization. E3/E4 extensions alone and ordinary Class E aloft do not.','1:5'],
 ['Right of way','Priority of movement','Small UAS must yield to other aircraft and remain well clear.','0:8'],
 ['Remote ID broadcast module','Add-on broadcast transmitter','Has specific broadcast and visual-line-of-sight conditions.','0:25'],
 ['Night','Period defined in aviation regulations','From the end of evening civil twilight to the start of morning civil twilight (Air Almanac, local time). See §107.29 for lighting.','0:9']
].sort((a,b)=>a[0].localeCompare(b[0]));
function showGlossary(){screen='proGlossary';app.innerHTML=pageTop('Aviation glossary','Learn','learn')+`<section class="card"><label class="field">Search ${GLOSSARY.length} terms<input type="search" id="glossSearch" placeholder="Try AGL, METAR, airspace…" autocomplete="off"></label><div class="pro-list" id="glossaryResults"></div></section>`+footer();const render=()=>{const q=$('glossSearch').value.trim().toLowerCase();const xs=GLOSSARY.filter(g=>g.join(' ').toLowerCase().includes(q));$('glossaryResults').innerHTML=xs.length?xs.map(([term,long,desc,key])=>`<article class="pro-gloss"><div class="row between"><h3>${esc(term)}</h3><button class="quiet small" data-pro-lesson="${key}">Lesson ›</button></div><strong>${esc(long)}</strong><p>${esc(desc)}</p></article>`).join(''):'<p class="muted">No terms found. Try a shorter search.</p>';bindPro($('glossaryResults'))};$('glossSearch').oninput=render;render();bindPro();goTop()}
function contrastFor(q){if(q.contrast)return q.contrast;return []}
const baseRefLink=refLink;
refLink=function(ref){const matches=ref.match(/^(107|89|48|3)\.\d+/);if(matches){const part=matches[1],section=matches[0],n=Number(section.split('.')[1]),sub=part==='3'?'D':part==='48'?(n<100?'A':n<200?'B':'C'):part==='89'?(n<200?'B':'D'):n<12?'A':n<55?'B':n<100?'C':n<200?'D':'E',url=links['part'+part]+'/subpart-'+sub+'/section-'+section;return `<a href="${url}" target="_blank" rel="noopener">14 CFR §${esc(ref)}</a>`}const aim=ref.match(/^AIM (\d+)-(\d+)/);
 const url=aim?links.aim+'chap'+aim[1]+'_section_'+aim[2]+'.html':ref.startsWith('49 CFR')?'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-XII/subchapter-C/part-1540/subpart-A/section-1540.5':null;
 return url?`<a href="${url}" target="_blank" rel="noopener">${esc(ref)}</a>`:baseRefLink(ref)};
function showQuestionReport(q){screen='proReportQ';app.innerHTML=pageTop('Report question','Practice','practice')+`<section class="card"><h2>Question #${q.id}</h2><p>${esc(q.q)}</p><p class="small muted">Report corrections or ambiguity. Do not include personal information. Your draft is stored locally until you explicitly choose to open GitHub.</p><label class="field">Issue type<select id="reportType"><option>Incorrect answer</option><option>Outdated regulation</option><option>Ambiguous wording</option><option>Chart or image issue</option><option>Other</option></select></label><label class="field" style="margin-top:12px">What should be corrected?<textarea id="reportText" rows="5" maxlength="1500" placeholder="Explain the issue, preferably with a source."></textarea></label><div class="row" style="margin-top:12px"><button class="primary" id="saveReport">Save report draft</button><button id="returnQ">Back to question</button></div><p id="reportStatus" class="small muted" role="status"></p></section>`+footer();$('returnQ').onclick=()=>showQuestion();$('saveReport').onclick=()=>{const message=$('reportText').value.trim();if(!message){$('reportStatus').textContent='Please describe the issue.';return}pro().reports.unshift({qid:q.id,type:$('reportType').value,body:message,date:Date.now()});pro().reports=pro().reports.slice(0,30);proSave();showReports()};bindPro();goTop()}
function showReports(){screen='proReports';const x=pro();app.innerHTML=pageTop('Feedback & reports','Settings','settings')+`<section class="card"><h2>Help improve this course</h2><p>Report a question from its answer-review screen, or leave general feedback in GitHub. Drafts do not submit automatically. GitHub issues are public and may require a GitHub account.</p><a class="pro-link-btn" href="${PRO_ISSUES}" target="_blank" rel="noopener">Open GitHub feedback</a></section><section class="card" style="margin-top:14px"><h2>Local drafts</h2><div class="pro-list">${x.reports.length?x.reports.map((r,i)=>`<article class="pro-saved-item"><strong>Question #${r.qid} · ${esc(r.type)}</strong><p class="pro-note">${esc(r.body)}</p><div class="row"><button data-copy-report="${i}">Copy report</button><a class="pro-link-btn" href="${PRO_ISSUES}?title=${encodeURIComponent('Question #'+r.qid+' — '+r.type)}&body=${encodeURIComponent('Question #'+r.qid+'\nApp version: '+PRO_VERSION+'\n\n'+r.body)}" target="_blank" rel="noopener">Open public issue draft</a><button data-delete-report="${i}">Delete draft</button></div></article>`).join(''):'<p class="muted">No reports saved.</p>'}</div><p id="copyStatus" class="small muted" role="status"></p></section>`+footer();app.querySelectorAll('[data-copy-report]').forEach(b=>b.onclick=async()=>{const r=x.reports[+b.dataset.copyReport],v='Question #'+r.qid+' · '+r.type+'\nVersion '+PRO_VERSION+'\n'+r.body;try{await navigator.clipboard.writeText(v);$('copyStatus').textContent='Copied report.'}catch(e){$('copyStatus').textContent='Clipboard unavailable; select and copy the report text.'}});app.querySelectorAll('[data-delete-report]').forEach(b=>b.onclick=()=>{if(confirm('Delete this local draft?')){x.reports.splice(+b.dataset.deleteReport,1);proSave();showReports()}});bindPro();goTop()}
// Interactive cross-section; deliberately fictional, with all floors and ceilings labeled.
let explorerType='C',explorerDistance=7,explorerAlt=300;
const AIR_MODELS={
 B:{name:'Class B example',color:'#2862a8',core:3,outer:12,floor:3000,ceiling:6500,lesson:'1:2'},
 C:{name:'Class C example',color:'#ad397c',core:5,outer:10,floor:1700,ceiling:4500,lesson:'1:3'},
 D:{name:'Class D example',color:'#2862a8',core:4,outer:4,floor:0,ceiling:3000,lesson:'1:4'},
 E:{name:'Class E surface example',color:'#ad397c',core:3,outer:3,floor:0,ceiling:99999,lesson:'1:5'},
 G:{name:'Class G / E transition',color:'#409078',core:0,outer:0,floor:0,ceiling:0,lesson:'1:6'}
};
function explorerStatus(){const m=AIR_MODELS[explorerType],msl=500+explorerAlt;let zone='G',auth=false,msg='Below the modeled Class E floor, outside any airport surface area.';if(explorerDistance<=m.core&&m.core>0&&msl<=m.ceiling){zone=explorerType;auth=true;msg='Inside the modeled airport surface airspace.'}else if(explorerDistance<=m.outer&&m.outer>m.core&&msl>=m.floor&&msl<=m.ceiling){zone=explorerType;auth=true;msg='Inside an elevated controlled-airspace shelf.'}else if(explorerAlt>=700){zone='E';msg='Ordinary Class E beginning aloft, not designated airport surface Class E.'}return {zone,auth,msg,msl}}
function explorerGraphic(){const m=AIR_MODELS[explorerType],W=680,x0=70,y0=320,max=6500,sx=d=>x0+d/15*570,sy=a=>y0-a/max*270,core=m.core,outer=m.outer,ceil=Math.min(max,m.ceiling-500),floor=Math.max(0,m.floor-500);const rect=(d1,d2,lo,hi,color,alpha)=>`<rect x="${sx(d1)}" y="${sy(hi)}" width="${sx(d2)-sx(d1)}" height="${sy(lo)-sy(hi)}" fill="${color}" fill-opacity="${alpha}" stroke="${color}" stroke-width="2"/>`;return `<svg class="pro-diagram" viewBox="0 0 680 365" role="img" aria-label="Illustrative side-view of modeled airspace. Aircraft at ${explorerAlt} feet AGL, ${explorerDistance} nautical miles from airport."><rect width="680" height="365" rx="10" fill="#f5f9fc"/><g font-family="system-ui,sans-serif" font-size="15" fill="#243947">${rect(0,15,700,max,'#b7c3d8',.15)}${rect(0,15,0,700,'#8ab69c',.3)}${core?rect(0,core,0,ceil,m.color,.25):''}${outer>core?rect(core,outer,floor,ceil,m.color,.25):''}<path d="M70 320H640" stroke="#345e42" stroke-width="4"/><path d="M70 320V50" stroke="#55717e" stroke-width="2"/>${[0,700,2500,4000,6000].map(a=>`<path d="M65 ${sy(a)}H640" stroke="#b5c5cc" stroke-dasharray="5 6"/><text x="62" y="${sy(a)+5}" text-anchor="end">${a}</text>`).join('')}${[0,3,5,10,15].map(a=>`<text x="${sx(a)}" y="339" text-anchor="middle">${a}</text>`).join('')}<text x="7" y="27" font-weight="bold">ft AGL</text><text x="357" y="359" text-anchor="middle">Distance from airport (NM)</text><text x="78" y="309" font-size="12">Airport · 500 MSL</text><text x="610" y="${sy(700)-7}" text-anchor="end" font-size="13">700 AGL E floor</text>${core?`<text x="${sx(core/2)}" y="${sy(ceil)+24}" text-anchor="middle" fill="${m.color}" font-weight="bold">CLASS ${explorerType}</text>`:''}${outer>core?`<text x="${sx((core+outer)/2)}" y="${sy(floor)-9}" text-anchor="middle" fill="${m.color}" font-weight="bold">${m.floor} MSL shelf</text>`:''}<path d="M${sx(explorerDistance)} ${sy(explorerAlt)}V320" stroke="#dc7b17" stroke-dasharray="4 4" stroke-width="2"/><g transform="translate(${sx(explorerDistance)},${sy(explorerAlt)})"><circle r="9" fill="#e28127" stroke="white" stroke-width="2"/><path d="M-15 -6H15M-15 6H15" stroke="#a24e10" stroke-width="3" stroke-linecap="round"/></g></g></svg>`}
function showExplorer(){screen='proExplorer';app.innerHTML=pageTop('Airspace explorer','Drills','drills')+`<section class="card"><p class="muted">Simplified training cross-sections, not real chart boundaries. Flat terrain at 500 ft MSL. Background Class E starts at 700 ft AGL. Actual boundaries, floors and limits vary.</p><label class="field">Airspace model<select id="airModel">${Object.entries(AIR_MODELS).map(([k,m])=>`<option value="${k}" ${k===explorerType?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label><div id="explorerPicture" class="pro-visual"></div><div class="pro-slider"><label for="airDistance">Distance from airport <output id="distOut"></output></label><input id="airDistance" type="range" min="0" max="15" step=".5" value="${explorerDistance}"></div><div class="pro-slider"><label for="airAltitude">Drone height <output id="altOut"></output></label><input id="airAltitude" type="range" min="0" max="6500" step="50" value="${explorerAlt}"></div><div id="airResult" aria-live="polite"></div><div class="row" style="margin-top:12px"><button data-pro-lesson="${AIR_MODELS[explorerType].lesson}">Review matching lesson</button><button data-pro="symbols">Chart symbols</button></div></section>`+footer();function update(){const r=explorerStatus();$('explorerPicture').innerHTML=explorerGraphic();$('distOut').textContent=explorerDistance+' NM';$('altOut').textContent=explorerAlt+' ft AGL';$('airResult').innerHTML=`<div class="feedback ${r.auth||explorerAlt>400?'':'good'}"><h3>Class ${r.zone} · ${r.msl.toLocaleString()} ft MSL</h3><p>${r.msg} <strong>${r.auth?'Airspace authorization is required for this modeled entry.':'This example does not itself trigger §107.41 authorization.'}</strong></p><p class="small">${explorerAlt>400?'Above the normal 400-ft AGL ceiling; a separate exception or appropriate waiver would be needed. ':''}This does not establish permission to fly. Verify the current chart, site, NOTAMs, conditions and restrictions.</p></div>`};$('airModel').onchange=e=>{explorerType=e.target.value;showExplorer()};$('airDistance').oninput=e=>{explorerDistance=+e.target.value;update()};$('airAltitude').oninput=e=>{explorerAlt=+e.target.value;update()};update();bindPro();goTop()}
const SYMBOLS=[
 ['classes','Solid blue / magenta, dashed blue / magenta','Solid blue marks B, solid magenta C, dashed blue D and dashed magenta surface E. Check the legend and published designation.','1:0'],
 ['shelf','Shelf altitude notation','Class C shelf values are in hundreds of feet MSL. Compare aircraft MSL altitude with the shelf floor and ceiling.','1:9'],
 ['e','Feathered magenta transition boundary','Class E commonly starts at 700 ft AGL on the feathered side, unless otherwise shown.','1:6'],
 ['classd','Dashed blue surface boundary','Class D airport surface airspace; a boxed number indicates ceiling in hundreds of feet MSL.','1:4'],
 ['moa','Special-use airspace','Magenta MOA boundary marks military operations; check effective times and activity.','1:17'],
 ['obstacle','Obstruction height','Unparenthesized number is top MSL; parentheses give height AGL.','1:13'],
 ['mef','Maximum elevation figure','Large digits are grid maximum elevation in thousands and hundreds of feet MSL, not a legal flight height.','1:14'],
 ['grid','Latitude and longitude','Latitude parallels run east-west; longitude meridians run north-south.','1:15'],
 ['airport','Airport data block','Decode runway information, field elevation and communication frequencies. Blue is towered; magenta is non-towered on sectionals.','1:12'],
 ['balloon','Aerial obstruction or balloon','Check advisory information and stay clear of potentially hazardous aerial equipment.','1:20']
];
let symbolIndex=0,symbolShow=false;
function showSymbols(i=symbolIndex,reveal=false){screen='proSymbols';symbolIndex=i;symbolShow=reveal;const [fig,title,desc,key]=SYMBOLS[i];app.innerHTML=pageTop('Chart symbol library','Drills','drills')+`<section class="card"><div class="row between"><span class="tag">${i+1} / ${SYMBOLS.length}</span><button id="legendFull">Full FAA legend</button></div><label class="field" style="margin:12px 0">Jump to symbol<select id="symJump">${SYMBOLS.map(([_,t],j)=>`<option value="${j}" ${j===i?'selected':''}>${esc(t)}</option>`).join('')}</select></label><button class="figurebtn" id="symFigure" aria-label="Enlarge training figure">${FIGURES[fig].svg}<span>Tap to enlarge training illustration</span></button><h2 style="margin-top:16px">${reveal?esc(title):'What does this symbol tell you?'}</h2>${reveal?`<p>${esc(desc)}</p><button data-pro-lesson="${key}">Review matching lesson</button>`:'<button class="primary wide" id="revealSymbol">Reveal explanation</button>'}<div class="questionNav row between"><button id="prevSymbol" ${i===0?'disabled':''}>← Previous</button><button id="nextSymbol" class="primary">${i===SYMBOLS.length-1?'Finish':'Next →'}</button></div></section>`+footer();$('legendFull').onclick=()=>openFigure('faaLegend');$('symFigure').onclick=()=>openFigure(fig);$('symJump').onchange=e=>showSymbols(+e.target.value);if($('revealSymbol'))$('revealSymbol').onclick=()=>showSymbols(i,true);$('prevSymbol').onclick=()=>showSymbols(i-1);$('nextSymbol').onclick=()=>i===SYMBOLS.length-1?showDrills():showSymbols(i+1);bindPro();goTop()}
const TRAFFIC=[
 ['09','left','Downwind','Aircraft travels west, parallel to runway','Aircraft travels east, parallel to runway','Aircraft travels south on base','Downwind is opposite the landing heading and runs parallel to the runway.',1],
 ['09','left','Base','Aircraft travels south toward the final approach path','Aircraft travels north away from final','Aircraft travels east on the runway','For a left pattern landing east, downwind is north of the runway and base turns south.',2],
 ['27','left','Final','Aircraft travels west toward runway 27','Aircraft travels east toward runway 09','Aircraft travels south parallel to the runway','Final approach is aligned with the runway landing direction.',3],
 ['27','right','Downwind','Aircraft travels east parallel to runway','Aircraft travels west parallel to runway','Aircraft travels north across runway','Downwind is opposite the landing heading; right traffic changes the side of the runway, not the heading.',1],
 ['09','right','Base','Aircraft travels north toward final','Aircraft travels south away from final','Aircraft travels west toward the airport on final','A right pattern for runway 09 is on the south side; base approaches final northbound.',2],
 ['27','left','Crosswind','Aircraft travels south after departing west','Aircraft travels north after departing west','Aircraft travels east on downwind','A left turn from a westbound departure is southbound crosswind.',0]
];
function trafficGraphic(runway,side,highlight,reveal){const east=runway==='09',above=east?(side==='left'):(side==='right'),ry=180,py=above?60:300,landing=east?1:-1,startX=east?70:610,endX=east?610:70;const path=[[endX,ry,endX,py],[endX,py,startX,py],[startX,py,startX,ry],[startX,ry,east?220:460,ry],[east?460:220,ry,endX,ry]];const names=['Crosswind','Downwind','Base','Final','Departure'];return `<svg viewBox="0 0 680 360" class="pro-diagram" role="img" aria-label="Plan view runway ${runway}, ${side} traffic, highlighted traffic leg."><defs><marker id="trafArrow" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#234b63"/></marker><marker id="trafHot" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#d6841e"/></marker></defs><rect width="680" height="360" rx="8" fill="#eef2e2"/><rect x="220" y="156" width="240" height="48" rx="3" fill="#4a5257"/><path d="M273 180H407" stroke="#fff" stroke-width="3" stroke-dasharray="17 12"/><g fill="#fff" font-weight="bold" font-family="system-ui" font-size="24"><text x="232" y="188">09</text><text x="414" y="188">27</text></g><g fill="#21475d" font-family="system-ui" font-size="17"><text x="30" y="30" font-weight="bold">N ↑</text><text x="30" y="350" font-size="14">Not to scale · landing runway ${runway}</text>${path.map(([x1,y1,x2,y2],i)=>{let mx=(x1+x2)/2,my=(y1+y2)/2;return `<path d="M${x1} ${y1}L${mx} ${my}L${x2} ${y2}" stroke="${i===highlight?'#d6841e':'#234b63'}" stroke-width="${i===highlight?7:3}" fill="none" stroke-linecap="round" marker-mid="url(#${i===highlight?'trafHot':'trafArrow'})"/>${reveal?`<text x="${mx+(i===0?east? -54:54:i===2?east?30:-30:0)}" y="${my+(i===1?above?-12:24:i>=3?29:0)}" text-anchor="middle" font-size="14" font-weight="bold">${names[i]}</text>`:''}`}).join('')}<text x="340" y="30" text-anchor="middle" font-weight="bold">${side.toUpperCase()} TRAFFIC · RWY ${runway}</text></g></svg>`}
let trafficIndex=0;
function showTraffic(i=trafficIndex,choice=null,order=shuffle([0,1,2])){screen='proTraffic';trafficIndex=i;const [r,side,leg,a,b,c,why,hot]=TRAFFIC[i],opts=[a,b,c];app.innerHTML=pageTop('Airport traffic trainer','Drills','drills')+`<section class="card"><div class="row between"><span class="tag">${i+1}/${TRAFFIC.length}</span><span class="small muted">Illustrative traffic pattern</span></div><h2>${r} · ${side} traffic</h2>${trafficGraphic(r,side,hot,choice!==null)}<p class="qtext">Which direction does the aircraft travel on the ${leg.toLowerCase()} leg?</p><div class="answers">${order.map(n=>`<button class="choice ${choice!==null&&n===0?'correct':''} ${choice===n&&n!==0?'wrong':''}" data-traffic="${n}" ${choice!==null?'disabled':''}>${esc(opts[n])}</button>`).join('')}</div>${choice!==null?`<div class="feedback ${choice===0?'good':'bad'}"><h3>${choice===0?'Correct':'Not quite'}</h3><p>${esc(why)} Drone operators must remain clear and yield to aircraft.</p><button data-pro-lesson="4:17">Review pattern lesson</button></div>`:''}<div class="questionNav row between"><button id="prevTraffic" ${i===0?'disabled':''}>← Previous</button><button id="nextTraffic" class="primary">${i===TRAFFIC.length-1?'Finish':'Next →'}</button></div></section>`+footer();app.querySelectorAll('[data-traffic]').forEach(b=>b.onclick=()=>{drillResult('traffic'+i,+b.dataset.traffic===0);showTraffic(i,+b.dataset.traffic,order)});$('prevTraffic').onclick=()=>showTraffic(i-1);$('nextTraffic').onclick=()=>i===TRAFFIC.length-1?showDrills():showTraffic(i+1);bindPro();goTop()}
const WEATHER_VISUALS=[
 ['Cloud ceilings','cloudTypes','The lowest broken or overcast layer (or vertical visibility into an obscuration) defines a ceiling. Scattered clouds do not.','2:2','Which layer defines a ceiling?',['BKN at 4,500 ft AGL','SCT at 3,000 ft AGL','FEW at 1,500 ft AGL']],
 ['Density altitude','airDensity','Warm, high-elevation air is less dense. Fixed-wing and rotary-wing aircraft generally have lower performance margins at higher density altitude.','2:9','Which environment generally raises density altitude?',['High temperature at high elevation','Cold at low elevation','High pressure at low elevation']],
 ['Sea breeze','sea','During daytime, land often warms faster than adjacent water. Air may flow from sea toward land near the surface. Local terrain can modify this.','2:8','Typical daytime sea-breeze direction?',['From water toward land','From land toward water','Always from north to south']],
 ['Obstacle turbulence','wind','Buildings and terrain disturb the airflow, creating turbulent, gusty regions especially downwind.','2:7','Where can flow around an obstacle be turbulent?',['Downwind of the obstacle','Only directly above the clouds','Nowhere if the wind is steady']],
 ['Cold front and severe convection','proFront','Cooler dense air can lift warmer air along a front. With instability and moisture, thunderstorms and abrupt changes in wind can result.','2:16','What is a major associated hazard?',['Wind shear and severe turbulence','Guaranteed calm air','Improved visibility in every case']],
 ['Radiation fog','proFog','Clear, calm or light-wind nights may cool the ground and the moist air just above it toward the dew point.','2:4','Which condition favors radiation fog?',['Moist air cooled near the surface overnight','Strong dry wind','Hot dry air warming rapidly']],
 ['Microburst','proMicroburst','A descending column of air spreads outward close to the ground, creating rapidly changing wind.','2:16','Why avoid this?',['Strong downdraft and rapid wind shear','Steady laminar headwind','No meaningful change in wind']]
];
const weatherArt={
 proFront:'<path d="M20 280H660" stroke="#577657" stroke-width="5"/><path d="M25 278L25 120L400 278Z" fill="#aed5ec" stroke="#477d9b" stroke-width="2"/><path d="M403 278L655 278L655 80L480 110Z" fill="#f7d2a4" opacity=".7"/><path d="M402 272Q335 208 281 147" stroke="#d8792a" stroke-width="5" fill="none" marker-end="url(#wxArrow)"/><g fill="#a3bacb" stroke="#587382" stroke-width="2"><ellipse cx="290" cy="96" rx="88" ry="28"/><ellipse cx="250" cy="67" rx="70" ry="30"/><ellipse cx="340" cy="63" rx="72" ry="40"/></g><g stroke="#416483" stroke-width="3"><path d="M238 122l-14 38M280 122l-14 38M322 122l-14 38M362 122l-14 38"/></g><text x="70" y="245">Cool air</text><text x="492" y="250">Warm air</text><text x="290" y="25" text-anchor="middle" font-weight="bold">Rising moist air · cloud / rain</text><text x="350" y="308" text-anchor="middle">Cold front surface</text>',
 proFog:'<rect x="0" y="30" width="680" height="250" fill="#dce8ef"/><circle cx="580" cy="65" r="30" fill="#f6e1a9"/><circle cx="594" cy="54" r="28" fill="#dce8ef"/><path d="M0 280H680V310H0Z" fill="#65866c"/><g stroke="#869aa2" stroke-width="6" stroke-linecap="round" opacity=".65"><path d="M50 246H620M30 263H650M90 226H600"/></g><path d="M200 166V100" stroke="#417a96" stroke-width="3" marker-end="url(#wxArrow)"/><path d="M340 166V100" stroke="#417a96" stroke-width="3" marker-end="url(#wxArrow)"/><path d="M480 166V100" stroke="#417a96" stroke-width="3" marker-end="url(#wxArrow)"/><text x="340" y="35" text-anchor="middle" font-weight="bold">Overnight heat loss</text><text x="340" y="199" text-anchor="middle">Air near dew point</text><text x="340" y="300" text-anchor="middle" fill="#fff">Cool ground · shallow fog</text>',
 proMicroburst:'<path d="M20 280H660" stroke="#577657" stroke-width="5"/><g fill="#a4b7c6"><ellipse cx="340" cy="65" rx="153" ry="36"/><ellipse cx="290" cy="45" rx="82" ry="25"/><ellipse cx="395" cy="45" rx="82" ry="27"/></g><path d="M340 93V225" stroke="#c45c38" stroke-width="8" fill="none" marker-end="url(#wxArrow)"/><path d="M340 225Q240 265 80 265" stroke="#c45c38" stroke-width="8" fill="none" marker-end="url(#wxArrow)"/><path d="M340 225Q440 265 600 265" stroke="#c45c38" stroke-width="8" fill="none" marker-end="url(#wxArrow)"/><text x="480" y="140" text-anchor="middle" font-weight="bold">Strong downdraft</text><text x="130" y="245">Outflow</text><text x="515" y="245">Outflow</text><text x="340" y="309" text-anchor="middle">Rapid wind changes near ground</text>'
};
function weatherGraphic(fig){if(FIGURES[fig])return FIGURES[fig].svg;return `<svg viewBox="0 0 680 330" class="pro-diagram" role="img" aria-label="Illustrative aviation weather process"><defs><marker id="wxArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L7 4L0 8Z" fill="#c45c38"/></marker></defs><rect width="680" height="330" rx="10" fill="#f4f7f7"/><g font-family="system-ui" font-size="18" fill="#183746">${weatherArt[fig]}</g></svg>`}
let weatherVisualIndex=0;
function showWeatherVisual(i=weatherVisualIndex,choice=null,order=shuffle([0,1,2])){screen='proWeather';weatherVisualIndex=i;const [title,fig,desc,key,q,opts]=WEATHER_VISUALS[i];app.innerHTML=pageTop('Visual weather lessons','Drills','drills')+`<section class="card"><div class="row between"><h2>${esc(title)}</h2><span class="tag">${i+1}/${WEATHER_VISUALS.length}</span></div><div class="pro-visual">${weatherGraphic(fig)}</div><p>${esc(desc)}</p><h3>${esc(q)}</h3><div class="answers">${order.map(j=>`<button class="choice ${choice!==null&&j===0?'correct':''} ${choice===j&&j!==0?'wrong':''}" data-weather="${j}" ${choice!==null?'disabled':''}>${esc(opts[j])}</button>`).join('')}</div>${choice!==null?`<div class="feedback ${choice===0?'good':'bad'}"><h3>${choice===0?'Correct':'Not quite'}</h3><p>Correct: ${esc(opts[0])}. ${esc(desc)}</p><button data-pro-lesson="${key}">Review lesson</button></div>`:''}<div class="questionNav row between"><button id="prevWeather" ${i===0?'disabled':''}>← Previous</button><button class="primary" id="nextWeather">${i===WEATHER_VISUALS.length-1?'Finish':'Next →'}</button></div></section>`+footer();app.querySelectorAll('[data-weather]').forEach(b=>b.onclick=()=>{drillResult('visualwx'+i,+b.dataset.weather===0);showWeatherVisual(i,+b.dataset.weather,order)});$('prevWeather').onclick=()=>showWeatherVisual(i-1);$('nextWeather').onclick=()=>i===WEATHER_VISUALS.length-1?showDrills():showWeatherVisual(i+1);bindPro();goTop()}
// Multi-step fictional missions. These drills are deliberately independent of the exam bank.
const MISSIONS=[
 {title:'Roof inspection near a towered airport',brief:'You plan a 150-ft AGL roof inspection in active Class D. The FAA facility grid shows 100 ft. Weather is clear, and the property owner has given permission.',steps:[
 ['Which approval is still needed?',['An applicable controlled-airspace authorization','None, because the grid is published','Only the property owner’s permission'],'The grid is a planning value, not an airspace authorization. Obtain an authorization that covers your proposed altitude and location.','1:10'],
 ['Your approval is limited to 100 ft AGL. The roof extends to 110 ft. What should you do?',['Change the plan to remain within the approval or seek appropriate further authorization','Use the structure exception to ignore the authorization','Fly at 150 ft because the drone is small'],'The structure rule cannot override the authorization’s limits.','0:5'],
 ['A crewed helicopter approaches the site at low altitude. What is the proper action?',['Yield, remain well clear and safely lower or land as appropriate','Maintain current path because authorization grants priority','Climb above it immediately'],'A remote pilot must yield to crewed aircraft; airspace authorization is not exclusive access.','0:8']]},
 {title:'Beach photography with a compact drone',brief:'You have a 245 g camera drone. The job is paid photography over a beach with several bystanders. The planned add-on guards weigh 15 g.',steps:[
 ['What is the final aircraft mass after adding guards?',['260 g','245 g','230 g'],'All attached equipment counts. 245 + 15 = 260 grams.','0:19'],
 ['Can the guarded drone qualify for Category 1 on these facts?',['No; its weight exceeds 0.55 lb','Yes; any guard establishes Category 1','Yes; the original aircraft weighed less than 250 g'],'The finished configured aircraft is over the Category 1 weight limit; guards do not provide automatic Category 2 eligibility.','0:10'],
 ['What is the safest compliant plan if no other applicable category or exception is established?',['Reposition and avoid flying over unprotected nonparticipants','Assume everyone watching is a participant','Hover above them briefly because the drone is small'],'Avoid overflight of unprotected nonparticipants absent a valid category or protection exception.','0:20']]},
 {title:'Evening coastal survey',brief:'Sunset is approaching. A coastal survey depends on low-level flight. A weather report shows 2 SM visibility, OVC008, and temperature 24°C, dewpoint 23°C.',steps:[
 ['Does the reported visibility alone demonstrate the normal minimum is met?',['No; 2 SM is below the 3-SM requirement from the control station','Yes; a two-mile drone range is enough','Yes; visibility is nautical miles'],'Flight visibility must meet the Part 107 minimum measured from the control station; this report signals a concern requiring assessment.','0:6'],
 ['What does OVC008 mean?',['Overcast ceiling at 800 ft AGL','Overcast at 8,000 ft MSL','Visibility 8 miles'],'OVC identifies overcast, and the group is in hundreds of feet AGL.','2:2'],
 ['What does the close temperature–dewpoint spread suggest?',['Potential fog or low cloud formation; reevaluate conditions before flight','Guaranteed clear weather','A guarantee that winds are calm'],'A small spread indicates air is close to saturation. Do not launch without adequate conditions.','2:4']]},
 {title:'Mapping a site on a hot afternoon',brief:'A fixed-wing mapping drone is operating from a high-elevation site on a very warm afternoon. The payload has been increased since the last successful mission.',steps:[
 ['How does higher density altitude generally affect performance?',['Reduced aerodynamic performance margins','Improved lift and climb performance in every case','No effect on the aircraft'],'Less dense air generally reduces aerodynamic performance. Check manufacturer performance limitations.','2:9'],
 ['What should you confirm after adding the payload?',['Total mass, center of gravity, attachment and performance limits','Only the camera’s memory capacity','No checks if autopilot is installed'],'Payload affects weight, balance, attachment integrity and performance.','3:8'],
 ['An unexpected wind gust creates a risky recovery situation. What should you do?',['Use a safe contingency landing procedure or discontinue as appropriate','Continue to preserve schedule','Ignore it because the drone was tested before'],'Flight conditions may change; safety and manufacturer procedures take priority over schedule.','4:7']]},
 {title:'Night infrastructure inspection',brief:'An inspection will continue after sunset at a site with overhead wires and a tower nearby. The remote pilot is current and has completed applicable night knowledge training.',steps:[
 ['What lighting condition is essential for ordinary night operation?',['Anti-collision lighting visible at least 3 statute miles, with a sufficient flash rate','A flashlight held by the observer only','A steady white light visible at 100 feet'],'Required anti-collision lighting and training are distinct conditions.','0:9'],
 ['Why survey the site in daylight first?',['Wires and unlit hazards may be hard to see at night','Night flights remove the wire hazard','Every wire appears on sectional charts'],'Thin or unlit obstacles may not be visible, detected or charted.','1:28'],
 ['A bright work light causes the pilot to lose sight of the drone’s position. What should happen?',['Safely discontinue until visual awareness is restored','Rely only on the video feed','Continue because lighting is bright'],'Required visual line of sight and situational awareness must be maintained. Glare can impair vision.','4:20']]},
 {title:'Battery and control-link problem',brief:'While surveying a rural field, the drone warns of unreliable navigation. The remote PIC notices the battery is depleting faster than expected. A safe open landing area is available.',steps:[
 ['What can loss of usable GPS affect?',['Position hold and navigation modes','The existence of the pilot certificate','Every propeller must stop immediately'],'Aircraft responses vary by design; review the aircraft’s manual and contingency behavior.','4:25'],
 ['What is the best operational priority?',['Safely land in a suitable clear area using the applicable procedure','Continue mapping until the planned end','Fly farther away to try to recover the signal'],'Terminate safely when flight reliability or battery reserve is doubtful.','4:6'],
 ['After landing, you discover a swollen battery. What should occur before the next flight?',['Remove it from service and follow manufacturer handling/disposal guidance','Recharge it immediately for another flight','Wrap it tightly and reinstall it'],'A damaged or swollen lithium battery creates a fire and failure risk. Do not reuse unsafe equipment.','3:10']]},
 {title:'Roadside real estate video',brief:'A Category 2 eligible aircraft is proposed for video along an unrestricted public road. There is no closed-access site. Cars are continuously moving through the intended route.',steps:[
 ['Can the drone maintain prolonged flight directly over occupied moving vehicles on these facts?',['No; sustained flight over them is not permitted in this situation','Yes; Category 2 always permits it','Yes; the pilot has a remote certificate'],'For Categories 1–3, the moving-vehicle conditions include restricted-access/notice or no sustained flight over moving vehicles.','0:12'],
 ['Which plan is preferable?',['Choose a route offset from the roadway and avoid conflicts','Hover above the traffic to capture a better shot','Assume slow vehicles are stationary'],'Plan separation rather than relying on regulatory edge cases.','4:0'],
 ['The client pressures you to get a risky shot. Who makes the final decision?',['The remote PIC','The client','The driver of the nearest vehicle'],'The remote PIC has final authority and responsibility for safe operation.','0:2']]}
];
let missionIndex=0,missionStep=0,missionScore=0,missionChoice=null,missionOrder=[0,1,2];
function showScenarios(){screen='proScenarioList';app.innerHTML=pageTop('Flight scenario challenges','Drills','drills')+`<section class="card homehero"><h2>Think like a remote pilot</h2><p>Work through fictional missions one decision at a time. Each scenario combines concepts from the test. These are educational examples, not operational flight approvals.</p></section><div class="stack" style="margin-top:14px">${MISSIONS.map((m,i)=>`<section class="card pro-compact"><div><h3>${esc(m.title)}</h3><p class="small muted">3 decisions ${pro().missionBest?.[i]!=null?'· Best '+pro().missionBest[i]+'/3':''}</p></div><button data-mission="${i}">Start scenario</button></section>`).join('')}</div>`+footer();app.querySelectorAll('[data-mission]').forEach(b=>b.onclick=()=>{missionIndex=+b.dataset.mission;missionStep=0;missionScore=0;missionChoice=null;missionOrder=shuffle([0,1,2]);showMission()});bindPro();goTop()}
function showMission(){screen='proScenario';const m=MISSIONS[missionIndex],step=m.steps[missionStep];app.innerHTML=pageTop(m.title,'Scenarios','scenarios')+`<section class="card"><p class="tag">Decision ${missionStep+1}/${m.steps.length}</p><div class="progress"><div style="width:${100*(missionStep+1)/m.steps.length}%"></div></div><p class="muted">${esc(m.brief)}</p><h2>${esc(step[0])}</h2><div class="answers">${missionOrder.map(i=>`<button class="choice ${missionChoice!==null&&i===0?'correct':''} ${missionChoice===i&&i!==0?'wrong':''}" data-mission-answer="${i}" ${missionChoice!==null?'disabled':''}>${esc(step[1][i])}</button>`).join('')}</div>${missionChoice!==null?`<div class="feedback ${missionChoice===0?'good':'bad'}"><h3>${missionChoice===0?'Correct':'Not quite'}</h3><p>${esc(step[2])}</p><button data-pro-lesson="${step[3]}">Review lesson</button></div><button class="primary wide" style="margin-top:14px" id="nextMission">${missionStep===m.steps.length-1?'See result':'Next decision'}</button>`:''}</section>`+footer();app.querySelectorAll('[data-mission-answer]').forEach(b=>b.onclick=()=>{missionChoice=+b.dataset.missionAnswer;if(missionChoice===0)missionScore++;showMission()});if($('nextMission'))$('nextMission').onclick=()=>{if(missionStep<m.steps.length-1){missionStep++;missionChoice=null;missionOrder=shuffle([0,1,2]);showMission()}else{const x=pro();x.missionBest=x.missionBest||{};x.missionBest[missionIndex]=Math.max(x.missionBest[missionIndex]||0,missionScore);proSave();app.innerHTML=pageTop('Scenario complete','Scenarios','scenarios')+`<section class="card homehero"><h2>${esc(m.title)}</h2><div class="score">${missionScore}/${m.steps.length}</div><p>Review the linked concepts and return to the challenge when ready.</p><button class="primary" data-pro="scenarios">Choose next scenario</button></section>`+footer();bindPro();goTop()}};bindPro();goTop()}
const baseDrills=showDrills;
showDrills=function(){baseDrills();app.querySelector('.footer')?.insertAdjacentHTML('beforebegin',`<h2 class="sectiontitle">Interactive learning</h2><div class="toolgrid">${proTile('explorer','Airspace explorer','Move an aircraft through airspace layers')}${proTile('symbols','Chart symbol library','Learn the legend and chart markings')}${proTile('traffic','Airport traffic trainer','Visualize runway and traffic patterns')}${proTile('weatherVisual','Weather diagrams','Explore seven weather concepts')}${proTile('scenarios','Mission challenges','Seven realistic flight scenarios')}${proTile('glossary','Aviation glossary',`Search ${GLOSSARY.length} aviation terms`)}</div>`);bindPro()};
const baseProgress=showProgress;
showProgress=function(){baseProgress();const p=pro(),finished=hist.filter(h=>Number.isFinite(h.seconds)),totalTime=finished.reduce((sum,h)=>sum+h.seconds,0),mocks=hist.filter(h=>h.mode==='exam'&&h.total===60).slice(0,8).reverse();const diag=p.diagnostic;const trend=mocks.length?`<div class="pro-chart" aria-label="Recent mock exam scores">${mocks.map(h=>{const pc=Math.round(100*h.correct/h.total);return `<div class="pro-bar-col"><span>${pc}%</span><div class="pro-bar-track"><div style="height:${pc}%;background:${h.seconds>7200?'#e4a84d':'var(--teal)'}"></div></div><small>${esc(new Date(h.date).toLocaleDateString(undefined,{month:'numeric',day:'numeric'}))}</small></div>`}).join('')}</div><p class="small muted">Gold: over time. Practice target ≥85%; actual passing score 70%.</p>`:'<p class="muted">Complete a full timed mock to see score trends.</p>';app.querySelector('h1').insertAdjacentHTML('afterend',`<section class="card pro-compact"><div><h2>Study summary</h2><p class="muted">${(totalTime/3600).toFixed(1)} hours in retained completed sessions · ${hist.length} sessions · ${Object.keys(p.bookmarks).length} bookmarked</p></div><button data-pro="plan">Study plan</button></section>`);app.querySelector('.footer')?.insertAdjacentHTML('beforebegin',`<div class="stack" style="margin-top:14px"><section class="card"><h2>Mock exam trend</h2>${trend}</section>${diag?`<section class="card"><h2>Diagnostic baseline</h2><p>${fmtPct(diag.k,diag.n)} · ${esc(new Date(diag.date).toLocaleDateString())}</p><button data-pro="diagnostic">View baseline</button></section>`:''}<section class="card"><h2>Recommended review</h2>${lessonSuggestions(4)}</section><div class="toolgrid">${proTile('library','Saved & notes','Review your bookmarked items')}${proTile('settings','Settings & backup','Appearance and progress export')}${proTile('standards','Course coverage','Track FAA task groups')}${proTile('about','About & source review','Privacy and release history')}</div></div>`);bindPro()};
// Settings and user-controlled transfer. No account, analytics, advertising SDK, or backend.
function applyAppearance(){const s=pro().settings,theme=['light','dark','system'].includes(s.theme)?s.theme:'system',dark=theme==='dark'||theme==='system'&&window.matchMedia?.('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.dataset.font=s.font==='large'?'large':s.font==='xlarge'?'xlarge':'normal';const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=dark?'#132630':'#142e42'}
function backupText(){return JSON.stringify({format:'remote-pilot-prep-backup',schema:1,version:PRO_VERSION,created:new Date().toISOString(),questionState:state,history:hist,session,tutorial:tutorialState},null,2)}
function downloadBackup(){const blob=new Blob([backupText()],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Part107-Study-Backup-'+todayKey()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
function boundedNumber(v,max=1e12){return Number.isFinite(v)&&v>=0&&v<=max}
function validLesson(k){const [d,p]=String(k).split(':').map(Number);return /^\d+:\d+$/.test(k)&&!!TUTORIALS[d]?.cards[p]}
function validateBackup(raw){if(!obj(raw)||raw.format!=='remote-pilot-prep-backup'||raw.schema!==1||!obj(raw.questionState)||!obj(raw.questionState.stats)||!Array.isArray(raw.history)||!obj(raw.tutorial))throw Error('Not a recognized Part 107 backup file.');const st=raw.questionState,stats={};for(const [id,x] of Object.entries(st.stats)){if(!byId[id]||!obj(x)||!boundedNumber(x.attempts,1e7)||!boundedNumber(x.correct,1e7)||x.correct>x.attempts||typeof x.last!=='boolean')throw Error('This backup contains invalid question statistics.');const y={attempts:x.attempts,correct:x.correct,last:x.last};for(const k of ['firstAttempts','firstCorrect','streak'])if(boundedNumber(x[k],1e7))y[k]=x[k];for(const k of ['lastFirstAt','due'])if(boundedNumber(x[k],1e14))y[k]=x[k];for(const k of ['lastFirst','lastValidation'])if(typeof x[k]==='boolean')y[k]=x[k];if(['unknown','guess','unsure','sure'].includes(x.confidence))y.confidence=x.confidence;stats[id]=y}
 const history=raw.history.slice(0,40).map(h=>{if(!obj(h)||!['study','exam','diagnostic','recurrent'].includes(h.mode)||!boundedNumber(h.date,1e14)||!boundedNumber(h.seconds,31536000)||!boundedNumber(h.correct,1e4)||!boundedNumber(h.total,1e4)||h.total===0||h.correct>h.total)throw Error('Invalid session history in backup.');return {mode:h.mode,date:h.date,seconds:h.seconds,correct:h.correct,total:h.total,freshSet:[1,2].includes(h.freshSet)?h.freshSet:null,freshNew:h.freshNew===true}});
 const tutorial={learned:{},positions:{}};if(!obj(raw.tutorial.learned)||!obj(raw.tutorial.positions))throw Error('Invalid tutorial progress.');for(const [key,v] of Object.entries(raw.tutorial.learned))if(validLesson(key)&&typeof v==='boolean')tutorial.learned[key]=v;for(const [d,p] of Object.entries(raw.tutorial.positions))if(Number.isInteger(p)&&TUTORIALS[d]?.cards[p])tutorial.positions[d]=p;
 const sx=obj(st.pro)?st.pro:{},x={bookmarks:{},lessonBookmarks:{},notes:{},lessonNotes:{},reports:[],settings:{theme:'system',font:'normal'},plan:{}};for(const [prop,valid] of [['bookmarks',k=>!!byId[k]],['lessonBookmarks',validLesson],['notes',k=>!!byId[k]],['lessonNotes',validLesson]]){if(obj(sx[prop]))for(const [k,v] of Object.entries(sx[prop]))if(valid(k)){if(prop.toLowerCase().includes('notes')){if(typeof v==='string'&&v.length<=2000)x[prop][k]=v}else if(v===true)x[prop][k]=true}}
 x.pilot=validatePilot(sx.pilot);
 if(typeof sx.lastLesson==='string'&&validLesson(sx.lastLesson))x.lastLesson=sx.lastLesson;
 if(sx.settings?.home==='pilot')x.settings.home='pilot';
 if(obj(sx.settings)){if(['system','light','dark'].includes(sx.settings.theme))x.settings.theme=sx.settings.theme;if(['normal','large','xlarge'].includes(sx.settings.font))x.settings.font=sx.settings.font}
 if(obj(sx.plan)&&(!sx.plan.date||/^\d{4}-\d\d-\d\d$/.test(sx.plan.date))&&[10,15,20,25,30,45,60,90,120].includes(sx.plan.minutes))x.plan={date:sx.plan.date||'',minutes:sx.plan.minutes};x.onboarded=sx.onboarded===true;
 if(Array.isArray(sx.reports))x.reports=sx.reports.slice(0,30).filter(r=>obj(r)&&byId[r.qid]&&typeof r.body==='string'&&r.body.length<=1500&&typeof r.type==='string'&&r.type.length<=60&&boundedNumber(r.date,1e14)).map(r=>({qid:r.qid,type:r.type,body:r.body,date:r.date}));
 if(obj(sx.diagnostic)&&boundedNumber(sx.diagnostic.date,1e14)&&sx.diagnostic.n===25&&boundedNumber(sx.diagnostic.k,25)&&Array.isArray(sx.diagnostic.areas)&&sx.diagnostic.areas.length===5&&sx.diagnostic.areas.every(a=>a.n===5&&boundedNumber(a.k,5)))x.diagnostic={date:sx.diagnostic.date,k:sx.diagnostic.k,n:25,areas:sx.diagnostic.areas.map(a=>({n:5,k:a.k}))};
 if(obj(sx.missionBest))x.missionBest=Object.fromEntries(Object.entries(sx.missionBest).filter(([k,v])=>/^\d+$/.test(k)&&+k<MISSIONS.length&&Number.isInteger(v)&&v>=0&&v<=3));
 const drills={};if(obj(st.drills))for(const [key,v] of Object.entries(st.drills))if(/^(c|w|traffic|visualwx)\d{1,3}$/.test(key)&&obj(v)&&v.attempted===true)drills[key]={attempted:true,first:v.first===true,last:v.last===true};
 let sess=null;if(raw.session!=null){const r=raw.session;if(!obj(r)||!['study','exam'].includes(r.mode)||typeof r.kind!=='string'||r.kind.length>150||!Array.isArray(r.items)||r.items.length<1||r.items.length>BANK.length||!Number.isInteger(r.pos)||r.pos<0||r.pos>=r.items.length||!boundedNumber(r.start,1e14)||!(r.end===null||boundedNumber(r.end,1e14))||typeof r.done!=='boolean')throw Error('Invalid active session.');const itemIds=new Set();const items=r.items.map(i=>{if(!obj(i)||!byId[i.id]||itemIds.has(i.id)||!Array.isArray(i.order)||String([...i.order].sort())!=='0,1,2'||![null,0,1,2].includes(i.answer)||![null,0,1,2].includes(i.checked)||![null,0,1,2].includes(i.first))throw Error('Invalid or repeated item in active session.');itemIds.add(i.id);return {...item(byId[i.id],i.valid===true),id:i.id,valid:i.valid===true,order:i.order,answer:i.answer,checked:i.checked,first:i.first,flag:i.flag===true,confidence:['guess','unsure','sure'].includes(i.confidence)?i.confidence:null}});sess={mode:r.mode,kind:r.kind,items,pos:r.pos,start:r.start,end:r.end,done:r.done,freshSet:[1,2].includes(r.freshSet)?r.freshSet:null,freshNew:r.freshNew===true}}
 return {state:{stats,pro:x,freshUsed:[...new Set((Array.isArray(st.freshUsed)?st.freshUsed:[]).filter(n=>[1,2].includes(n)))],drills},history,tutorial,session:sess}}
function restoreBackup(text){if(typeof text!=='string'||text.length>3000000)throw Error('Backup is too large.');const restored=validateBackup(JSON.parse(text));if(!confirm('Replace this device’s current study data and pilot records with the backup? Export your current data first if you want to keep it.'))return false;state=restored.state;hist=restored.history;session=restored.session;tutorialState=restored.tutorial;save();saveTutorial();applyAppearance();showProgress();return true}
function showSettings(){screen='proSettings';const x=pro(),s=x.settings;app.innerHTML=pageTop('Settings','Progress','progress')+`<div class="stack"><section class="card"><h2>Home & appearance</h2><label class="field">Default home<select id="homeView9"><option value="study">Exam prep</option><option value="pilot" ${s.home==='pilot'?'selected':''}>Certified pilot</option></select></label><p class="muted small">Switch views anytime. Both use the same progress and records on this device.</p><label class="field">Theme<select id="themeSelect">${['system','light','dark'].map(k=>`<option value="${k}" ${s.theme===k?'selected':''}>${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select></label><label class="field" style="margin-top:12px">Text size<select id="fontSelect">${[['normal','Standard'],['large','Large'],['xlarge','Extra large']].map(([k,v])=>`<option value="${k}" ${s.font===k?'selected':''}>${v}</option>`).join('')}</select></label><p class="small muted" style="margin:12px 0 0">Uses large touch targets, keyboard navigation, visible focus indicators, and color plus text for answer feedback. Historical charts remain in their original colors.</p></section><section class="card"><h2>Backup & transfer progress</h2><p>Export your scores, session, learned lessons, bookmarks, notes, pilot records, settings and review schedule into one file. Store it privately; importing a backup replaces this device’s saved progress.</p><div class="row"><button class="primary" id="exportBackup">Export backup file</button><button id="copyBackup">Copy backup text</button></div><label class="field" style="margin-top:16px">Import backup file<input type="file" id="backupFile" accept=".json,application/json"></label><details style="margin-top:12px"><summary>Or paste backup text</summary><textarea id="backupPaste" rows="5" placeholder="Paste a previously exported backup"></textarea><button id="restoreText">Restore from text</button></details><p id="backupStatus" class="small muted" role="status"></p></section><section class="card"><h2>Help and information</h2><div class="toolgrid">${proTile('report','Report an issue','Save a draft or open public feedback')}${proTile('about','About & privacy','Source review and release notes')}${proTile('orientation','How to use the course','A guided starting point')}${proTile('resources','FAA resources','Official documents and figures')}</div></section></div>`+footer();$('homeView9').onchange=e=>{s.home=e.target.value;proSave()};$('themeSelect').onchange=e=>{s.theme=e.target.value;proSave();applyAppearance()};$('fontSelect').onchange=e=>{s.font=e.target.value;proSave();applyAppearance()};$('exportBackup').onclick=downloadBackup;$('copyBackup').onclick=async()=>{try{await navigator.clipboard.writeText(backupText());$('backupStatus').textContent='Backup copied. Store it somewhere private.'}catch(e){$('backupStatus').textContent='Clipboard access unavailable. Use Export backup file instead.'}};$('backupFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>3000000)throw Error('Backup file is too large.');restoreBackup(await file.text())}catch(err){$('backupStatus').textContent='Import failed: '+err.message;e.target.value=''}};$('restoreText').onclick=()=>{try{restoreBackup($('backupPaste').value)}catch(err){$('backupStatus').textContent='Import failed: '+err.message}};bindPro();goTop()}
function showAbout(){screen='proAbout';app.innerHTML=pageTop('About & source review','Settings','settings')+`<div class="stack"><section class="card"><div class="row"><img src="./icon-192.png" alt="Remote Pilot Prep icon" width="56" height="56" style="border-radius:12px"><div><h2 style="margin:0">Remote Pilot Prep</h2><p class="small muted" style="margin:0">Independent Part 107 study course · v${PRO_VERSION}</p></div></div><p style="margin-top:14px">Free independent preparation. Not affiliated with or endorsed by the FAA, PSI, or an aircraft manufacturer. No pass guarantee. Questions use independently authored scenarios and adapted public sample concepts, not confidential test material.</p><p>Historical charts and simplified diagrams are for study only, not navigation or operational authorization.</p></section><section class="card"><h2>Source review</h2><p>Reference index reviewed ${PRO_DATE}. The bank has been mechanically checked for valid lesson and figure links, distinct answer choices and duplicate question text. An AI-assisted review covered all ${BANK.length} questions, choices and explanations, ${tutorialTotal} lessons, visual drills, scenarios, glossary and quick references. Independent instructor verification is still pending. <a href="https://github.com/wdmarshall-gif/FAA-part-107/blob/main/REVIEW.md" target="_blank" rel="noopener">See the item review log</a>.</p><p>Practice → Study → Commonly missed topics combines instructor reports with the <a href="https://www.faa.gov/data_research/aviation_data_statistics/test_statistics/frequently_missed_acs_codes_fy_2025_2q.pdf" target="_blank" rel="noopener">FAA report for July 2024 to June 2025</a>. Its UAG entry is Declaration of Compliance (UA.I.E.K13). The other topics are practice recommendations.</p><ul class="resource"><li><a href="${links.acs}" target="_blank" rel="noopener">FAA Remote Pilot ACS (FAA-S-ACS-10B)</a> · curriculum task groups.</li><li><a href="${links.psi}" target="_blank" rel="noopener">PSI UAG bulletin (effective September 29, 2025)</a> · test specifications and current study weighting.</li><li><a href="${links.matrix}" target="_blank" rel="noopener">FAA knowledge testing matrix</a> · 60 scored, 120 minutes, passing score 70%.</li><li><a href="${links.part107}" target="_blank" rel="noopener">Current 14 CFR Part 107</a> · regulations.</li><li><a href="${links.people}" target="_blank" rel="noopener">FAA operations over people</a> · overflight categories.</li><li><a href="${links.rid}" target="_blank" rel="noopener">FAA Remote ID</a> · requirements.</li><li><a href="${links.charts}" target="_blank" rel="noopener">FAA Chart User’s Guide</a> and <a href="${links.supp}" target="_blank" rel="noopener">testing supplement</a> · chart study.</li><li><a href="${links.aim}" target="_blank" rel="noopener">Aeronautical Information Manual</a> and <a href="${links.phak}" target="_blank" rel="noopener">Pilot’s Handbook of Aeronautical Knowledge</a> · aviation concepts.</li></ul><button data-pro="standards" class="wide">View curriculum mapping</button></section><section class="card"><h2>Test-day checklist</h2><ol><li>Use IACRA to obtain an FAA Tracking Number before scheduling.</li><li>Schedule the UAG knowledge test through PSI, and verify the current identification/address requirements and testing-center instructions.</li><li>Complete timed mocks without looking up answers. Review the concepts you miss rather than memorizing letters.</li><li>After passing, follow the FAA application steps for issuance of your remote pilot certificate.</li></ol><p><a href="https://iacra.faa.gov/" target="_blank" rel="noopener">IACRA</a> · <a href="https://faa.psiexams.com/" target="_blank" rel="noopener">PSI exam scheduling</a> · <a href="https://www.faa.gov/uas/commercial_operators" target="_blank" rel="noopener">FAA certification steps</a></p></section><section class="card"><h2>Privacy</h2><p>There is no account, shared score database, or in-app analytics tracking. Your scores, study plan, notes, pilot records, bookmarks and reports stay in browser storage on this device. The site is publicly hosted on GitHub Pages; its host may process standard web request data. External FAA/PSI/GitHub links follow their own privacy practices. Export backups privately; opening a public GitHub issue can share its contents.</p><p>Clearing website data, removing a web app or changing devices may remove or isolate your progress. Back up your progress before clearing data.</p></section><section class="card"><h2>Release history</h2><div class="pro-list"><article class="pro-saved-item"><strong>9.0 · ${PRO_DATE}</strong><p>Personalized exam prep and pilot home screens, Quick 10, targeted review and lesson resume.</p></article><article class="pro-saved-item"><strong>8.0 · ${PRO_DATE}</strong><p>Night operations, recurrent prep, pilot records and calendar reminders.</p></article><article class="pro-saved-item"><strong>7.0 · ${PRO_DATE}</strong><p>Question and lesson review, chart and diagram corrections, 46 public sample topics, direct lesson navigation and a simpler study dashboard.</p></article><article class="pro-saved-item"><strong>6.0 · December 16, 2026</strong><p>Guided study plans, diagnostic, bookmarks and notes, course index, source audit, additional lessons and questions, visual trainers, backup, accessible appearance settings and feedback drafts.</p></article><article class="pro-saved-item"><strong>5.0 · December 2026</strong><p>550-question bank, two reserved mock exams, spaced review, confidence tracking, chart and weather drills, quick references, mobile navigation.</p></article><article class="pro-saved-item"><strong>4.0 and earlier</strong><p>Initial offline practice exam, historical FAA charts, linked tutorial course and recall cards.</p></article></div></section></div>`+footer();bindPro();goTop()}
function showPilotFromProgress(){showPilot()}
const proResetProgress=showProgress;
showProgress=function(){proResetProgress();app.querySelector('h1').insertAdjacentHTML('afterend','<button class="jumpLink" id="trackDates8">Pilot tools · currency and aircraft ›</button>');$('trackDates8').onclick=showPilotFromProgress;const btn=$('reset');if(btn)btn.onclick=()=>{if(confirm('Reset question history, active session, reviews, diagnostic and drill results? Your bookmarks, notes, plan, settings and learned lessons will remain.')){const x=pro();delete x.diagnostic;delete x.missionBest;state={stats:{},freshUsed:[],drills:{},pro:x};hist=[];session=null;save();showProgress()}}};
function showCalculator(){let dialog=$('calcDialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='calcDialog';dialog.className='pro-calculator';dialog.innerHTML='<div class="row between"><h2>Calculator</h2><button id="closeCalc">Close ×</button></div><output id="calcDisplay" class="calc-display" aria-live="polite">0</output><div id="calcKeys" class="calc-grid"></div><p class="small muted">Four-function practice calculator.</p>';document.body.append(dialog);$('closeCalc').onclick=()=>dialog.close()}let first=null,op=null,next=false,value='0';const render=()=>{$('calcDisplay').textContent=(first!==null&&op?first+' '+op+'  ':'')+value};const compute=()=>{if(first===null||!op||next)return;const v=Number(value);const r=op==='+'?first+v:op==='−'?first-v:op==='×'?first*v:first/v;value=Number.isFinite(r)?String(+r.toPrecision(10)):'Error';first=null;op=null;next=true};const keys=['C','±','⌫','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];$('calcKeys').innerHTML=keys.map(k=>`<button data-calc="${k}" ${k==='='?'class="primary"':''}>${k}</button>`).join('');$('calcKeys').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.calc;if(k==='C'){first=null;op=null;next=false;value='0'}else if(k==='±'){if(value!=='0'&&value!=='Error')value=value.startsWith('-')?value.slice(1):'-'+value}else if(k==='⌫'){value=value.length>1?value.slice(0,-1):'0';if(value==='-')value='0'}else if(['+','−','×','÷'].includes(k)){if(value==='Error')return;if(!next)compute();first=Number(value);op=k;next=true}else if(k==='='){compute()}else{if(next||value==='Error'){value='0';next=false}if(k==='.'){if(!value.includes('.'))value+='.'}else if(value.length<14)value=value==='0'?k:value+k}render()});render();dialog.showModal()}
const proQuestion=showQuestion;
showQuestion=function(keep=false){proQuestion(keep);
if(screen==='question'){
 const move=id=>{const el=$(id);el.focus({preventScroll:true});el.scrollIntoView({block:'start'})};
 $('goGrid').onclick=()=>move('navPanel');$('goQuestion').onclick=()=>move('questionCard');
}
if(session&&screen==='question'&&!session.done){const tag=$('questionCard').querySelector('.row.between');tag?.insertAdjacentHTML('beforeend','<button id="calculatorBtn" class="small">Calculator</button>');if($('calculatorBtn'))$('calculatorBtn').onclick=showCalculator}}
const originalNavSync=syncNav;
syncNav=function(){const map={weakAreas:'practice',pilot:'home',night:'learn',recurrent:'learn',proPlan:'home',proOrientation:'home',proDiagnostic:'practice',proSaved:'learn',proStandards:'learn',proGlossary:'learn',proExplorer:'drills',proSymbols:'drills',proTraffic:'drills',proWeather:'drills',proScenario:'drills',proScenarioList:'drills',proSettings:'progress',proAbout:'progress',proReports:'progress',proReportQ:'practice'};if(!map[screen])return originalNavSync();document.querySelectorAll('#mainNav [data-nav]').forEach(b=>{if(b.dataset.nav===map[screen])b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})};
// Initial render from base app followed by enhanced feature installation.
document.querySelectorAll('#mainNav [data-nav]').forEach(b=>b.onclick=()=>{proReturn=null;navigate(b.dataset.nav)});
new MutationObserver(syncNav).observe(app,{childList:true});
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change',()=>applyAppearance());
applyAppearance();
if('serviceWorker' in navigator){let initController=!!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange',()=>{if(initController){const banner=document.getElementById('pwa-status');if(banner){delete banner.dataset.ready;banner.textContent='Update ready · reopen app'}}initController=true})}
// Two-finger pinch for historical chart/diagram modal, preserving the pinch anchor.
(function(){const sc=$('zoomContent');if(!sc)return;let pinch=null;const distance=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);sc.addEventListener('touchstart',e=>{if(e.touches.length===2){const r=sc.getBoundingClientRect();pinch={start:distance(e),zoom,x:(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,y:(e.touches[0].clientY+e.touches[1].clientY)/2-r.top,left:sc.scrollLeft,top:sc.scrollTop};e.preventDefault()}},{passive:false});sc.addEventListener('touchmove',e=>{if(!pinch||e.touches.length!==2)return;e.preventDefault();const next=Math.max(1,Math.min(6,pinch.zoom*distance(e)/pinch.start)),ratio=next/pinch.zoom;zoom=next;updateZoom();sc.scrollLeft=(pinch.left+pinch.x)*ratio-pinch.x;sc.scrollTop=(pinch.top+pinch.y)*ratio-pinch.y},{passive:false});sc.addEventListener('touchend',()=>{pinch=null},{passive:true});sc.addEventListener('touchcancel',()=>{pinch=null},{passive:true})})();
// Compact mobile landing screens: keep daily actions above the fold.
// Course navigation. Use the same study state and session logic across all entry points.
const icons7={
  bolt:'M14 2 4 14h7l-1 8 10-12h-7l1-8Z',
  plan:'M5 5h14v16H5zM8 3v4m8-4v4M5 10h14m-10 5 2 2 4-4',
  learn:'M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2zM12 6v15',
  chart:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
  pin:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',
  exam:'M8 5H5v16h14V5h-3M8 3h8v4H8zM8 12h8m-8 4h5',
  weather:'M6 18a4 4 0 0 1 0-8 6 6 0 0 1 11.6 1A3.5 3.5 0 1 1 18 18Z',
  flight:'M2 13l8-3V5q2-6 4 0v5l8 3v2l-8-1v4l3 2v1l-5-1-5 1v-1l3-2v-4l-8 1z',
  view:'M3 12Q12-3 21 12 12 27 3 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  goal:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 12l8-8',
  settings:'M4 7h8m4 0h4M4 17h4m4 0h8M16 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'
};
function icon7(key){return `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons7[key]}"/></svg>`}
function link7(dest,icon,title,desc=''){return `<button class="task" data-pro="${dest}">${icon7(icon)}<span><strong>${title}</strong>${desc?`<small>${desc}</small>`:''}</span><span aria-hidden="true">›</span></button>`}
function section7(heading,body,extra=''){return `<section class="unit"><div class="unitTitle"><h2>${heading}</h2>${extra}</div><div class="group">${body}</div></section>`}
function title7(title,extra=''){return `<div class="vtitle"><h1>${title}</h1>${extra}</div>`}
function text7(dest,label){return `<button data-pro="${dest}" class="jumpLink">${label} ›</button>`}
function render7(content){
 app.innerHTML=notice()+`<div class="course7">${content}</div>`+footer();
 bindPro();goTop();
}
const topSettings=document.createElement('button');
topSettings.id='preferences';topSettings.innerHTML=icon7('settings');topSettings.setAttribute('aria-label','Settings and backup');topSettings.onclick=()=>proNavigate('settings');
document.querySelector('header').append(topSettings);
function switchHome(goal){
 pro().settings.home=goal;
 proSave();
 showHome();
}
function studyRoute(mode){
 mode7=mode;
 showPractice();
}
function recentTopics(r){
 return r.cats.map((c,i)=>({...c,i})).filter(c=>c.n).sort((a,b)=>a.k/a.n-b.k/b.n||b.n-a.n);
}
function showWeakAreas(){
 screen='weakAreas';proReturn=tutorialBack=null;
 const topics=recentTopics(readiness());
 const cards=topics.map(({i,k,n})=>`<button class="task" data-focus="${i}"><span><strong>${esc(CAT[i])}</strong><small>${k} of ${n} correct · ${fmtPct(k,n)}${n<5?' · Limited data':''}</small></span><span>›</span></button>`).join('');
 render7(flightHead('Weak areas')+`<div class="twins"><div><section class="brief8">
 <div class="kicker">${topics.length?'Past 30 days':'Get a baseline'}</div>
 <h2>${topics.length?'Choose a topic to practice':'Where should you focus?'}</h2>
 <p>${topics.length?'Choose a topic for 10 questions. Practice prioritizes missed, due and uncertain answers.':'Answer five questions in each area to see which topics need work. You can also start with a short mixed quiz.'}</p>
 <button data-pro="diagnostic">${topics.length?'View diagnostic':'Open diagnostic'} →</button></section></div>
 <div>${topics.length?section7('Lowest accuracy first',cards)+`<p class="muted small">Each question counts once, using your most recent first attempt. Unscored items are excluded. A few answers can give a misleading picture.</p>`:section7('Short on time?',link7('quick','bolt','Quick 10','Mixed practice with immediate feedback'))}</div></div>`);
 app.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>{
  const cat=CAT[+b.dataset.focus],qs=smartOrder(poolFor(cat)).slice(0,10);
  startCustom(qs.map(q=>q.id),'Focus · '+cat);
 });
}
function reviewDue(){
 const list=dueQuestions().sort((a,b)=>statsFor(a).due-statsFor(b).due).slice(0,15);
 if(list.length)startCustom(list.map(q=>q.id),'Due review');
 else showProgress();
}
function lessonReason(l){
 const d=Number(l.key.split(':')[0]),area=pro().diagnostic?.areas?.[d];
 if(l.st.miss)return l.st.miss+' of '+l.st.n+' missed or uncertain';
 if(area&&area.k<area.n&&!l.st.n)return 'Diagnostic · '+area.k+' of '+area.n+' in '+l.deck;
 if(l.st.n)return 'Build on your practice · '+l.deck;
 return l.deck;
}
function studyNext(r,due,lessons){
 const p=pro(),last=p.lastLesson,day=daysUntil(p.plan.date);
 const next=lessons[0],fresh=!Object.keys(state.stats).length&&!p.diagnostic&&!tutorialLearnedTotal();
 const pick=(tag,title,desc,action,run,key)=>({tag,title,desc,action,run,key});
 if(session&&!session.done){
  const type=session.kind==='recurrent'?'Recurrent assessment':session.kind==='diagnostic'?'Diagnostic':session.mode==='exam'?'Mock exam':session.kind==='night'?'Night quiz':'Practice session';
  return pick(type,'Pick up where you left off',`Question ${session.pos+1} of ${session.items.length} · ${session.items.filter(i=>i.answer!==null).length} answered`,'Resume',resume);
 }
 if(day!==0&&last&&validLesson(last)&&!tutorialState.learned[last]){
  const [d,i]=last.split(':').map(Number);
  return pick('Continue learning',TUTORIALS[d].cards[i].title,`${TUTORIALS[d].title} · Lesson ${i+1} of ${TUTORIALS[d].cards.length}`,'Resume lesson',()=>openProLesson(d,i,'home'),last);
 }
 if(fresh&&day!==0)return {...pick('Getting started','Find your starting point','25 questions · 25–40 min. Find out which topics to study first.','Open diagnostic',showDiagnostic),intro:true};
 if(day===0||r.title==='Looking ready')return pick(day===0?'Exam day':'Final review','Review the essentials','Refresh key numbers, chart symbols and common exam traps.','Quick reference',()=>navigate('reference'));
 if(next&&p.diagnostic&&!p.plan.minutes&&!p.plan.date&&!tutorialLearnedTotal()&&hist[0]?.mode==='diagnostic')
  return pick('Diagnostic complete','Plan your study time','Set a daily goal and use your results to choose the first lessons.','Build my plan',showPlan);
 if(due)return pick('Spaced review','Time for a refresher',due>15?`${due} questions due. Start with the 15 oldest.`:`${countText(due)} ready for another try.`,'Review '+Math.min(15,due),reviewDue);
 const broad=r.cats.every((c,i)=>c.n>=[15,8,5,5,8][i]);
 if(r.seen.length>=60&&broad&&r.correct/r.seen.length>=.8&&(!r.exams.length||Date.now()-r.exams[0].date>86400000))
  return pick('Exam practice','Try a timed mock exam','65 questions · 2 hours. Check your pacing across all five areas.','View exams',()=>studyRoute('exam'));
 if(next&&(next.st.miss||!r.seen.length||p.diagnostic||p.plan.minutes)){
  const [d,i]=next.key.split(':').map(Number);
  return pick(next.st.miss?'Focused review':'Next lesson',next.title,lessonReason(next),'Open lesson',()=>openProLesson(d,i,'home'),next.key);
 }
 return pick('Daily practice','Keep building your skills','15 questions selected from missed answers, uncertain topics and new material.','Start practice',()=>begin('study','smart',15));
}
function studyHome(){
 screen='home';proReturn=tutorialBack=null;
 const p=pro(),r=readiness(),due=dueQuestions().length,days=daysUntil(p.plan.date);
 const lessons=suggestedLessons(4),step=studyNext(r,due,lessons);
 const total=tutorialLearnedTotal(),pct=total===tutorialTotal?100:Math.min(99,Math.round(100*total/tutorialTotal));
 const countdown=days!=null&&days>=0?(days===0?'Exam today':days===1?'Exam tomorrow':days+' days to exam'):'';
 const hero=`<section class="runway"><div class="intro">
 <div class="kicker">${esc(step.tag)}</div><h1>${esc(step.title)}</h1><p>${esc(step.desc)}</p>
 <div class="row"><button id="mainAction">${esc(step.action)} <span aria-hidden="true">→</span></button>
 ${step.intro||step.run===showPlan?'<button class="alt7" data-pro="learn">Browse lessons</button>':countdown?`<button class="alt7" data-pro="plan">${countdown}</button>`:''}</div></div>
 <div class="metrics9">
 <button data-pro="learn" aria-label="Course progress, ${total} of ${tutorialTotal} lessons learned. Open lessons"><b>${pct}%</b>Course progress</button>
 <button data-pro="progress" aria-label="30-day accuracy, ${r.seen.length?fmtPct(r.correct,r.seen.length):'no attempts'}. View progress"><b>${fmtPct(r.correct,r.seen.length)}</b>30-day accuracy</button>
 <button data-pro="${due?'due':'progress'}" aria-label="${due} due for review. ${due?'Review up to 15 questions':'View progress'}"><b>${due}</b>Due for review</button>
 </div></section>`;
 const shortcut=(dest,icon,title,sub)=>`<button data-pro="${dest}">${icon7(icon)}<span>${title}<small>${sub}</small></span></button>`;
 const practice=`<div class="quick9"><h2>Quick practice</h2><div class="short9"  role="group" aria-label="Quick practice">
 ${shortcut('quick','bolt','Quick 10','Mixed questions')+shortcut('weak','goal','Weak areas','Focus by topic')+shortcut('mocks','exam','Mock exam','Timed practice')}</div></div>`;
 const picks=lessons.filter(l=>l.key!==step.key).slice(0,3);
 const recommendations=picks.map(l=>`<button class="task" data-pro-lesson="${l.key}"><span><strong>${esc(l.title)}</strong><small>${esc(lessonReason(l))}</small></span><span aria-hidden="true">›</span></button>`).join('');
 const recommended=section7(step.intro?'Start with the basics':'Recommended for you',recommendations||link7('drills','chart','Practice with charts and weather','Try an interactive drill'),text7('learn','All lessons'));
 const plan=p.plan.minutes?`${p.plan.minutes} min a day`:'Set a daily goal';
 const actions=`<div class="homeLinks9">${link7('plan','plan','Study plan',[countdown,plan].filter(Boolean).join(' · '))}
 <button class="task" data-pro="pilotHome">${icon7('pilot')}<span><strong>Already certified?</strong><small>Switch to pilot home</small></span><span aria-hidden="true">›</span></button></div>`;
 const first=pilotDeadlines()[0];
 const reminder=first&&first.days<=90?`<button class="flightAlert" data-pro="pilot">${esc(first.name)} · ${deadlineWords(first)} ›</button>`:'';
 render7(`<div class="home9">${hero}${reminder}<div class="layout9">${practice}${recommended}${actions}</div>
 <div class="end7"><span>${BANK.length} questions · ${tutorialTotal} lessons · v${PRO_VERSION}</span>${text7('about','Sources & privacy')}</div></div>`);
 $('mainAction').onclick=step.run;
}
showHome=function(){
 if(pro().settings.home==='pilot')return showPilot();
 studyHome();
};
let expanded7=null,query7='';
showTutorialHome=function(){
 screen='tutorialHome';tutorialBack=proReturn=null;
 const decks=TUTORIALS.map((deck,d)=>{
  const n=tutorialLearned(d),total=deck.cards.length,pos=tutorialState.positions[d];
  return `<details class="deck7" ${expanded7===d?'open':''}><summary><span class="ordinal">0${d+1}</span><span><strong>${esc(deck.title)}</strong><span class="meter"><i style="width:${100*n/total}%"></i></span></span><small>${n}/${total}</small></summary>
  <div class="inDeck"><p class="muted small">${esc(deck.desc)}</p><button class="primary wide" data-open7="${d}:${pos||0}">${Number.isInteger(pos)?'Continue at lesson '+(pos+1):'Begin topic'} →</button></div>
  ${deck.cards.map((c,j)=>`<button class="line7" data-open7="${d}:${j}"><span>${tutorialState.learned[d+':'+j]?'<span aria-label="Learned">✓</span>':j+1}</span>${esc(c.title)}</button>`).join('')}</details>`
 }).join('');
 render7(title7('Learn',text7('library','Saved items'))+tutorialNotice()+`<div class="course-search"><label class="sr-only" for="courseSearch">Search lessons</label><input type="search" id="courseSearch" placeholder="Search ${tutorialTotal} lessons, e.g. prop guards" value="${esc(query7)}"><div class="course-search-results" id="courseSearchResults" aria-live="polite"></div></div>
 <div class="twins learn7"><div>${section7('Course topics',decks,`<span class="muted small">${tutorialLearnedTotal()} of ${tutorialTotal} learned</span>`)}</div>
 <div>${section7('Focused courses',link7('night','moon','Night operations')+link7('recurrent','refresh','Recurrent prep'))}${section7('Study library',link7('glossary','learn','Aviation glossary',GLOSSARY.length+' terms')+link7('reference','exam','Quick reference')+link7('standards','layers','Course index','17 FAA ACS task groups')+link7('resources','chart','FAA charts & sources'))}
 <details class="minor7"><summary>About the course & reset</summary><p class="small">Each question links to at least one lesson. Reserved exams stay separate from lesson practice. Historical charts are for study only. External sources require internet.</p><button id="tutorialReset">Reset lesson progress</button></details></div></div>`);
 const search=$('courseSearch');
 search.oninput=()=>{query7=search.value;courseSearch(query7);app.querySelector('.learn7').hidden=!!query7.trim()};search.oninput();
 app.querySelectorAll('.deck7').forEach((el,d)=>el.ontoggle=()=>{if(el.open){expanded7=d;app.querySelectorAll('.deck7').forEach(o=>{if(o!==el)o.open=false})}else if(expanded7===d)expanded7=null});
 app.querySelectorAll('[data-open7]').forEach(b=>b.onclick=()=>{const [d,j]=b.dataset.open7.split(':').map(Number);expanded7=d;showTutorialCard(d,j)});
 $('tutorialReset').onclick=()=>{if(confirm('Reset learned lessons and reading positions? Your exam scores will be kept.')){tutorialState={learned:{},positions:{}};delete pro().lastLesson;proSave();saveTutorial();showTutorialHome()}};
};
let mode7='study';
const practiceWithLevels=showPractice;
showPractice=function(){
 practiceWithLevels();
 const stack=app.querySelector('.stack'),study=$('smartStart').closest('section'),custom=$('topic').closest('section'),mock=$('examStart').closest('section'),fresh=$('freshStart').closest('section'),diag=app.querySelector('.pro-compact');
 const panel=document.createElement('div');panel.className='course7';
 panel.innerHTML=title7('Practice',text7('library','Saved items'))+`<div class="seg7" role="group" aria-label="Practice format"><button data-mode="study">Study</button><button data-mode="diagnostic">Diagnostic</button><button data-mode="exam">Mock exams</button></div><div class="stack"><div id="study7" class="twins"></div><div id="diagnostic7"></div><div id="exam7" class="twins"></div></div>`;
 panel.querySelector('#study7').append(study,custom);
 custom.insertAdjacentHTML('beforeend','<div class="fast7"><button class="jumpLink" data-pro="night">Night flight ›</button><button class="jumpLink" data-pro="recurrent">Recurrent prep ›</button></div>');panel.querySelector('#diagnostic7').append(diag);panel.querySelector('#exam7').append(mock,fresh);
 if(stack.firstElementChild)panel.prepend(stack.firstElementChild);
 app.replaceChildren(panel);panel.insertAdjacentHTML('afterend',footer());panel.insertAdjacentHTML('beforebegin',notice());
 mock.querySelector('p').textContent='120 minutes · 65 questions · 60 scored · 70% to pass. Five unscored items are mixed in. Feedback appears after submission. You may continue into overtime here.';
 study.insertAdjacentHTML('beforeend',`<div class="fast7">${text7('plan','Study plan')}${text7('drills','Visual drills')}</div>`);
 diag.querySelector('p').textContent='25 questions across five areas. Allow 25–40 minutes. Get lesson suggestions after submitting.';
 const topic=$('topic'),note=custom.querySelector('p'),original=note.textContent;
 function explainTopic(){
  const count=poolFor(topic.value).length;
  note.textContent=topic.value==='night'?`${count} questions on night flying, equipment, airspace and vision.`:topic.value==='currency'?`${count} questions on currency and returning to flight.`:topic.value==='declarations'?`${count} questions on FAA ACS UA.I.E.K13 and related rules. Check labels, serial numbers, methods and records.`:topic.value==='pitfalls'?`${count} questions drawn from FAA miss data and instructor reports. This set is separate from your own missed answers.`:original;
 }
 topic.addEventListener('change',explainTopic);
 const buttons=panel.querySelectorAll('[data-mode]');
 function switchMode(mode){mode7=mode;buttons.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.mode===mode));$(b.dataset.mode+'7').hidden=b.dataset.mode!==mode})}
 buttons.forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));switchMode(mode7);bindPro();
};
showDrills=function(){
 screen='drills';
 const charts=link7('map7','chart','Sectional challenge',CHART_DRILLS.length+' tap exercises on historical FAA charts')+link7('symbols','view','Chart symbols','Identify boundaries and markings')+link7('explorer','layers','Airspace explorer','Change distance and altitude');
 const wx=link7('reports7','weather','Decode METARs & TAFs',WX_DRILLS.length+' reports and forecasts')+link7('weatherVisual','view','Weather diagrams','Clouds, fronts and wind');
 const flight=link7('traffic','flight','Airport traffic','Trace left and right patterns')+link7('scenarios','goal','Flight scenarios',MISSIONS.length+' missions with decisions');
 render7(title7('Drills',text7('reference','Quick reference'))+`<div class="twins"><div>${section7('Charts & airspace',charts)}${section7('Weather',wx)}</div><div>${section7('Flight operations',flight)}${section7('Review',link7('traps','exam','Common exam traps')+link7('resources','learn','FAA charts & sources'))}</div></div>`);
 app.querySelector('[data-pro="map7"]').onclick=()=>showChartDrill(0);app.querySelector('[data-pro="reports7"]').onclick=()=>showWxDrill(0)
};
// Flight tools share lessons and question IDs with the main course.
Object.assign(icons7,{
 moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14ZM17 3v6m-3-3h6',
 refresh:'M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6M4 14a8 8 0 0 0 14 4l3-3m0 6v-6h-6',
 pilot:'M3 5h18v15H3zM7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4'
});
const nightIDs=[14,15,16,17,18,186,187,266,268,398,399,574,...Array.from({length:16},(_,i)=>611+i)];
const currencyIDs=[48,49,...Array.from({length:14},(_,i)=>627+i)];
const flightCheck=[
 ['Pilot and crew','Confirm knowledge recency and night qualification, fitness, roles, visual scan and traffic calls.'],
 ['Airspace and time','Verify charts, NOTAMs, restrictions, local launch access and any required authorization for the entire window.'],
 ['Weather and sight','Verify at least 3 SM flight visibility from the control station, 500 ft below and 2,000 ft horizontal cloud separation, wind limits and VLOS.'],
 ['Aircraft and lighting','Check registration, Remote ID compliance, props, payload and balance. Verify a working anti-collision light visible at least 3 SM with sufficient flash rate.'],
 ['People and traffic','Avoid overflight unless applicable requirements are met. Protect bystanders and stay well clear of other aircraft.'],
 ['Route and recovery','Check wires, terrain, sensors, link and return height. Brief alternates, energy reserve and actions for light or link failure.']
];
const courseKinds={night:'Night operations',currency:'Currency review',recurrent:'Recurrent assessment'};
function flightHead(title,route='home',label='Home'){
 return `<div class="flightHead"><button class="jumpLink" data-pro="${route}">‹ ${label}</button><h1>${title}</h1></div>`;
}
function resource8(url,name,desc=''){
 return `<a class="fLink" rel="noopener noreferrer" target="_blank" href="${url}"><span>${name}${desc?`<small>${desc}</small>`:''}</span><span aria-hidden="true">↗</span></a>`;
}
function flightUnits(keys){
 const learned=keys.filter(k=>tutorialState.learned[k]).length;
 return section7('Quick lessons',keys.map((key,i)=>{
  const [d,p]=key.split(':').map(Number),c=TUTORIALS[d].cards[p],yes=!!tutorialState.learned[key];
  return `<details class="fUnit" name="course-unit"><summary><span class="fNumber">${yes?'✓':i+1}</span><span>${esc(c.title)}</span></summary><div class="unitBody">
  ${c.fig?`<button class="nightFig" data-illustration="${c.fig}" aria-label="Enlarge ${esc(FIGURES[c.fig].title)}">${FIGURES[c.fig].svg}<small>Tap to enlarge</small></button>`:''}
  <ul>${c.points.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
  <details class="recall8"><summary>${esc(c.question)}</summary><p>${esc(c.answer)}</p></details>
  <div class="row between"><button data-learn8="${key}" aria-pressed="${yes}">${yes?'Learned ✓':'Mark learned'}</button><a href="${links[c.ref]}" target="_blank" rel="noopener">${esc(tutorialRefName[c.ref])} ↗</a></div></div></details>`;
 }).join(''),`<span id="countUnits" class="small muted">${learned} of ${keys.length} learned</span>`);
}
function wireUnits(keys){
 app.querySelectorAll('[data-illustration]').forEach(b=>b.onclick=()=>openFigure(b.dataset.illustration));
 app.querySelectorAll('[data-learn8]').forEach((b,i)=>b.onclick=()=>{
  const k=b.dataset.learn8,v=!tutorialState.learned[k];tutorialState.learned[k]=v;saveTutorial();
  b.textContent=v?'Learned ✓':'Mark learned';b.setAttribute('aria-pressed',String(v));
  b.closest('.fUnit').querySelector('.fNumber').textContent=v?'✓':i+1;
  $('countUnits').textContent=tutorialStorageOK?keys.filter(k=>tutorialState.learned[k]).length+' of '+keys.length+' learned':'Storage unavailable';
  if(v)b.closest('.fUnit').open=false;
 });
 app.querySelectorAll('.fUnit').forEach(el=>el.ontoggle=()=>{if(el.open&&el.getBoundingClientRect().top<60)el.scrollIntoView({block:'start'})});
}
function showNight(){
 screen='night';tutorialBack=proReturn=null;
 const keys=['4:26','4:27','4:28','4:29'];
 const tools=`<details class="fUnit"><summary>${icon7('moon')}<span>Twilight lighting times</span></summary>
 <div class="unitBody"><p>Outside Alaska, enter official local times for your location and date. In Alaska use the Air Almanac.</p>
 <div class="timePair"><label class="field">Sunrise<input type="time" id="sunUp"></label><label class="field">Sunset<input type="time" id="sunDown"></label></div>
 <output id="intervals" aria-live="polite">Enter either or both times.</output><p class="small muted">These are the §107.29 twilight windows. Lighting is also required at night. Keep it on across the transitions.</p>
 ${resource8('https://aa.usno.navy.mil/data/RS_OneDay','Look up sunrise and sunset','U.S. Naval Observatory')}</div></details>
 <details class="fUnit"><summary>${icon7('exam')}<span>Night preflight checklist <small id="checkedCount">0 / 6</small></span></summary><div class="unitBody">
 <p class="small muted">Planning aid for routine operations. Resets when you leave this page.</p>
 ${flightCheck.map(([title,detail])=>`<label class="ck8"><input type="checkbox"><span><strong>${title}</strong>${detail}</span></label>`).join('')}
 <button id="clearCheck" class="wide">Reset checklist</button></div></details>`;
 const active=session?.kind==='night'&&!session.done;
 render7(flightHead('Night operations')+`<div class="twins flightGrid"><div>
 <section class="brief8 nightBrief"><div class="kicker">Night flight</div><h2>Before you fly after dark</h2><p>The updated initial test covers night knowledge. Stay current, verify lighting and check airspace for your flight window.</p>
 <button id="startNight">${active?'Resume night quiz':'Start night quiz · 15'} →</button></section>
 ${flightUnits(keys)}</div><div>${section7('Field tools',tools)}
 ${section7('Official guidance',resource8(links.nightRule,'Night and twilight rules','14 CFR §107.29')+resource8(links.nightFAA,'Airspace authorizations','Check coverage for night operations'))}
 <button class="jumpLink" data-pro="recurrent">Review pilot currency ›</button></div></div>`);
 wireUnits(keys);
 $('startNight').onclick=active?resume:()=>begin('study','night',15);
 const checks=[...app.querySelectorAll('.ck8 input')];
 function recount(){$('checkedCount').textContent=checks.filter(b=>b.checked).length+' / '+checks.length}
 checks.forEach(b=>b.onchange=recount);$('clearCheck').onclick=()=>{checks.forEach(b=>b.checked=false);recount()};
 function compute(){
  const a=$('sunUp').value,b=$('sunDown').value;
  $('intervals').textContent=[a&&'Morning  '+shiftClock(a,-30)+' to '+a,b&&'Evening  '+b+' to '+shiftClock(b,30)].filter(Boolean).join('\n')||'Enter either or both times.';
 }
 $('sunUp').oninput=$('sunDown').oninput=compute;
}
function shiftClock(key,minutes){
 const [h,m]=key.split(':').map(Number),n=h*60+m+minutes,u=(n+1440)%1440;
 return String(Math.floor(u/60)).padStart(2,'0')+':'+String(u%60).padStart(2,'0')+(n<0?' (previous day)':n>=1440?' (next day)':'');
}
function showRecurrent(){
 screen='recurrent';tutorialBack=proReturn=null;
 const keys=['0:31','0:32','0:33','0:34'],active=session?.kind==='recurrent'&&!session.done;
 const last=hist.find(h=>h.mode==='recurrent');
 const dates=pilotDeadlines().find(x=>x.pilot);
 const study=`<section class="brief8"><div class="kicker">Practice only</div><h2>Recurrent assessment</h2><p>25 questions covering all five areas. Take your time. Review answers after submitting. Only qualifying FAA training or testing counts for currency.</p><button id="startRecurrent">${active?'Resume assessment':'Start assessment'} →</button>${last?`<p class="last8">Last score · ${last.correct}/${last.total} on ${formatDate8(todayKey(new Date(last.date)))}</p>`:''}</section>`;
 const links8=resource8(links.a677,'ALC-677 · General recurrent','Free for any Part 107 certificate holder, even after a lapse')+
 resource8(links.a515,'ALC-515 · Part 61 alternative','For eligible non-student Part 61 pilots meeting flight review requirements')+
 resource8(links.recurrentFAA,'FAA certification and recency guide','Initial and recurrent pathways');
 render7(flightHead('Recurrent prep')+`<div class="twins flightGrid"><div>${study}${flightUnits(keys)}</div><div>
 ${section7('Official FAA training',links8)}
 ${section7('Your next steps',link7('pilot','pilot','Pilot tools',dates?'Recency through '+formatDate8(dates.date):'Record an official completion date')+link7('night','moon','Night operations','Equipment, vision and contingencies')+`<button id="currencyStudy" class="task">${icon7('learn')}<span>Currency quiz<small>10 questions with immediate feedback</small></span><span>›</span></button>`)}
 <p class="small muted">The FAA courses require internet access. Save your FAA completion certificate somewhere you can show it.</p></div></div>`);
 wireUnits(keys);$('startRecurrent').onclick=active?resume:startRecurrent;$('currencyStudy').onclick=()=>begin('study','currency',10);
}
// Fixed distribution for a refresher, independent of both reserved mock forms.
function recurrentItems(){
 const pick=(ids,n)=>prioritize(ids.map(i=>byId[i]).filter(q=>q&&!q.reserve)).slice(0,n);
 const group=(i,n)=>prioritize(poolFor(CAT[i]).filter(q=>q.id<401&&!nightIDs.includes(q.id))).slice(0,n);
 const qs=[...pick(currencyIDs,4),...pick(nightIDs,3),...pick([7,9,24,26,31,41,42,51,55,61,62,70,71,259,279,581,584,591,592],4),...group(1,3),...group(2,3),...group(3,2),...pick([157,158,163,168,201,213,238,602],2),...pick([171,172,177,181,183,184,188,189,193,194,195,196,387,389,396,609],2),...pick([190,191,192,198,204,373,374,397,608],2)];
 return shuffle(qs).map(q=>item(q,false));
}
function startRecurrent(){
 if(session&&!session.done&&!confirm('Replace your unfinished session with the recurrent assessment?'))return;
 session={mode:'exam',kind:'recurrent',items:recurrentItems(),pos:0,start:Date.now(),end:null,done:false};reviewFilter='all';save();showQuestion();
}
function recurrentResults(){
 screen='results';const s=session,r=scoring(s),miss=s.items.filter(i=>i.answer!==0);
 const areas=CAT.map(c=>{const a=s.items.filter(i=>byId[i.id].cat===c);return a.length?`<div class="historyline"><span>${esc(c)}</span><b>${a.filter(i=>i.answer===0).length}/${a.length}</b></div>`:''}).join('');
 const wrong=miss.map(i=>`<button class="task" data-miss8="${s.items.indexOf(i)}"><span><small>Question ${s.items.indexOf(i)+1} · ${i.answer===null?'Skipped':'Missed'}</small>${esc(byId[i.id].q)}</span><span>›</span></button>`).join('');
 render7(flightHead('Assessment results','recurrent','Recurrent prep')+`<div class="twins"><div><section class="brief8"><div class="kicker">Practice score</div><h2>${r.correct} of ${r.total} correct · ${fmtPct(r.correct,r.total)}</h2><p>Practice does not update FAA currency. Complete your official course and keep the certificate.</p><button id="review8">Review all answers</button></section>
 ${section7('Performance',`<div class="unitBody">${areas}</div>`)}</div><div>${wrong?section7('Review missed answers',wrong):''}
 ${section7('Next steps',link7('recurrent','refresh','Recurrent prep','Official courses and lessons')+link7('pilot','pilot','Pilot tools','Track official completion dates'))}</div></div>`);
 function review(i){reviewFilter='all';jump(i)}
 $('review8').onclick=()=>review(0);app.querySelectorAll('[data-miss8]').forEach(b=>b.onclick=()=>review(+b.dataset.miss8));
}
// Dates are local calendar dates. Do not convert these to UTC instants.
const courseNames8=['Initial UAG test','ALC-677 recurrent','ALC-515 recurrent','ALC-451 initial'];
function pilotData(){return pro().pilot||{issued:'',training:[],aircraft:[]}}
function isDay8(k){return typeof k==='string'&&/^(19|20|21)\d\d-\d\d-\d\d$/.test(k)&&todayKey(dateFor(k))===k}
function expiry8(k){const d=dateFor(k);return todayKey(new Date(d.getFullYear()+2,d.getMonth()+1,0,12))}
function formatDate8(k){return dateFor(k).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function validatePilot(y){
 if(y==null)return {issued:'',training:[],aircraft:[]};
 const invalid=()=>{throw Error('Check the pilot dates and records in this backup.')};
 if(!obj(y)||(y.issued!==''&&!isDay8(y.issued)))invalid();
 const out={issued:y.issued};
 for(const type of ['training','aircraft']){
  if(!Array.isArray(y[type])||y[type].length>1000)invalid();
  out[type]=y[type].map(r=>{
   if(!obj(r)||!isDay8(r.date)||typeof r.title!=='string'||!r.title.trim()||r.title.length>50||typeof r.note!=='string'||r.note.length>200||(type==='training'&&!courseNames8.includes(r.title)))invalid();
   return {date:r.date,title:r.title,note:r.note};
  });
 }
 return out;
}
function pilotDeadlines(data=pilotData(),today=todayKey()){
 const recent=data.training.filter(t=>t.date<=today).sort((a,b)=>b.date.localeCompare(a.date))[0];
 const rows=data.aircraft.map((r,i)=>({name:r.title+' registration',date:r.date,index:i}));
 if(recent)rows.push({name:'Pilot currency',date:expiry8(recent.date),pilot:true,source:recent});
 return rows.map(r=>({...r,days:Math.round((dateFor(r.date)-dateFor(today))/86400000)})).sort((a,b)=>a.days-b.days);
}
function deadlineWords(row){
 const d=row.days;
 return d<0?(row.pilot?'Lapsed':'Expired'):d===0?'Ends today':d===1?'Ends tomorrow':d+' days left';
}
function dayOffset8(date,n){const d=dateFor(date);d.setDate(d.getDate()+n);return todayKey(d)}
function calendar8(rows,today=todayKey()){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Remote Pilot Prep//Reminders//EN','CALSCALE:GREGORIAN'];
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
 const safe=t=>t.replace(/\\/g,'\\\\').replace(/[\r\n]+/g,' ').replace(/[,;]/g,c=>'\\'+c);
 let count=0;
 for(const row of rows){
  for(const n of [90,60,30,0]){
   const when=dayOffset8(row.date,-n);if(when<today)continue;
   const date=when.replaceAll('-',''),expiry=row.date.replaceAll('-','');
   const text=safe(row.name+' ends '+(n?'in '+n+' days':'today'));
   lines.push('BEGIN:VEVENT','UID:uag-'+(row.pilot?'pilot':'uas'+row.index)+'-'+expiry+'-'+n+'@remote-pilot-prep','DTSTAMP:'+stamp,
    'DTSTART:'+date+'T090000','DTEND:'+date+'T091500','TRANSP:TRANSPARENT','SUMMARY:'+text,
    'DESCRIPTION:'+safe('Recorded end date '+row.date+'. Verify your FAA records.'),
    'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:'+text,'END:VALARM','END:VEVENT');
   count++;
  }
 }
 lines.push('END:VCALENDAR');
 const fold=line=>{let length=0,out='';for(const ch of line){const size=new TextEncoder().encode(ch).length;if(length+size>73){out+='\r\n ';length=1}out+=ch;length+=size}return out};
 return {count,text:lines.map(fold).join('\r\n')+'\r\n'};
}
function exportReminders(){
 const data=calendar8(pilotDeadlines());if(!data.count)return;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data.text],{type:'text/calendar;charset=utf-8'}));a.download='Part107-reminders.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 $('export8status').textContent='Open the .ics file in your calendar to import '+data.count+' event'+(data.count===1?'':'s')+'. Check calendar notifications after import.';
}
function showPilot(message=''){
 screen='pilot';tutorialBack=proReturn=null;
 const data=pilotData(),rows=pilotDeadlines(data),pilot=rows.find(r=>r.pilot);
 const issued=data.issued?formatDate8(data.issued):'Add issue date';
 const status=pilot?`<div class="kicker">Knowledge recency · ${deadlineWords(pilot)}</div><h2>${pilot.days<0?'Lapsed after':'Current through'} ${formatDate8(pilot.date)}</h2><p>${esc(pilot.source.title)} · ${formatDate8(pilot.source.date)}${pilot.days<0?'<br>Restore recency before acting as remote PIC.':''}</p>`:`<div class="kicker">Knowledge recency</div><h2>When is training due?</h2><p>Enter your initial test pass date or qualifying training completion. A certificate issue date alone cannot establish recency.</p>`;
 const pinned=pro().settings.home==='pilot';
 const heading=`<div class="vtitle pilotTitle9"><h1>${pinned?'Pilot home':'Pilot tools'}</h1>${pinned?text7('studyHome','Switch to exam prep'):text7('pilotHome','Make this my home')}</div>`;
 const tools=section7('Training & flight tools',
  (session&&!session.done?link7('resume','bolt','Resume session',`${session.items.filter(i=>i.answer!==null).length} of ${session.items.length} answered`):'')+
  link7('recurrent','refresh','Recurrent prep','Refresher, practice and FAA courses')+
  link7('night','moon','Night operations','Twilight times and preflight checklist')+
  link7('reference','learn','Quick reference','Rules, charts and operating limits'));
 const hero=`<section class="brief8 ${pilot&&pilot.days<=30?'urgent8':''}">${status}<button id="record8">Record test or training</button></section>`;
 const cert=`<button class="task" id="cert8">${icon7('pilot')}<span>Remote pilot certificate<small>${issued} · No routine expiration</small></span><span>›</span></button>`;
 const history=data.training.map((item,i)=>({...item,i})).sort((a,b)=>b.date.localeCompare(a.date)).map(t=>`<button class="task" data-training8="${t.i}"><span><strong>${esc(t.title)}</strong><small>${formatDate8(t.date)}${t.note?' · '+esc(t.note):''}</small></span><span>›</span></button>`).join('');
 const list=rows.filter(r=>!r.pilot).map(r=>`<button class="task" data-aircraft8="${r.index}"><span><strong>${esc(data.aircraft[r.index].title)}</strong><small>Expires ${formatDate8(r.date)} · <b class="${r.days<=30?'warn8':''}">${deadlineWords(r)}</b></small></span><span>›</span></button>`).join('');
 const alerts=`<div class="unitBody"><p>Exam prep shows your earliest deadline within 90 days. Calendar events cover 90, 60 and 30 days before each date and the last day itself.</p>
 ${rows.some(r=>r.days>=0)?`<button id="calendar8" class="wide">Download calendar alerts (.ics)</button><p class="small muted" id="export8status" role="status">Import once for 9 AM local reminders. Changes here do not update your calendar. Remove outdated events before importing again.</p>`:'<p class="small muted">Add an upcoming date to enable calendar export.</p>'}</div>`;
 render7(heading+`<div id="pilotMessage" role="status">${esc(message)}</div><div class="twins flightGrid"><div>${hero}
 ${tools}
 ${section7('Pilot records',cert+(history?`<details class="fUnit"><summary>Training history (${data.training.length})</summary>${history}</details>`:''))}
 <p class="small muted">Based on dates you enter. Keep your official proof of completion. Only record a qualifying test or course. Part 61 eligibility and flight review requirements still apply to that pathway.</p></div>
 <div>${section7('Aircraft registrations',list||`<div class="unitBody"><p>Use each aircraft’s registered expiration date. A Part 48 registration normally lasts three years.</p></div>`,`<button class="jumpLink" id="addDrone8">+ Add aircraft</button>`)}
 ${section7('Reminders',alerts)}
 <details class="minor7"><summary>Privacy, backup and official records</summary>
 <p>Dates, aircraft nicknames and notes stay in this browser unless exported. Backups contain these records. Calendar files contain dates and nicknames. Neither updates FAA records. Use a nickname instead of a serial or registration number.</p>
 <button data-pro="settings">Backup & transfer</button>${resource8(links.currencyRule,'§107.65 · Knowledge recency')+resource8(links.registration8,'FAA aircraft registration')}</details></div></div>
 <dialog id="edit8" aria-labelledby="editTitle"></dialog>`);
 $('record8').onclick=()=>editPilot('training');$('cert8').onclick=()=>editPilot('issued');$('addDrone8').onclick=()=>editPilot('aircraft');
 if($('calendar8'))$('calendar8').onclick=exportReminders;
 for(const type of ['training','aircraft'])app.querySelectorAll('[data-'+type+'8]').forEach(b=>b.onclick=()=>editPilot(type,+b.dataset[type+'8']));
}
function editPilot(type,i){
 const data=pilotData(),cert=type==='issued',train=type==='training',row=cert?{date:data.issued}:data[type][i],d=$('edit8');
 const title=cert?'Pilot certificate':train?'Test or training':'Aircraft registration';
 d.innerHTML=`<form id="pilotForm" class="stack"><h2 id="editTitle">${title}</h2>
 ${cert?'':train?`<label class="field">Qualifying event<select id="event8">${courseNames8.map(n=>`<option ${row?.title===n?'selected':''}>${n}</option>`).join('')}</select></label>`:`<label class="field">Aircraft nickname<input id="name8" autocomplete="off" placeholder="e.g. Mini 3" required maxlength="50" value="${esc(row?.title||'')}"></label>`}
 <label class="field">${cert?'Initial certificate issue date':train?'Pass or completion date':'Registration expiration date'}<input id="day8" type="date" required min="2016-01-01" max="${cert||train?todayKey():'2199-12-31'}" value="${esc(row?.date||'')}"></label>
 ${train?`<label class="field">Note (optional)<textarea maxlength="200" rows="2" id="note8" placeholder="e.g. Proof saved in Files">${esc(row?.note||'')}</textarea></label>`:''}
 <span class="small muted">${train?'Use official results only. An app quiz cannot establish currency.':cert?'For your records only. Enter the qualifying test or course date separately.':'Copy the expiration shown on your FAA certificate.'}</span>
 <span id="error8" role="alert"></span><div class="row"><button type="button" id="cancel8">Cancel</button><button class="primary" type="submit">Save record</button></div>
 ${row?.date?'<button type="button" id="delete8">Remove record</button>':''}</form>`;
 $('cancel8').onclick=()=>d.close();
 function persist(next,msg){
  pro().pilot=validatePilot(next);save();d.close();showPilot(storageOK?msg:'Storage unavailable. Export a backup before leaving.');
 }
 if(row?.date)$('delete8').onclick=()=>{
  if(!confirm('Remove this local record? Previously exported calendar events will remain.'))return;
  const next=structuredClone(data);if(cert)next.issued='';else next[type].splice(i,1);
  persist(next,'Record removed.');
 };
 $('pilotForm').onsubmit=e=>{
  e.preventDefault();const date=$('day8').value,next=structuredClone(data);
  const err=msg=>$('error8').textContent=msg;
  if(!isDay8(date)||((train||cert)&&date>todayKey()))return err('Choose a valid date for this record.');
  if(cert)next.issued=date;
  else{
   const title=(train?$('event8'):$('name8')).value.trim();
   if(!title)return err('Enter an aircraft nickname.');
   if(next[type].some((r,j)=>j!==i&&r.title.toLowerCase()===title.toLowerCase()&&(!train||r.date===date)))return err('That record already exists. Edit it or choose a unique nickname.');
   if(!row&&next[type].length>=1000)return err('Remove an older record before adding another.');
   next[type][i??next[type].length]={date,title,note:train?$('note8').value.trim():''};
  }
  persist(next,'Record saved on this device.');
 };
 d.showModal();
}

showHome();
