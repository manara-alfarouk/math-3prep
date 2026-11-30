/* مراجعة رياضيات تالتة إعدادي — الترم الأول */
const $app=document.getElementById('app'),$nav=document.getElementById('nav'),$toast=document.getElementById('toast');
const LS_KEY='math3prep-v1';
function load(){try{return JSON.parse(localStorage.getItem(LS_KEY))||{}}catch(e){return{}}}
function save(s){localStorage.setItem(LS_KEY,JSON.stringify(s))}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function toast(m){$toast.textContent=m;$toast.classList.add('show');setTimeout(()=>$toast.classList.remove('show'),2200)}
function shuf(a){const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}
function normDigits(s){const ar='٠١٢٣٤٥٦٧٨٩',fa='۰۱۲۳۴۵۶۷۸۹';let r=String(s);for(let i=0;i<10;i++){r=r.split(ar[i]).join(i).split(fa[i]).join(i)}return r.replace(/−/g,'-').replace(/٫/g,'.').replace(/،/g,',').replace(/\s+/g,'').toLowerCase()}
function lessonIds(){return Object.keys(LESSONS)}
function audioClips(id){const l=LESSONS[id];return (l&&l.audio)?l.audio:[id]}
function audioSrc(clip){return 'audio/'+clip+'.mp3'}

/* ===== التنقل ===== */
const NAV=[['#/','🏠','الرئيسية'],['#/exam','📝','امتحان نوفمبر'],['#/genius','🧠','العباقرة'],['#/exams','📋','نماذج الامتحان']];
function renderNav(route){$nav.innerHTML=NAV.map(([h,i,t])=>`<a href="${h}" class="${(route===h)?'on':''}"><span class="ic">${i}</span>${t}</a>`).join('')}
function go(h){location.hash=h}
window.addEventListener('hashchange',route);

function route(){
  const h=location.hash||'#/';
  document.body.classList.remove('in-quiz');
  if(h.startsWith('#/lesson/')) return viewLesson(h.split('/')[2]);
  if(h.startsWith('#/quiz/')) return startQuiz(h.split('/')[2]);
  if(h==='#/exam') return startExam();
  if(h==='#/genius') return startGenius();
  if(h==='#/exams') return viewExams();
  if(h.startsWith('#/paper/')) return startPaper(h.split('/')[2]);
  return viewHome();
}

/* ===== الرئيسية ===== */
function viewHome(){
  renderNav('#/');
  const st=load(),ids=lessonIds();
  const done=ids.filter(id=>(st.best&&st.best[id]>=60)).length;
  const scores=ids.map(id=>st.best?st.best[id]:null).filter(v=>v!=null);
  const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):0;
  const exams=st.exams||0;
  const unitsHtml=UNITS.map(u=>{
    const ls=Object.entries(LESSONS).filter(([,l])=>l.unit===u.id);
    return `<div class="unit-head"><span class="num">${u.id.toUpperCase()}</span><div><h2>${u.n}: ${u.title}</h2><small>${u.sub}</small></div></div>
    <div class="card lessons">${ls.map(([id,l])=>{
      const best=st.best?st.best[id]:null;
      const fin=best!=null&&best>=60;
      return `<div class="lesson ${fin?'finished':''}" onclick="go('#/lesson/${id}')">
        <span class="ic">${l.icon}</span>
        <div class="tx"><b>${l.title}</b><span>${l.qs.length} سؤال أساسي + أسئلة متجددة${l.qs.some(q=>q.g)?' · 🧠 فيها أسئلة عباقرة':''}${best!=null?` · أفضل نتيجة ${best}%`:''}</span></div>
        <span class="done">✓</span><span class="arr">‹</span></div>`}).join('')}</div>`;
  }).join('');
  $app.innerHTML=`
  <div class="topbar"><div class="brand"><span class="dot">∑</span>رياضيات ٣ إعدادي</div><span class="pill">الترم الأول</span></div>
  <div class="card hero"><span class="badge">مراجعة على بعضها</span>
    <h1>رياضيات تالتة إعدادي — الترم الأول كله</h1>
    <p>شرح مبسط بالمصري لكل درس، وصوت يسمعك الدرس، وأسئلة اختيار من متعدد وأكمل، وأسئلة عباقرة للي عايز يتحدى نفسه. نتيجتك بتتحفظ على جهازك.</p>
    <div class="stats">
      <div class="stat"><b>${done}/${ids.length}</b><span>درس خلصته</span></div>
      <div class="stat"><b>${avg}%</b><span>متوسط درجاتك</span></div>
      <div class="stat"><b>${exams}</b><span>امتحان حليته</span></div>
    </div>
    <span class="glow"></span>
  </div>
  <div class="exam-pick">
    <div class="card" onclick="go('#/exam')"><span class="ic" style="background:var(--accent-soft)">📝</span><div class="tx"><b>امتحان شهر نوفمبر الشهري</b><span style="font-size:13px;color:var(--muted)">15 سؤال على اللي اتدرس لحد نوفمبر: الوحدة الأولى كاملة + أول الوحدة الثانية + الوحدة الثالثة لحد النسب المثلثية للزوايا الخاصة</span></div></div>
    <div class="card genius-card" onclick="go('#/genius')"><span class="ic" style="background:var(--genius-soft)">🧠</span><div class="tx"><b>تحدي العباقرة</b><span style="font-size:13px;color:var(--muted)">أصعب الأسئلة من كل الوحدات — لو جبت فيها 8 من 10 فأنت جاهز لأي امتحان</span></div></div>
  </div>
  <div class="section-title">📚 المنهج الجديد ٢٠٢٦/٢٠٢٧ — ٤ وحدات، ${ids.length} درسًا</div>
  ${unitsHtml}
  <div class="footer">اتبنى بحب مع Instinct · مطابق لكتاب الوزارة الجديد ٢٠٢٦/٢٠٢٧ — الصف الثالث الإعدادي</div>`;
}

/* ===== صفحة الدرس ===== */
function viewLesson(id){
  renderNav('');
  const l=LESSONS[id];if(!l) return viewHome();
  const st=load(),best=st.best?st.best[id]:null;
  const u=UNITS.find(x=>x.id===l.unit);
  const explain=(typeof EXPLAIN!=='undefined'&&EXPLAIN[id])||'';
  $app.innerHTML=`
  <button class="back" onclick="go('#/')">→ رجوع للمنهج</button>
  <div class="card">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px"><span class="ic" style="width:44px;height:44px;border-radius:12px;background:var(--primary-soft);display:grid;place-items:center;font-size:22px">${l.icon}</span>
    <div><span class="qtag">${u.n}</span><h2 style="margin:4px 0 0;font-size:20px">${l.title}</h2></div></div>
    ${best!=null?`<span class="qtag ${best>=60?'':'fill'}">أفضل نتيجة: ${best}%</span>`:''}
  </div>
  <div class="card explain">
    <h3>📖 الشرح ببساطة</h3>
    <p>${esc(explain).replace(/\n/g,'<br>')}</p>
    <div class="kbox"><b>القانون:</b> <span class="math">${esc(l.formula)}</span></div>
    <h3>🎯 نقاط لازم تفتكرها</h3>
    <ul>${l.keys.map(k=>`<li>${esc(k)}</li>`).join('')}</ul>
    <button class="audiobtn" id="abtn" onclick="playAudio('${id}')"><span>🔊</span> اسمع شرح الدرس صوت <span class="st" id="astat">...</span></button>
    <div id="aplayer"></div>
  </div>
  <div class="card">
    <h3 style="margin-top:0">✍️ جاهز للأسئلة؟</h3>
    <p style="color:var(--muted);font-size:14.5px;margin-top:0">10 أسئلة: اختيار من متعدد وأكمل، من بنك الدرس وأسئلة جديدة كل مرة، وفيهم أسئلة عباقرة 🧠. اعتبر النجاح من 60%.</p>
    <button class="btn block" onclick="go('#/quiz/${id}')">ابدأ أسئلة الدرس</button>
  </div>`;
  fetch(audioSrc(audioClips(id)[0]),{method:'HEAD'}).then(r=>{
    const st2=document.getElementById('astat');
    if(r.ok){st2.textContent='اضغط للتشغيل'}else{const b=document.getElementById('abtn');b.classList.add('off');b.onclick=null;st2.textContent='الصوت لسه بيتجهز'}
  }).catch(()=>{const b=document.getElementById('abtn');if(b){b.classList.add('off');b.onclick=null;document.getElementById('astat').textContent='الصوت لسه بيتجهز'}});
}
function playAudio(id){
  const clips=audioClips(id);
  const next=clips.length>1?` onended="if(!this.dataset.n){this.dataset.n=1;this.src='${audioSrc(clips[1])}';this.play().catch(()=>{})}"`:'';
  document.getElementById('aplayer').innerHTML=`<audio controls autoplay src="${audioSrc(clips[0])}"${next} onerror="this.outerHTML='<p style=color:var(--muted)>الصوت لسه بيتجهز — اقرأ الشرح فوق 👆</p>'"></audio>`;
}

/* ===== بناء الأسئلة ===== */
function buildQuiz(id,n){
  const l=LESSONS[id];
  let qs=shuf(l.qs.filter(q=>!q.g)).slice(0, l.gen? n-4 : n);
  const need=n-qs.length;
  const gens=[l.gen,l.gen2].filter(g=>g&&GEN[g]);
  for(let i=0;i<need&&gens.length;i++){try{qs.push(GEN[gens[i%gens.length]]())}catch(e){}}
  return shuf(qs).slice(0,n);
}
function buildNovember(n){
  const out=[];
  NOVEMBER.forEach(id=>{
    const l=LESSONS[id];if(!l)return;
    const h=l.qs.filter(q=>!q.g);if(h.length)out.push(pickRandom(h));
    if(l.gen&&GEN[l.gen]){try{out.push(GEN[l.gen]())}catch(e){}}
  });
  return shuf(out).slice(0,n);
}
function buildGenius(n){
  let qs=[];Object.values(LESSONS).forEach(l=>{qs.push(...l.qs.filter(q=>q.g))});
  return shuf(qs).slice(0,n);
}
function pickRandom(a){return a[Math.floor(Math.random()*a.length)]}

/* ===== تشغيل الاختبار ===== */
let QZ=null;
function startQuiz(id){const l=LESSONS[id];if(!l)return viewHome();QZ={qs:buildQuiz(id,10),i:0,score:0,mode:'lesson',id,title:l.title};renderNav('');document.body.classList.add('in-quiz');renderQ()}
function startExam(){QZ={qs:buildNovember(15),i:0,score:0,mode:'exam',title:'امتحان شهر نوفمبر الشهري'};renderNav('#/exam');document.body.classList.add('in-quiz');renderQ()}
function startGenius(){QZ={qs:buildGenius(10),i:0,score:0,mode:'genius',title:'تحدي العباقرة 🧠'};renderNav('#/genius');document.body.classList.add('in-quiz');renderQ()}
const SECBANNERS={1:'السؤال الأول: اختر الإجابة الصحيحة من بين الإجابات المعطاة (درجة لكل سؤال)',2:'السؤال الثاني: أجب عن الأسئلة الآتية (درجتان لكل سؤال)',3:'السؤال الثالث: أجب عن الأسئلة الآتية (ثلاث درجات لكل سؤال)'};
function markLabel(m){return m===1?'درجة واحدة':m===2?'درجتان':m+' درجات'}
function startPaper(id){const p=EXAMS.find(e=>e.id===id);if(!p)return viewExams();QZ={qs:p.qs,i:0,score:0,mode:'paper',title:p.title,pid:p.id};renderNav('#/exams');document.body.classList.add('in-quiz');renderQ()}
function viewExams(){
  renderNav('#/exams');
  const st=load();const papers=st.papers||{};
  $app.innerHTML=`
  <div class="topbar"><div class="brand"><span class="dot">∑</span>نماذج امتحان الترم الأول</div><span class="pill">30 درجة</span></div>
  <div class="card hero"><span class="badge">على نمط الامتحان الرسمي</span>
    <h1>امتحانات متوقعة بنفس شكل ورقة يناير</h1>
    <p>نفس تقسيم الورقة الرسمية: 17 سؤال من 30 درجة — 9 اختيار من متعدد (درجة لكل سؤال) + 3 أسئلة بدرجتين + 5 أسئلة بـ 3 درجات، موزعة على الوحدات الأربع زي مواصفات الوزارة بالظبط. الأسئلة تحريرية بنمط النماذج الاسترشادية، مع الحل كامل خطوة بخطوة بالمصري بعد كل سؤال.</p>
    <p class="warn-note">⚠️ دي نماذج تدريب متوقعة النمط مبنية على النماذج الاسترشادية الرسمية للوزارة — مش تسريب ولا توقع مؤكد.</p>
    <span class="glow"></span>
  </div>
  <div class="section-title">📋 النماذج الكاملة</div>
  <div class="exam-pick">
  ${EXAMS.map(p=>{const done=papers[p.id];return `<div class="card" onclick="go('#/paper/${p.id}')"><span class="ic" style="background:var(--accent-soft)">📋</span><div class="tx"><b>${p.title}</b><span style="font-size:13px;color:var(--muted)">${p.desc} · 17 سؤال من 30 درجة${done!=null?` · أفضل نتيجة ${done}/30`:''}</span></div></div>`}).join('')}
  </div>
  <div class="section-title">🔁 أكتر الأسئلة تكرارًا في النماذج الرسمية</div>
  <div class="card">
    <p style="color:var(--muted);font-size:14px;margin-top:0">من تحليل النموذجين الاسترشاديين الرسميين للوزارة 2027 — دي المناطق اللي بتيجي في كل ورقة:</p>
    ${REPEATS.map(r=>`<div class="rep"><div class="rep-top"><b>${r.topic}</b>${r.hot?'<span class="hot">🔥 مضمونة تقريبًا</span>':''}</div><span class="rep-count">${r.count}</span><p>${r.tip}</p><button class="btn soft" onclick="go('#/lesson/${r.lesson}')">راجع الدرس ده ←</button></div>`).join('')}
  </div>
  <div class="section-title">🔗 المصادر الرسمية</div>
  <div class="card">
    ${EXAM_SOURCES.map(s=>`<a class="srclink" href="${s.u}" target="_blank" rel="noopener">${s.t}</a>`).join('')}
  </div>
  <div class="footer">اتبنى بحب مع Instinct · النماذج بنمط مواصفات وزارة التربية والتعليم 2026/2027</div>`;
}

function renderQ(){
  const q=QZ.qs[QZ.i],total=QZ.qs.length;
  const secBanner=(QZ.mode==='paper'&&(QZ.i===0||QZ.qs[QZ.i-1].sec!==q.sec))?`<div class="secbanner">${SECBANNERS[q.sec]}</div>`:'';
  const tags=[q.t==='mcq'?'<span class="qtag">اختيار من متعدد</span>':'<span class="qtag fill">أكمل</span>',q.g?'<span class="qtag genius">🧠 سؤال عباقرة</span>':'',QZ.mode==='paper'?`<span class="qtag marks">${markLabel(q.marks)}</span>`:''].join(' ');
  let body='';
  if(q.t==='mcq'){
    body=`<div id="opts">${q.c.map((c,i)=>`<button class="opt" data-i="${i}" onclick="answerMcq(${i})"><span class="k">${'أبجد'[i]}</span><span>${esc(c)}</span></button>`).join('')}</div>`;
  }else{
    body=`<div class="fillrow"><input id="fans" inputmode="text" autocomplete="off" placeholder="اكتب إجابتك هنا" onkeydown="if(event.key==='Enter')answerFill()"><button class="btn" onclick="answerFill()">تأكيد</button></div>`;
  }
  $app.innerHTML=`
  ${secBanner}
  <div class="qfoot" style="margin-bottom:8px"><span><b>${esc(QZ.title)}</b></span><span>سؤال ${QZ.i+1} من ${total} · ${QZ.mode==='paper'?'درجاتك':'صح'} ${QZ.score}</span></div>
  <div class="progressbar"><i style="width:${(QZ.i/total)*100}%"></i></div>
  <div class="card">${tags}
    <div class="qtext">${esc(q.q)}</div>
    ${body}
    <div class="why" id="why"></div>
    <div id="nextwrap" style="display:none;margin-top:10px"><button class="btn block" onclick="nextQ()">${QZ.i+1<total?'السؤال اللي بعده':'شوف النتيجة'}</button></div>
  </div>
  <button class="btn ghost block" onclick="quitQuiz()">انسحاب من الاختبار</button>`;
  const f=document.getElementById('fans');if(f)f.focus();
}
function showWhy(ok,why){
  const w=document.getElementById('why');
  w.className='why '+(ok?'ok':'bad');
  w.innerHTML=(ok?'<b>أحسنت! ✔</b> ':'<b>للأسف غلط ✘</b> ')+esc(why);
  document.getElementById('nextwrap').style.display='block';
}
function answerMcq(i){
  const q=QZ.qs[QZ.i];
  const ok=i===q.a;if(ok)QZ.score+=(q.marks||1);
  document.querySelectorAll('#opts .opt').forEach((b,bi)=>{b.disabled=true;if(bi===q.a)b.classList.add('ok');else if(bi===i)b.classList.add('bad')});
  showWhy(ok,q.why);
}
function answerFill(){
  const inp=document.getElementById('fans');if(!inp)return;
  const q=QZ.qs[QZ.i];
  const v=normDigits(inp.value);
  const ok=v.length>0&&q.a.some(a=>normDigits(a)===v);
  if(ok)QZ.score+=(q.marks||1);
  inp.disabled=true;
  inp.style.borderColor=ok?'var(--ok)':'var(--bad)';
  inp.style.background=ok?'var(--ok-soft)':'var(--bad-soft)';
  showWhy(ok,(ok?'':'الإجابة الصحيحة: '+q.a[0]+' — ')+q.why);
}
function nextQ(){
  QZ.i++;
  if(QZ.i<QZ.qs.length)renderQ();else showResult();
}
function quitQuiz(){
  QZ=null;document.body.classList.remove('in-quiz');go('#/');
}
function showResult(){
  const total=QZ.qs.length;
  const maxScore=QZ.mode==='paper'?30:total;
  const pct=Math.round(QZ.score/maxScore*100);
  const st=load();st.best=st.best||{};
  if(QZ.mode==='lesson'){if(st.best[QZ.id]==null||pct>st.best[QZ.id])st.best[QZ.id]=pct}
  if(QZ.mode==='exam'){st.exams=(st.exams||0)+1;st.examAvg=st.examAvg==null?pct:Math.round((st.examAvg*(st.exams-1)+pct)/st.exams)}
  if(QZ.mode==='paper'){st.papers=st.papers||{};if(st.papers[QZ.pid]==null||QZ.score>st.papers[QZ.pid])st.papers[QZ.pid]=QZ.score}
  save(st);
  const msg=pct>=90?'ممتاز! أنت وحش 🏆':pct>=60?'كويس جدًا! كمل على الأداء ده 💪':pct>=40?'ماشي، بس راجع الدرس وحاول تاني 📖':'لازم تراجع الدرس كويس وتيجي تاني، أنت تقدر 🌱';
  const again=QZ.mode==='lesson'?`go('#/quiz/${QZ.id}')`:QZ.mode==='exam'?"startExam()":QZ.mode==='paper'?`go('#/paper/${QZ.pid}')`:"startGenius()";
  const back=QZ.mode==='lesson'?`go('#/lesson/${QZ.id}')`:QZ.mode==='paper'?"go('#/exams')":"go('#/')";
  document.body.classList.remove('in-quiz');
  $app.innerHTML=`<div class="card result">
    <span class="qtag">${esc(QZ.title)}</span>
    <div class="big" style="color:${pct>=60?'var(--ok)':'var(--bad)'}">${QZ.score}/${maxScore}</div>
    <p>${pct}% — ${msg}</p>
    <div style="display:grid;gap:10px">
      <button class="btn block" onclick="${again}">حاول مرة تانية</button>
      <button class="btn soft block" onclick="${back}">${QZ.mode==='lesson'?'رجوع للدرس':QZ.mode==='paper'?'رجوع للنماذج':'الرئيسية'}</button>
    </div></div>`;
}
route();
