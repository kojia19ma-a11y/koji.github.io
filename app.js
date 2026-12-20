const T={ar:{skip:'روح للشغل',work:'الشغل',clients:'العملاء',contact:'تواصل',seeWork:'شوف الشغل',talk:'ابعتلي',cta:'عندك فيديو عايز يتعمل؟',ctaNote:'ابعتلي الفكرة أو المادة المصورة، ونتفق على الشكل والمعاد.',up:'لفوق',prev:'السابق',next:'التالي',all:'الكل',close:'إغلاق',open:'شغّل الفيديو',motion:'موشن جرافيك',ai:'ذكاء اصطناعي',talk_:'فيديو متحدث',promo:'إعلانات وأحداث',whatsapp:'واتساب',email:'إيميل',instagram:'إنستجرام',behance:'بيهانس',linkedin:'لينكدإن',cv:'السيرة الذاتية'},
en:{skip:'Skip to work',work:'Work',clients:'Clients',contact:'Contact',seeWork:'See the work',talk:'Message me',cta:'Have a video to make?',ctaNote:'Send me the idea or the footage, and we will agree on the look and the date.',up:'Back to top',prev:'Previous',next:'Next',all:'All',close:'Close',open:'Play video',motion:'Motion graphics',ai:'AI video',talk_:'Talking head',promo:'Ads and events',whatsapp:'WhatsApp',email:'Email',instagram:'Instagram',behance:'Behance',linkedin:'LinkedIn',cv:'CV'}};
const $=id=>document.getElementById(id),CATS=['motion','ai','talk','promo'];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let lang='ar';try{lang=localStorage.lang==='en'?'en':'ar'}catch{}
let filter='all',cur=-1,t=0,hold=false,seen=true,open_=0;
const tr=k=>T[lang][k],cat=c=>tr(c==='talk'?'talk_':c),mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};

/* timeline: clips run one after another, each on its own kind's track */
const w=WORKS.map(x=>Math.sqrt(x.dur)),sum=w.reduce((a,b)=>a+b,0);let acc=0;
const spans=w.map(v=>{const s=[acc/sum,(acc+v)/sum];acc+=v;return s});
const clips=WORKS.map((x,i)=>{const b=el('button',{type:'button',className:'clip'},el('img',{src:`media/${x.id}.jpg`,alt:''}));
 b.dataset.cat=x.cat;b.style.cssText=`left:${spans[i][0]*100}%;width:${(spans[i][1]-spans[i][0])*100}%;top:${CATS.indexOf(x.cat)*46+2}px`;
 let touch=false;b.onpointerdown=e=>{touch=e.pointerType!=='mouse'};
 b.onclick=e=>{if(touch&&e.detail){touch=false;return}play(i)};
 b.onfocus=()=>{if(b.matches(':focus-visible')){hold=true;seek(spans[i][0]+.001)}};b.onblur=()=>hold=false;
 $('lanes').append(b);return b});
function seek(p){t=Math.min(.9999,Math.max(0,p));$('head').style.left=t*100+'%';
 const i=spans.findIndex(s=>t<s[1]);if(i!==cur){clips[cur]?.classList.remove('on');cur=i;clips[i].classList.add('on');show()}}
function show(){const x=WORKS[cur],v=$('preview');v.poster=`media/${x.id}.jpg`;v.src=`media/${x.id}-loop.mp4`;if(!still)v.play().catch(()=>{});label()}
function label(){const x=WORKS[cur];if(!x)return;document.querySelector('.monitor').classList.toggle('wide',!!x.wide);document.querySelector('.monitor').dataset.cat=x.cat;
 $('nowCat').textContent=cat(x.cat);$('nowTitle').textContent=x.title[lang];$('nowClient').textContent=x.client[lang];$('nowNote').textContent=x.note[lang];
 $('screen').setAttribute('aria-label',tr('open')+': '+x.title[lang])}
const L=$('lanes'),at=e=>{const r=L.getBoundingClientRect();return(e.clientX-r.left)/r.width};
L.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons){hold=true;seek(at(e))}};
L.onpointerdown=e=>{hold=true;seek(at(e))};
L.onpointerleave=L.onpointerup=L.onpointercancel=e=>{if(e.type==='pointerleave'||e.pointerType!=='mouse')hold=false};
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(still)return;seen?$('preview').play().catch(()=>{}):$('preview').pause()}).observe(document.querySelector('.hero'));
let last=0;function tick(n){const dt=Math.min(100,n-last);last=n;
 if(!hold&&seen&&!$('player').open&&cur>=0){const s=spans[cur];const p=t+(s[1]-s[0])*dt/5000;seek(p>=.9999?0:p)}requestAnimationFrame(tick)}
$('screen').onclick=()=>play(cur);

/* grid */
const list=()=>WORKS.map((x,i)=>i).filter(i=>filter==='all'||WORKS[i].cat===filter).sort((a,b)=>!!WORKS[a].wide-!!WORKS[b].wide||a-b);
function grid(){const l=list();$('grid').replaceChildren(...l.filter(i=>!WORKS[i].wide).map(card));$('gridWide').replaceChildren(...l.filter(i=>WORKS[i].wide).map(card))}
function card(i){const x=WORKS[i];
 const pic=el('span',{className:'pic'},el('img',{src:`media/${x.id}.jpg`,alt:'',loading:'lazy'}),el('time',{textContent:mmss(x.dur)}));
 const b=el('button',{type:'button',className:'card',onclick:()=>play(i)},pic,el('b',{textContent:x.title[lang]}),el('small',{textContent:x.client[lang]}),el('small',{textContent:x.note[lang]}));
 b.dataset.cat=x.cat;
 b.onpointerenter=e=>{if(e.pointerType!=='mouse'||still)return;const v=el('video',{muted:true,loop:true,playsInline:true,src:`media/${x.id}-loop.mp4`});pic.insertBefore(v,pic.lastChild);v.play().catch(()=>{})};
 b.onpointerleave=()=>pic.querySelector('video')?.remove();return el('li',{},b)}
function filters(){$('filters').replaceChildren(...['all',...CATS].map(c=>{const b=el('button',{type:'button',textContent:c==='all'?tr('all'):cat(c),onclick:()=>{filter=c;[...$('filters').children].forEach(k=>k.setAttribute('aria-pressed',k===b));grid()}});
 if(c!=='all')b.dataset.cat=c;b.setAttribute('aria-pressed',filter===c);return b}))}

/* player */
function play(i){open_=i;const x=WORKS[i],f=$('full'),d=$('player');f.poster=`media/${x.id}.jpg`;f.src=`media/${x.id}.mp4`;info();if(!d.open)d.showModal();$('preview').pause();f.play().catch(()=>{})}
function info(){const x=WORKS[open_];$('player').classList.toggle('wide',!!x.wide);$('player').dataset.cat=x.cat;$('pCat').textContent=cat(x.cat);$('pTitle').textContent=x.title[lang];$('pClient').textContent=x.client[lang];$('pNote').textContent=x.note[lang]}
const step=d=>{const l=list();const k=l.indexOf(open_);play(l[k<0?0:(k+d+l.length)%l.length])};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('close').onclick=()=>$('player').close();
$('player').onclick=e=>{if(e.target===$('player'))$('player').close()};
$('player').onclose=()=>{const f=$('full');f.pause();f.removeAttribute('src');f.load();if(seen&&!still)$('preview').play().catch(()=>{})};

/* language */
function render(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title=ME.name[lang]+' | '+ME.role[lang];
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=tr(e.dataset.t));document.querySelectorAll('[data-me]').forEach(e=>e.textContent=ME[e.dataset.me][lang]);
 $('lang').textContent=lang==='ar'?'English':'العربية';$('lang').lang=lang==='ar'?'en':'ar';$('close').setAttribute('aria-label',tr('close'));
 $('tracks').replaceChildren(...CATS.map(c=>{const li=el('li',{textContent:cat(c)});li.dataset.cat=c;return li}));
 clips.forEach((b,i)=>b.setAttribute('aria-label',WORKS[i].title[lang]));
 $('names').replaceChildren(...[...new Set(WORKS.map(x=>x.client[lang]))].map(n=>el('li',{textContent:n})));
 const href={whatsapp:v=>'https://wa.me/'+v,email:v=>'mailto:'+v},keys=['whatsapp','email','instagram','behance','linkedin','cv'],has=keys.filter(k=>ME[k]);
 $('links').replaceChildren(...(has.length?has:['whatsapp','email']).map((k,i)=>ME[k]?el('a',{className:'btn'+(i?'':' solid'),href:(href[k]||(v=>v))(ME[k]),textContent:tr(k)}):el('span',{className:'btn todo',textContent:tr(k)})));
 filters();grid();label();if($('player').open)info()}
$('lang').onclick=()=>{lang=lang==='ar'?'en':'ar';try{localStorage.lang=lang}catch{}render()};
render();seek(0);if(!still)requestAnimationFrame(tick);
