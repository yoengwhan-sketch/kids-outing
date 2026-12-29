/* 아이랑 어디 갈까: 하루 한 번 받아 둔 공공자료를 이 기기 안에서 거르고 보여 준다 */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P={home:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',heart:'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21q1-6 8-6t8 6',pin:'M12 21q-7-7-7-11a7 7 0 0 1 14 0q0 4-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
 sun:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5',cloud:'M7 18a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 0A4 4 0 0 1 17 18z',rain:'M7 14a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 0A4 4 0 0 1 17 14zM8 17l-1 3M12.500 17l-1 3M17 17l-1 3',snow:'M7 14a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 0A4 4 0 0 1 17 14zM8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const ext='target="_blank" rel="noopener noreferrer"';
const naver=(q,blog)=>'https://search.naver.com/search.naver?'+(blog?'ssc=tab.blog.all&':'')+'query='+encodeURIComponent(q);
const map=q=>'https://map.naver.com/p/search/'+encodeURIComponent(q),tube=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
const OPT={kind:[['event','행사'],['museum','박물관'],['library','도서관'],['park','공원'],['mall','쇼핑몰']],far:[['5','5km'],['10','10km'],['30','30km'],['all','시·도 전체']],when:[['today','오늘'],['weekend','이번 주말'],['two','2주 안'],['month','한 달 안']],cost:[['free','무료만'],['all','확인 필요도 함께']],
 ages:[['2','0~2세'],['5','3~5세'],['7','6~7세'],['9','초등 1~3'],['12','초등 4~6']]};
const LAB={expo:['전시','dome'],show:['공연·행사','walk'],fest:['축제','kite'],museum:['박물관·미술관','dome'],science:['과학·체험관','dome'],library:['도서관','library'],park:['공원','play'],mall:['쇼핑몰','mall']};
const MK={mall:'쇼핑몰',dept:'백화점',outlet:'아울렛',mart:'대형마트'};
const KEY='kids-outing-web-1';
let NOTES={items:[]};
const flat=s=>String(s||'').replace(/[^가-힣a-z0-9]/gi,'').toLowerCase(),noteOf=o=>o.k==='mall'?NOTES.items.find(n=>n.m.some(m=>flat(o.t).includes(m))&&!(n.x&&o.t.includes(n.x))):null;
let st={kind:'event',far:'10',when:'weekend',cost:'free',ages:[],loc:null,lean:'auto',tab:'todo',saved:{}},EV=[],PL=[],AT='',load='wait',wx=null,wxMsg='',word='',shown=20;
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');if(o&&typeof o==='object')st={...st,...o}}catch{}
if(!st.saved||typeof st.saved!=='object')st.saved={};if(!Array.isArray(st.ages))st.ages=[];for(const k of['kind','far','when','cost'])if(!OPT[k].some(x=>x[0]===st[k]))st[k]=OPT[k][0][0];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));return true}catch{toast('이 기기에 저장하지 못했습니다.');return false}};
const press=(k,v,t,on)=>`<button type="button" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}">${esc(t)}</button>`;
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),today=()=>iso(new Date());
const parse=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]):null},pretty=s=>{const d=parse(s);return d?`${d.getFullYear()!==new Date().getFullYear()?d.getFullYear()+'년 ':''}${d.getMonth()+1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`:''};
function range(w){const n=new Date(),d=n.getDay();if(w==='today')return[iso(n),iso(n)];if(w==='weekend')return d===0?[iso(n),iso(n)]:[iso(plus(n,6-d)),iso(plus(n,7-d))];return[iso(n),iso(plus(n,w==='two'?14:31))]}
const km=(a,b)=>{if(!a?.la||!b?.la)return null;const r=Math.PI/180,x=Math.sin((b.la-a.la)*r/2)**2+Math.cos(a.la*r)*Math.cos(b.la*r)*Math.sin((b.ln-a.ln)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const kmText=d=>d==null?'':d<1?'1km 안':d<10?d.toFixed(1)+'km':Math.round(d)+'km';

let toastT;function toast(t,undo){$('toast').innerHTML=`<span>${esc(t)}</span>${undo?'<button type="button" id="undo">되돌리기</button>':'<span></span>'}`;$('toast').classList.add('on');if(undo)$('undo').onclick=()=>{undo();$('toast').classList.remove('on')};clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),undo?7000:3500)}

/* 지역 */
const all=()=>[...EV,...PL];
let REG=new Map();
function regions(){REG=new Map();for(const o of all()){if(!o.sd)continue;if(!REG.has(o.sd))REG.set(o.sd,new Map());if(o.sg){const m=REG.get(o.sd);if(!m.has(o.sg))m.set(o.sg,[]);if(o.la)m.get(o.sg).push(o)}}
 for(const m of REG.values())for(const[k,v]of m)if(!v.length)m.delete(k)}
const mid=(l,k)=>{const s=l.map(o=>o[k]).sort((a,b)=>a-b);return s[s.length>>1]};
const centre=(sd,sg)=>{const l=REG.get(sd)?.get(sg);return l?.length?{la:mid(l,'la'),ln:mid(l,'ln')}:null};
function nearest(p){let b=null,d=1e9;for(const o of PL)if(o.sg&&o.la){const x=km(p,o);if(x<d){d=x;b=o}}return b&&d<40?{sd:b.sd,sg:b.sg}:null}
const locName=()=>st.loc?(st.loc.gps?'내 위치 주변':'')+(st.loc.sg?(st.loc.gps?', ':'')+st.loc.sg:''):'';
function setLoc(l){st.loc=l;wx=null;wxMsg='';shown=20;save();weather();draw()}
function gps(){
 const say=t=>$('gpsNote').textContent=t;if(!navigator.geolocation)return say('이 브라우저에서는 위치를 쓸 수 없습니다. 아래에서 지역을 골라 주세요.');
 $('gps').disabled=true;say('위치를 확인하는 중입니다.');
 navigator.geolocation.getCurrentPosition(p=>{$('gps').disabled=false;const c={la:+p.coords.latitude.toFixed(3),ln:+p.coords.longitude.toFixed(3)},r=nearest(c);if(PL.length&&!r)return say('우리나라 안의 위치가 아닌 것 같습니다. 아래에서 지역을 골라 주세요.');say('현재 위치로 정했습니다.');setLoc({gps:true,...c,...r});toast('현재 위치로 정했습니다.')},
 e=>{$('gps').disabled=false;say(e.code===1?'위치 사용이 꺼져 있습니다. 허용하거나 아래에서 지역을 골라 주세요. 카카오톡 안에서 안 되면 크롬이나 사파리로 열어 주세요.':'위치를 확인하지 못했습니다. 아래에서 지역을 골라 주세요.')},{timeout:12000,maximumAge:6e5});
}

/* 거르기 */
const DAYS=(o)=>o.s&&o.e?(parse(o.e)-parse(o.s))/864e5:0;
function fits(o,far){
 const L=st.loc;if(!L)return true;const d=km(L,o);
 if(far==='all')return o.sd===L.sd||(d!=null&&d<=30);
 return d!=null?d<=+far||(!L.gps&&!!o.sg&&o.sd===L.sd&&o.sg===L.sg):!!o.sg&&o.sd===L.sd&&o.sg===L.sg;
}
const ageOk=o=>o.min==null||!st.ages.length||o.min<=Math.max(...st.ages.map(Number));
const isFree=o=>['free','most','kid'].includes(o.fee);
function pickList(kind,{when=st.when,far=st.far,cost=st.cost,q=''}={}){
 const[a,b]=range(when),w=lean(),k=q.replace(/\s/g,'').toLowerCase();
 return(kind==='event'?EV.filter(o=>o.s<=b&&o.e>=a&&o.e>=today()):PL.filter(o=>kind==='museum'?o.k==='museum'||o.k==='science':o.k===kind))
  .filter(o=>fits(o,far)&&ageOk(o)&&(o.k==='mall'||cost==='all'?o.fee!=='paid':isFree(o))&&(!k||(o.t+(o.v||'')+(o.d||'')).replace(/\s/g,'').toLowerCase().includes(k)))
  .map(o=>{const d=km(st.loc,o);return{o,d,r:(isFree(o)||o.k==='mall'?0:40)-(noteOf(o)?14:0)+(o.kid?0:15)+(o.sm?8:0)+(o.apt?25:0)+(w!=='any'&&o.io&&o.io!==w?25:0)+(DAYS(o)>120?10:0)+Math.min(d??12,60)}}).sort((x,y)=>x.r-y.r);
}

/* 날씨 */
const SKY={sunny:['맑음','sun'],cloudy:['흐림','cloud'],rain:['비','rain'],snow:['눈','snow']};
function advise(d){
 if(!d)return['any',''];
 if(d.sky==='rain'||d.sky==='snow')return['in',SKY[d.sky][0]+' 예보가 있어요'];
 if(d.rain>=60)return['in','비나 눈이 올 수 있어요'];
 if(d.dust==='bad')return['in','미세먼지가 나빠요'];
 if(d.lo!=null&&d.lo<=-8||d.hi!=null&&d.hi<=2)return['in','많이 추워요'];
 if(d.hi>=32)return['in','많이 더워요'];
 if(d.hi>=8)return['out','밖에서 놀기 괜찮아요'];
 return['any','짧게 바깥 놀이도 괜찮아요'];
}
const wxDay=()=>{if(!wx)return null;const n=new Date(),d=range(st.when==='today'?'today':'weekend')[0];return wx.find(x=>x.date===d)||wx[0]};
let wxPick='';const wxSel=()=>wx?.find(x=>x.date===wxPick)||wxDay();
const lean=()=>st.lean==='auto'?advise(wxSel())[0]:st.lean;
const code=c=>c>=71&&c<=77||c===85||c===86?'snow':c>=51?'rain':c>=3?'cloudy':'sunny';
let wxRun=0;
async function weather(){
 const L=st.loc,run=++wxRun;if(!L?.la)return;const q=`latitude=${L.la.toFixed(2)}&longitude=${L.ln.toFixed(2)}&timezone=Asia%2FSeoul`;
 const g=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000),referrerPolicy:'no-referrer'});if(!r.ok)throw 0;return r.json()};
 try{
  const[f,air]=await Promise.all([g('https://api.open-meteo.com/v1/forecast?'+q+'&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=8'),g('https://air-quality-api.open-meteo.com/v1/air-quality?'+q+'&hourly=pm2_5&forecast_days=5').catch(()=>null)]);
  if(run!==wxRun)return;const D=f.daily,pm={};air?.hourly?.time?.forEach((t,i)=>{const h=+t.slice(11,13),v=air.hourly.pm2_5[i];if(h>=9&&h<=18&&v!=null)(pm[t.slice(0,10)]??=[]).push(v)});
  const R=v=>typeof v==='number'?Math.round(v):null;
  wx=D.time.map((t,i)=>{const p=pm[t],m=p&&p.reduce((a,b)=>a+b,0)/p.length;return{date:t,sky:code(D.weather_code[i]),lo:R(D.temperature_2m_min[i]),hi:R(D.temperature_2m_max[i]),rain:R(D.precipitation_probability_max[i])??0,dust:m==null?'':m>35?'bad':'ok'}}).filter(d=>d.date>=today());wxMsg='';
 }catch{if(run!==wxRun)return;wx=null;wxMsg='날씨를 불러오지 못했습니다. 실내나 야외를 직접 골라 주세요.'}
 draw();
}
function drawWx(){
 if(!st.loc){$('wx').innerHTML='';return}
 const d=wxSel(),[a,why]=advise(d),dn=x=>x.date===today()?'오늘':x.date===iso(plus(new Date(),1))?'내일':'일월화수목금토'[parse(x.date).getDay()]+'요일';
 $('wx').innerHTML=`<div class="wx"><header><h2>나들이 날씨</h2></header>${wx?.length?`<div class="days">${wx.map(x=>`<button type="button" data-day="${x.date}" aria-pressed="${x===d}"><span>${dn(x)}</span>${ic(SKY[x.sky][1])}<span>${SKY[x.sky][0]}</span><span>${x.lo}° / ${x.hi}°</span></button>`).join('')}</div><p class="tip">${dn(d)}, ${why}. ${a==='in'?'실내를 먼저 보여 드릴게요.':a==='out'?'야외를 먼저 보여 드릴게요.':'실내와 야외를 함께 보여 드릴게요.'}</p>`:`<p class="note">${esc(wxMsg)||'날씨를 불러오는 중입니다.'}</p>`}
 <div class="row" style="margin-top:12px">${[['auto','날씨에 맞게'],['in','실내 먼저'],['out','야외 먼저']].map(([v,t])=>press('lean',v,t,st.lean===v)).join('')}</div></div>`;
}

/* 카드 */
const chip=(t,c)=>`<span class="${c}">${esc(t)}</span>`,sure=u=>/^https?:\/\//i.test(u||'');
const find=id=>all().find(o=>o.id===id)||st.saved[id]?.item;
function card(o,how=''){
 const nt=noteOf(o),kd=o.k==='mall'?[MK[o.mk]||'쇼핑몰','mall']:LAB[o.k]||LAB.show,ev=!!o.s,on=!!st.saved[o.id],v=how==='saved'?st.saved[o.id]:null,d=km(st.loc,o),name=[o.sg,o.t].filter(Boolean).join(' '),past=ev&&o.e<today();
 const L=(u,t,s)=>`<a href="${esc(u)}" ${ext}><b>${esc(t)}</b><span>${esc(s)}</span></a>`,row=(t,x)=>x?`<dt>${t}</dt><dd>${esc(x)}</dd>`:'';
 const f={free:['무료','yes'],most:['입장 무료, 일부 유료','yes'],kid:['어린이 무료','yes'],part:['일부 무료','ask'],paid:['유료','ask']}[o.fee]||['요금 확인 필요','ask'];
 const body=how==='compact'?'':`<dl>${row('요금',o.ft)+row('나이',o.ag)+row('시간',o.h)+row(nt?.f?'아이':'',nt?.f)+row('유모차',nt?.f?.includes('유모차')?'':o.bb&&(/^가능/.test(o.bb)?'대여 가능':/불가|없음/.test(o.bb)?'대여 안 됨':o.bb))+row('주차',nt?.p||o.pk)+row('꿀팁',nt?.tip)+row(o.k==='mall'?'쉬는 날':'휴관',o.off)+row('예약',o.bk)+row('주소',o.a)}</dl>
 ${v?.memo?`<p class="memo">${esc(v.memo)}</p>`:''}${v?`<div class="pair"><button type="button" data-visit="${o.id}">${v.visited?'다시 가 볼 곳으로':'다녀왔어요'}</button><button type="button" data-memo="${o.id}">${v.memo?'메모 고치기':'메모 쓰기'}</button></div>`:''}`;
 const tel=String(o.tel||'').match(/\d{2,4}-\d{3,4}(-\d{4})?/)?.[0];
 return`<article><div class="k"><img src="img/${kd[1]}.webp" alt=""><div><p class="kind">${kd[0]}${{in:', 실내',out:', 야외'}[o.io]||''}${d!=null?(o.near?', 약 ':', ')+kmText(d):''}</p><h3>${esc(o.t)}</h3><p class="where">${esc([o.v,o.sg||o.sd].filter(Boolean).join(', '))}</p></div>
 <button type="button" class="heart" data-heart="${o.id}" aria-pressed="${on}" aria-label="${esc(o.t)} 찜">${ic('heart')}</button></div>
 ${ev?`<p class="date">${pretty(o.s)}${o.e!==o.s?' ~ '+pretty(o.e):''}</p>`:''}${o.d||how==='compact'&&nt?`<p class="why">${esc(how==='compact'&&nt?.f||o.d||'')}</p>`:'<p class="why"></p>'}
 <p class="chips">${past?chip('기간 끝남','end'):''}${o.k==='mall'?(nt?.f?chip('아이 시설 확인','yes'):'')+(/무료/.test(nt?.p||'')?chip('무료 주차 있음','yes'):''):chip(...f)}${o.kid?chip('아이와 함께','yes'):''}${o.min>0?chip(o.min+'세부터','end'):''}${o.apt?chip('아파트 안, 이용 대상 확인','ask'):o.sm?chip('작은도서관','end'):''}</p>${body}`+
 (how==='compact'?`<button type="button" class="more2" data-more="${o.id}">자세히 보기</button></article>`:`<div class="go2">${nt?nt.s.map(s=>L(s[1],s[0],s[2].replace(/-(\d+)-(\d+)/,(_,m,d)=>`년 ${+m}월 ${+d}일`)+' 기준')).join(''):''}${sure(o.u)?L(o.u,'누리집에서 확인','원래 안내'):L(naver(name),'네이버에서 안내 찾기','검색 결과')}${tel?`<a href="tel:${tel}"><b>전화로 확인</b><span>${tel}</span></a>`:''}${L(naver(name+(ev?'':' 아이랑')+(o.k==='mall'?' 주차 꿀팁':' 후기'),1),'블로그 후기 보기','네이버 검색 결과')}${L(tube(name+(ev?'':' 아이랑')),'유튜브 영상 보기','검색 결과')}${L(map(ev?[o.sg,o.v||o.a||o.t].filter(Boolean).join(' '):name),'지도에서 보기','네이버 지도')}</div></article>`);
}
const NONE=()=>load==='wait'?'<p class="note">자료를 불러오는 중입니다.</p>':load==='bad'?'<div class="empty"><b>자료를 불러오지 못했습니다</b><p class="note">인터넷 연결을 확인한 뒤 다시 눌러 주세요.</p><button type="button" id="again">다시 불러오기</button></div>':'';

function drawHome(){
 $('mine').innerHTML=ic('pin')+`<span>${st.loc?esc(locName())+(st.ages.length?', '+esc(OPT.ages.filter(x=>st.ages.includes(x[0])).map(x=>x[1]).join(', ')):''):'지역 정하기'}</span>`;
 $('setup').innerHTML=st.loc?'':'<a class="setup" href="#profile"><b>우리 동네를 먼저 정해 주세요</b>내 위치를 쓰거나 지역을 고르면 가까운 곳부터 보여 드립니다.</a>';drawWx();
 const sec=(t,k,l)=>`<div class="nearhead"><h2>${t}</h2>${l.length?`<button type="button" data-tile="${k}">모두 보기</button>`:''}</div>`+(l.length?`<div class="scroller" tabindex="0" aria-label="${t}">${l.slice(0,8).map(x=>card(x.o,'compact')).join('')}</div>`:`<div class="empty"><b>가까운 곳에서 찾지 못했습니다</b><p class="note">찾기에서 거리나 날짜를 넓혀 보세요.</p><button type="button" data-tile="${k}">넓혀서 찾기</button></div>`);
 if(load!=='ok'){$('near').innerHTML=NONE();return}if(!st.loc){$('near').innerHTML='';return}
 const o={far:'10',cost:'free'},P=[...pickList('museum',o).slice(0,4),...pickList('library',o).filter(x=>x.o.kid).slice(0,3),...pickList('park',o).slice(0,3)].sort((a,b)=>a.r-b.r);
 $('near').innerHTML=sec('이번 주말 무료 행사','event',pickList('event',{when:'weekend',far:'30',cost:'free'}))+sec('가까운 무료 장소',P[0]?.o.k==='library'?'library':P[0]?.o.k==='park'?'park':'museum',P)+sec('마땅한 곳이 없을 때, 쇼핑몰','mall',pickList('mall',{far:'30'}));
}
function drawSearch(){
 for(const k of['kind','far','when','cost'])$(k).innerHTML=OPT[k].map(([v,t])=>press(k,v,t,st[k]===v)).join('');$('whenBox').hidden=st.kind!=='event';$('cost').closest('fieldset').hidden=st.kind==='mall';
 $('here').innerHTML=ic('pin')+`<span>${esc(locName())||'지역을 정해 주세요'}</span><u>바꾸기</u>`;results();
 const p=st.loc?.sg?[st.loc.sd,st.loc.sg].join(' '):'',y=new Date(),ym=`${y.getFullYear()}년 ${y.getMonth()+1}월`;$('selfNote').textContent=p?`"${p}" 검색 결과를 바로 엽니다. 광고 글이 섞일 수 있으니 여러 글을 견주어 보세요.`:'지역을 정하면 그 지역으로 찾아 줍니다.';
 $('selfLinks').innerHTML=(p?[['블로그 후기',naver(p+' 아이와 가볼만한 곳 내돈내산 후기',1)],['유튜브 영상',tube(p+' 아이와 가볼만한 곳')],['무료 체험',naver(`${p} 어린이 무료 체험 ${ym}`)],['도서관 프로그램',naver(`${p} 도서관 어린이 프로그램 ${ym}`)],['육아종합지원센터',naver(p+' 육아종합지원센터')]]:[]).map(x=>`<a href="${esc(x[1])}" ${ext}>${x[0]}</a>`).join('');
}
function results(){
 $('lead').hidden=true;if(load!=='ok'){$('out').innerHTML=NONE();return}
 if(!st.loc){$('out').innerHTML='<div class="empty" style="margin-top:18px"><b>지역을 먼저 정해 주세요</b><button type="button" data-go="profile">지역 정하기</button></div>';return}
 const l=pickList(st.kind,{q:word}),n=l.length,w=lean();
 if(n&&w!=='any'&&st.kind==='event'){$('lead').hidden=false;$('lead').textContent=(st.lean==='auto'?advise(wxSel())[1]+'. ':'')+(w==='in'?'실내를 먼저 보여 드립니다.':'야외를 먼저 보여 드립니다.')}
 const maybe=st.kind!=='mall'&&st.cost==='free'&&st.kind!=='library'&&st.kind!=='park'?pickList(st.kind,{q:word,cost:'all'}).length-n:0;
 $('out').innerHTML=n?`<h2>${esc(OPT.kind.find(x=>x[0]===st.kind)[1])} <em>${n}</em></h2><div class="list">${l.slice(0,shown).map(x=>card(x.o)).join('')}</div>${n>shown?`<button type="button" class="more2" id="more">${n-shown}개 더 보기</button>`:''}`:
 `<h2>맞는 곳을 찾지 못했습니다</h2><p>거리${st.kind==='event'?'나 날짜':''}를 넓혀 보세요.</p>`;
 if(st.kind==='mall'){const p=[st.loc.sg,''].join(' ');$('out').innerHTML+=`<h2>가까운 마트 찾기</h2><p class="note">지도에서 ${esc(st.loc.sg||'')} 주변 매장을 바로 엽니다. 대형마트는 한 달에 두 번 쉬는 곳이 많으니 여는 날을 확인하세요.</p><div class="row links">${['이마트','트레이더스','롯데마트','코스트코','하나로마트'].map(m=>`<a href="${esc(map(p+m))}" ${ext}>${m}</a>`).join('')}</div>${NOTES.notice?`<p class="note">${esc(NOTES.notice.t)} <a href="${esc(NOTES.notice.u)}" ${ext}>기사 보기</a></p>`:''}`}
 else if(st.kind==='event'&&n<3)$('out').innerHTML+='<div class="empty" style="margin-top:16px"><b>마땅한 행사가 없으면 쇼핑몰은 어떠세요?</b><p class="note">유아휴게실과 주차 정보를 함께 볼 수 있습니다.</p><button type="button" data-tile="mall">가까운 쇼핑몰 보기</button></div>';
 if(maybe>0)$('out').innerHTML+=`<div class="empty" style="margin-top:16px"><b>요금을 확인해야 하는 곳이 ${maybe}개 더 있습니다</b><button type="button" data-k="cost" data-v="all">함께 보기</button></div>`;
}
function drawSaved(){
 const L=Object.values(st.saved).filter(v=>v?.item?.t).sort((a,b)=>b.at-a.at),D=L.filter(v=>v.visited),T=L.filter(v=>!v.visited),l=st.tab==='done'?D:T;
 $('savedTab').innerHTML=press('tab','todo','가 볼 곳 '+T.length,st.tab!=='done')+press('tab','done','다녀온 곳 '+D.length,st.tab==='done');
 $('savedList').innerHTML=l.length?`<div class="list">${l.map(v=>card(v.item,'saved')).join('')}</div>`:`<div class="empty" style="margin-top:16px"><b>${st.tab==='done'?'아직 다녀온 곳이 없습니다':'아직 찜한 곳이 없습니다'}</b><p class="note">${st.tab==='done'?'찜한 곳에서 다녀왔어요를 누르면 여기에 모입니다.':'마음에 드는 곳의 하트를 누르면 여기에 모입니다.'}</p><button type="button" data-go="search">찾으러 가기</button></div>`;
}
function drawProfile(){
 const L=st.loc,o=(l,v)=>l.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join(''),ko=(a,b)=>a.localeCompare(b,'ko'),sd=$('sd').dataset.v||L?.sd||'';
 $('sd').innerHTML='<option value="">고르기</option>'+o([...REG.keys()].sort(ko),sd);$('sg').innerHTML='<option value="">고르기</option>'+o([...(REG.get(sd)?.keys()||[])].sort(ko),L?.sd===sd?L?.sg:'');$('sg').disabled=!sd;
 $('ages').innerHTML=OPT.ages.map(([v,t])=>press('ages',v,t,st.ages.includes(v))).join('');
 $('about').textContent=AT?`${pretty(iso(new Date(AT)))}에 받은 자료이며 하루 한 번 새로 받습니다. 행사 ${EV.length.toLocaleString()}개, 장소 ${PL.length.toLocaleString()}곳이 있습니다.`:'아직 받아 둔 자료가 없습니다.';
}
function draw(){const a=document.activeElement?.dataset,k=a&&['heart','visit','memo','more','day','k'].find(x=>a[x]),sel=k&&`[data-${k}="${CSS.escape(a[k])}"]`+(k==='k'?`[data-v="${CSS.escape(a.v)}"]`:'');const y=[...document.querySelectorAll('.scroller,.days')].map(x=>x.scrollLeft);
 drawHome();drawSearch();drawSaved();drawProfile();[...document.querySelectorAll('.scroller,.days')].forEach((x,i)=>{if(y[i])x.scrollLeft=y[i]});if(sel)document.querySelector(`.view:not([hidden]) ${sel}`)?.focus({preventScroll:true})}

const VIEW={home:['홈','home'],search:['찾기','search'],saved:['찜','heart'],profile:['설정','user']};let view='';
function route(){const v=location.hash.slice(1),n=Object.hasOwn(VIEW,v)?v:'home';if(n===view)return;view=n;document.body.dataset.view=n;for(const k in VIEW)$('v-'+k).hidden=k!==n;
 $('tabs').innerHTML=Object.entries(VIEW).map(([k,[t,i]])=>`<a href="#${k}"${k===n?' aria-current="page"':''}>${ic(i)}${t}</a>`).join('');scrollTo(0,0)}
const dark=matchMedia('(prefers-color-scheme:dark)');
function light(){const t=document.documentElement.dataset.theme,h=new Date().getHours();document.documentElement.toggleAttribute('data-night',t==='dark'||(t!=='light'&&dark.matches)||h>=19||h<6)}
const watchTheme=new MutationObserver(light);watchTheme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});dark.addEventListener('change',light);setInterval(light,6e5);

function heart(id){const v=st.saved[id];if(v){delete st.saved[id];save();toast('찜에서 뺐습니다.',()=>{st.saved[id]=v;save();draw()})}else{const o=find(id);if(!o)return;st.saved[id]={item:o,at:Date.now(),visited:false,memo:''};if(save())toast('찜했습니다.');else delete st.saved[id]}
 if($('detail').open)$('detailBody').querySelector('.heart')?.setAttribute('aria-pressed',!!st.saved[id]);draw()}
let mid2='';
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.heart)return heart(d.heart);
 if(d.more){const o=find(d.more);if(o){$('detailBody').innerHTML=card(o);$('detail').showModal()}return}
 if('close'in d)return b.closest('dialog').close();
 if(d.visit){const v=st.saved[d.visit];v.visited=!v.visited;save();draw();return toast(v.visited?'다녀온 곳으로 옮겼습니다.':'가 볼 곳으로 옮겼습니다.')}
 if(d.memo){mid2=d.memo;$('memoT').textContent=st.saved[mid2].item.t;$('mText').value=st.saved[mid2].memo||'';return $('memo').showModal()}
 if(d.day){wxPick=d.day;st.lean='auto';save();return draw()}
 if(d.go){location.hash=d.go;return}
 if(d.tile){st.kind=d.tile;shown=20;word=$('word').value='';save();draw();location.hash='search';return}
 if(b.id==='gps')return gps();if(b.id==='more'){shown+=20;return results()}if(b.id==='again'){load='wait';draw();return start()}
 if(b.id==='share'){const u=location.href.split('#')[0];if(navigator.share)navigator.share({title:'아이랑 어디 갈까',url:u}).catch(()=>{});else navigator.clipboard.writeText(u).then(()=>toast('주소를 복사했습니다.'),()=>toast(u));return}
 const{k,v}=d;if(!k)return;if(k==='ages')st.ages=st.ages.includes(v)?st.ages.filter(x=>x!==v):[...st.ages,v];else st[k]=v;shown=20;save();draw();
});
$('sd').onchange=e=>{e.target.dataset.v=e.target.value;const one=[...(REG.get(e.target.value)?.keys()||[])];if(one.length===1){setLoc({sd:e.target.value,sg:one[0],...centre(e.target.value,one[0])});return}drawProfile()};
$('sg').onchange=e=>{const sd=$('sd').value,sg=e.target.value;if(sd&&sg){setLoc({sd,sg,...centre(sd,sg)});toast('지역을 정했습니다: '+sg)}};
let wt;$('word').oninput=e=>{clearTimeout(wt);wt=setTimeout(()=>{word=e.target.value.trim();shown=20;results()},200)};
$('mform').onsubmit=()=>{const v=st.saved[mid2];if(v){v.memo=$('mText').value.trim();if(save())toast('메모를 저장했습니다.');draw()}};
$('tiles').innerHTML=[['event','tplace','무료 행사'],['museum','tdome','박물관·과학관'],['library','library','도서관'],['park','tfree','놀이터 있는 공원'],['mall','tmall','쇼핑몰·백화점·아울렛']].map(x=>`<button type="button" data-tile="${x[0]}"><img src="img/${x[1]}.webp" alt=""><span>${x[2]}</span></button>`).join('');
/* 관광공사 자료에 없는 곳은 직접 확인한 주소로 넣는다. 거리는 같은 구의 가운데를 쓴다 */
function extra(){for(const n of NOTES.items)if(n.add&&!PL.some(o=>noteOf(o)===n)){const l=PL.filter(o=>o.sd===n.add.sd&&o.sg===n.add.sg&&o.la);if(l.length)PL.push({id:'n'+flat(n.nm),src:'note',t:n.nm,k:'mall',io:n.add.mk==='outlet'?'':'in',la:mid(l,'la'),ln:mid(l,'ln'),near:1,...n.add})}}
async function start(){
 try{const g=async f=>{const r=await fetch('data/'+f,{cache:'no-cache'});if(!r.ok)throw 0;return r.json()},[e,p,m]=await Promise.all([g('events.json'),g('places.json'),g('../mall-notes.json').catch(()=>null)]);EV=e.items;PL=p.items;if(m){NOTES=m;extra()}AT=e.at;load=EV.length+PL.length?'ok':'bad';regions();if(st.loc?.gps&&!st.loc.sg){Object.assign(st.loc,nearest(st.loc)||{});save()}}catch{load='bad'}
 draw();
}
addEventListener('hashchange',route);light();route();draw();start();weather();
