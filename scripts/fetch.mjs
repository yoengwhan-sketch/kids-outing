// 공공데이터를 받아 site/data 에 정리해 둔다. 열쇠는 환경 변수 DATA_GO_KR_KEY 로만 받는다.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import net from 'node:net';
net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
// 공공데이터포털은 GitHub 서버 가운데 일부에서 연결되지 않는다. 그래서 워크플로가 서버를 바꿔 가며 차례로 다시 받는다.
const FRESH=6*36e5;

export const clean=(s,n=160)=>{const t=String(s??'').replace(/<br\s*\/?>/gi,' ').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1)+'…':t};
export const web=s=>{const t=String(s??''),m=t.match(/href=["']?([^"'\s>]+)/i)||t.match(/https?:\/\/[^\s"'<>]+/i)||t.trim().match(/^(www\.[^\s"'<>]+)$/i);if(!m)return'';let u=(m[1]||m[0]).replace(/&amp;/g,'&');if(/^www\./i.test(u))u='http://'+u;try{const x=new URL(u);return/^https?:$/.test(x.protocol)?x.href:''}catch{return''}};
export const day=s=>{const m=String(s??'').match(/^(\d{4})-?(\d\d)-?(\d\d)/);return m&&!isNaN(Date.parse(`${m[1]}-${m[2]}-${m[3]}`))?`${m[1]}-${m[2]}-${m[3]}`:''};
const hm=s=>{const m=String(s??'').match(/^(\d{1,2}):?(\d\d)/);return m&&(+m[1]||+m[2])?`${m[1].padStart(2,'0')}:${m[2]}`:''};
const span=(a,b)=>hm(a)&&hm(b)?`${hm(a)}~${hm(b)}`:hm(a);

const SHORT={서울:'서울특별시',부산:'부산광역시',대구:'대구광역시',인천:'인천광역시',광주:'전남광주통합특별시',대전:'대전광역시',울산:'울산광역시',세종:'세종특별자치시',세종시:'세종특별자치시',경기:'경기도',강원:'강원특별자치도',강원도:'강원특별자치도',충북:'충청북도',충남:'충청남도',전북:'전북특별자치도',전라북도:'전북특별자치도',전남:'전남광주통합특별시',경북:'경상북도',경남:'경상남도',제주:'제주특별자치도',세종특별시:'세종특별자치시',경개도:'경기도',광주광역시:'전남광주통합특별시',전라남도:'전남광주통합특별시',제주도:'제주특별자치도'};
export function region(addr){
 const w=clean(addr,200).split(' ');if(!w[0])return['',''];
 let sd=SHORT[w[0]]||w[0];if(!/(특별시|광역시|자치시|자치도|도)$/.test(sd))return['',''];
 if(sd==='세종특별자치시')return[sd,'세종시'];
 if(!/[시군구]$/.test(w[1]||''))return[sd,''];
 return[sd,/시$/.test(w[1])&&/^[가-힣]+구$/.test(w[2]||'')?w[1]+' '+w[2]:w[1]];
}
const spot=(la,ln)=>{la=+la;ln=+ln;return la>32.5&&la<39&&ln>124&&ln<132.1?{la:+la.toFixed(5),ln:+ln.toFixed(5)}:{}};

/* 요금: free 무료, most 들어가는 것은 무료이고 안에서 일부 유료, part 일부만 무료, paid 유료, ask 확인 필요 */
export function fee(text){
 const t=clean(text,300);if(!t)return'ask';
 const no=/무료\s*(가|는)?\s*(아님|아닙|불가|없)/.test(t),free=/무료|공짜/.test(t)&&!no,won=/[1-9][\d,]*\s*(원|천원|만\s*원)|유료/.test(t)||/^[1-9][\d,]*$/.test(t);
 if(free&&/입장(료|권)[^)]{0,12}(별도|원)|별도\s*입장/.test(t)&&won)return'part';
 if(free&&/^[-\s\[○※]*((입장|관람)(료)?\s*)?무료(?!\s*:)/.test(t)&&!/^[^(]*무료\s*\/\s*[1-9]/.test(t)&&(won||/일부|체험|부스/.test(t)))return'most';
 if(free)return won||/(회원|학생|경로|장애|유공|미만|이하|이상|어린이|미취학|도민|시민|군민|구민|주민|주차|셔틀|체험)[^.,/]{0,12}무료|일부\s*무료|무료\s*(체험|주차)/.test(t)?'part':'free';
 if(won)return'paid';
 return /^0\s*원?$/.test(t)?'free':'ask';
}
/* 몇 살부터 들어갈 수 있는지. 모르면 null */
export function minAge(text){
 const t=clean(text,200);if(!t)return null;let m;
 if((m=t.match(/(\d{1,3})\s*개월\s*(이상|부터|~|-)/)))return Math.floor(m[1]/12);
 if((m=t.match(/(\d{1,2})\s*세?\s*(이상|부터|~|-)/)))return+m[1];
 if(/미취학[^.]{0,8}(불가|제한)|초등(학생|학교)?[^.]{0,6}(이상|부터)/.test(t))return 7;
 if(/중학생[^.]{0,6}(이상|부터)/.test(t))return 13;if(/고등학생[^.]{0,6}(이상|부터)/.test(t))return 16;if(/성인|청소년\s*관람\s*불가/.test(t))return 19;
 if(/전\s*연령|전체\s*(관람|이용)|누구나|제한\s*없|연령\s*무관/.test(t))return 0;
 return null;
}
const KID=/어린이|아이와|아이들|유아|영유아|아동|키즈|가족|동화|인형극|초등|방학|동요|그림책|만들기|놀이|체험|마술|버블|과학|공룡|곤충/;
const ADULT=/근로자|산업안전|정기교육|학교\s*연계|바이어|박람회|페어|마라톤|채용|직무|19\s*금|성인\s*(대상|전용)|청소년\s*관람\s*불가|맥주|와인|소주|주류|막걸리/;
export const forKid=t=>KID.test(t);
const IN=/공연장|극장|아트홀|홀\b|홀$|회관|도서관|박물관|미술관|전시|센터|체육관|실내|강당/,OUT=/공원|광장|야외|일원|일대|거리|해변|해수욕장|숲|수목원|운동장|하천|천변|둔치|잔디/;
const io=t=>OUT.test(t)?'out':IN.test(t)?'in':'';
const id=(...a)=>{const s=a.join('|').replace(/\s/g,'');let x=5381,y=52711;for(const c of s){const n=c.codePointAt(0);x=(x*33^n)>>>0;y=(y*31+n)>>>0}return x.toString(36)+y.toString(36)};
const pack=o=>{for(const k in o)if(o[k]===''||o[k]==null||o[k]===0&&/^(kid|sm|apt)$/.test(k))delete o[k];return o};
/* 표준데이터는 필드 이름을 fcltyNm 또는 FCLTY_NM 으로 준다 */
const low=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k.replace(/_/g,'').toLowerCase(),v]));
/* 2026년 7월에 나뉜 인천의 구. 옛 주소로 남은 자료를 좌표로 새 이름에 맞춘다 (아라뱃길 북쪽은 검단구, 섬 쪽은 영종구) */
export const newGu=(sd,sg,p)=>sd!=='인천광역시'||!p.la?sg:sg==='서구'?p.la>37.567?'검단구':'서해구':sg==='중구'?p.ln<126.58?'영종구':'제물포구':sg==='동구'?'제물포구':sg;
const where=(a,la,ln)=>{const[sd,sg]=region(a),p=spot(la,ln);return{a,sd,sg:newGu(sd,sg,p),...p}};
const base=(o,src)=>({src,...where(clean(o.rdnmadr||o.lnmadr,120),o.latitude,o.longitude)});

export const MAP={
 event(r){const o=low(r),t=clean(o.eventnm,90),s=day(o.eventstartdate),e=day(o.eventenddate)||s,all=[t,o.eventco,o.entncage].join(' ');if(!t||!s||ADULT.test(all)||minAge(o.entncage)>12)return null;
  const ft=clean([o.chrgeinfo,o.admfee].filter(Boolean).filter((x,i,l)=>l.indexOf(x)===i).join(' / '),120);
  return pack({id:id('e',t,s,o.opar),...base(o,'event'),t,v:clean(o.opar,70),s,e,h:span(o.eventstarttime,o.eventendtime),d:clean(o.eventco),fee:fee(ft),ft,ag:clean(o.entncage,60),min:minAge(o.entncage),io:io(clean(o.opar))||io(t),kid:+forKid(all),bk:clean(o.advantkinfo,80),u:web(o.homepageurl),tel:clean(o.phonenumber,30),k:'show'})},
 tour(r,i={}){const t=clean(r.title,90),s=day(r.eventstartdate),e=day(r.eventenddate)||s,all=[t,i.program,i.agelimit,i.subevent].join(' ');if(!t||!s||ADULT.test(t+(i.agelimit||''))||minAge(i.agelimit)>12)return null;
  const v=clean(i.eventplace,70),ft=clean(i.usetimefestival,120);
  return pack({id:id('t',r.contentid),src:'tour',...where(clean([r.addr1,r.addr2].filter(Boolean).join(' '),120),r.mapy,r.mapx),t,v,s,e,h:clean(i.playtime,80),d:clean(i.program),fee:fee(ft),ft,ag:clean(i.agelimit,60),min:minAge(i.agelimit),io:io(v)||io(t)||(/축제|해맞이|해돋이/.test(t)?'out':''),kid:+forKid(all),bk:clean(i.bookingplace,80),u:web(i.eventhomepage),tel:clean(r.tel||i.sponsor1tel,40),k:'fest'})},
 museum(r){const o=low(r),t=clean(o.fcltynm,80);if(!t)return null;const n=x=>/^\s*\d[\d,]*\s*원?\s*$/.test(String(x??''))?+String(x).replace(/\D/g,''):null,A=n(o.adultchrge),C=n(o.childchrge),x=clean(o.etcchrgeinfo,90);
  let f='ask';const pub=/[시군구도청]$|시청|군청|구청|공단|공사|재단|국립|시립|도립|군립|구립|대학|교육|문화원|연구원|박물관사업소|사업소|관리소|위원회|은행|부$/.test(clean(o.operinstitutionnm))||/국립|시립|도립|군립|구립|대학/.test(t);
  if(A===0&&C===0)f=['paid','part','most'].includes(fee(x))?'part':pub||fee(x)==='free'?'free':'ask';else if(C===0&&A>0)f='kid';else if(A>0||C>0)f='paid';else if(x)f=fee(x);
  const won=v=>v===0?'무료':v.toLocaleString('en')+'원',ft=[C!=null&&f!=='ask'?'어린이 '+won(C):'',A!=null&&f!=='ask'?'어른 '+won(A):'',x].filter(Boolean).join(', ');
  return pack({id:id('m',t,o.rdnmadr||o.lnmadr),...base(o,'museum'),t,h:[span(o.weekdayoperopenhhmm,o.weekdayopercolsehhmm)&&'평일 '+span(o.weekdayoperopenhhmm,o.weekdayopercolsehhmm),span(o.holidayoperopenhhmm,o.holidaycloseopenhhmm)&&'공휴일 '+span(o.holidayoperopenhhmm,o.holidaycloseopenhhmm)].filter(Boolean).join(', '),off:clean(o.rstdeinfo,80),d:clean(o.fcltyintrcn),fee:f,ft,io:'in',kid:+forKid(t),u:web(o.homepageurl),tel:clean(o.operphonenumber||o.phonenumber,30),k:/과학|천문|우주|체험/.test(t)?'science':'museum'})},
 library(r){const o=low(r),t=clean(o.lbrrynm,80);if(!t||/교도소|병영|점자/.test(t))return null;const kid=/어린이|기적/.test(t+clean(o.lbrryse));
  const x=[['평일',o.weekdayoperopenhhmm,o.weekdayopercolsehhmm],['토',o.satoperoperopenhhmm,o.satoperclosehhmm],['공휴일',o.holidayoperopenhhmm,o.holidaycloseopenhhmm]].filter(x=>span(x[1],x[2])).map(x=>x[0]+' '+span(x[1],x[2])).join(', ');
  return pack({id:id('l',t,o.rdnmadr),...base(o,'library'),t,h:x,off:clean(o.closeday,80),fee:'free',ft:'책 읽기와 열람 무료',io:'in',kid:+kid,u:web(o.homepageurl),tel:clean(o.phonenumber,30),k:'library',sm:+(/작은/.test(t+clean(o.lbrryse))),apt:+/아파트|APT|단지\s*내|관리동/i.test(clean(o.rdnmadr||o.lnmadr,200)+t)})},
 park(r){const o=low(r),t=clean(o.parknm,60),p=clean(o.amsmtfclty,90).replace(/\+/g,', '),ar=parseFloat(String(o.parkar||'').replace(/,/g,''));if(!t||!p||/^(없음|-|0)$/.test(p)||!(ar>=10000))return null;
  return pack({id:id('p',t,o.lnmadr||o.rdnmadr),...base(o,'park'),t,d:'놀이 시설: '+p,fee:'free',ft:'공원 입장 무료',io:'out',kid:1,tel:clean(o.phonenumber,30),k:'park'})},
};

/* 문화정보(한눈에보는문화정보)는 XML 로만 온다 */
export const xml=(t,tag='item')=>[...String(t).matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`,'g'))].map(m=>Object.fromEntries([...m[1].matchAll(/<(\w+)>([\s\S]*?)<\/\1>/g)].map(x=>[x[1],x[2].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/,'$1')])));
MAP.culture=(r,i={})=>{const t=clean(r.title,90),s=day(r.startDate),e=day(r.endDate)||s,d=clean(clean(i.contents1,2000)),all=[t,d,r.realmName].join(' ');if(!t||!s||ADULT.test(t)||r.realmName==='영화')return null;
 const v=clean(r.place,70),ft=clean(i.price,120),w=where(clean(i.placeAddr,120),r.gpsY||i.gpsY,r.gpsX||i.gpsX);if(!w.sd)[w.sd]=region((r.area||'')+' ');
 const m=minAge((t+' '+d).match(/[^.]{0,12}(\d+\s*(세|개월)\s*이상|미취학[^.]{0,8}불가)/)?.[0]);if(m>12)return null;
 return pack({id:id('c',r.seq),src:'culture',...w,t,v,s,e,d,fee:fee(ft),ft,min:m,io:io(v)||(/전시|연극|뮤지컬|음악|무용|국악/.test(r.realmName||'')?'in':''),kid:+forKid(t+' '+d),u:web(i.url)||web(i.placeUrl),tel:clean(i.phone,30),k:/전시|미술/.test(r.realmName||'')?'expo':'show'})};

/* 서울시 문화행사 정보 (서울 열린데이터광장, 매일 갱신) */
MAP.seoul=r=>{const t=clean(r.TITLE,90),s=day(r.STRTDATE),e=day(r.END_DATE)||s,ag=clean(r.USE_TRGT,60),d=clean(r.PROGRAM||r.ETC_DESC),m=minAge(ag);if(!t||!s||ADULT.test(t+' '+ag)||m>12||/온라인|ZOOM|홈페이지|누리집/i.test(r.PLACE||''))return null;
 const free=/무료/.test(r.IS_FREE||''),ft=clean(r.USE_FEE,120),f=fee(ft),g=clean(r.GUNAME,20);let p=spot(r.LAT,r.LOT);if(!p.la)p=spot(r.LOT,r.LAT);
 return pack({id:id('s',t,s,r.PLACE),src:'seoul',sd:'서울특별시',sg:/구$/.test(g)?g:'',...p,t,v:clean(r.PLACE,70),s,e,h:clean(r.PRO_TIME,80),d,fee:free?(f==='paid'||f==='part'?'ask':f==='most'?'most':'free'):f==='free'?'ask':f==='ask'&&/유료/.test(r.IS_FREE||'')?'paid':f,ft:ft||clean(r.IS_FREE),ag,min:m,io:io(clean(r.PLACE))||io(t),kid:+(forKid([t,ag].join(' '))||/교육|체험/.test(r.CODENAME||'')&&!/성인/.test(ag)),u:web(r.HMPG_ADDR)||web(r.ORG_LINK),k:/전시|미술/.test(r.CODENAME||'')?'expo':/축제/.test(r.CODENAME||'')?'fest':'show'})};

/* 쇼핑몰, 백화점, 아울렛, 대형마트 (관광공사 쇼핑 자료). 면세점은 뺀다 */
export const mallKind=r=>{const c=r.lclsSystm3||'',t=clean(r.title,90);if(/면세|홈플러스|누죤|에이피엠|맥스타일|apm\b/i.test(t))return'';if(c==='SH010100')return'dept';if(c==='SH020200')return'outlet';if(c==='SH020100')return'mall';if(c.startsWith('SH03'))return'mart';return''};
/* 모다아울렛은 안에 든 매장만 올라와 있어, 그 주소로 지점을 만든다 */
export const moda=l=>{const m=new Map();for(const r of l){const b=clean(r.title,120).match(/모다\s*아울렛\s*([가-힣]+점)/)?.[1];if(b&&!m.has(b)&&+r.mapx)m.set(b,{contentid:'moda-'+b,title:'모다아울렛 '+b,addr1:clean(r.addr1,120).replace(/\s*(\(|,|지하|\d+층).*$/,''),mapx:r.mapx,mapy:r.mapy,lclsSystm3:'SH020200',noIntro:1})}return[...m.values()]};
MAP.mall=(r,i={})=>{const t=clean(r.title,80),k=mallKind(r);if(!t||!k)return null;
 return pack({id:id('g',r.contentid),src:'mall',...where(clean([r.addr1,r.addr2].filter(Boolean).join(' '),120),r.mapy,r.mapx),t,k:'mall',mk:k,h:clean(i.opentime,120),off:clean(i.restdateshopping,80),pk:clean([i.parkingshopping,i.parkingfeeshopping].filter(Boolean).join(' '),120),bb:clean(i.chkbabycarriageshopping,60),d:clean(i.shopguide,140),io:k==='outlet'?'':'in',tel:clean(r.tel||i.infocentershopping,60)})};

const STD={event:['tn_pubr_public_pblprfr_event_info_api','공연행사'],museum:['tn_pubr_public_museum_artgr_info_api','박물관·미술관'],library:['tn_pubr_public_lbrry_api','도서관'],park:['tn_pubr_public_cty_park_info_api','도시공원']};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url,tries=3){let err;for(let i=0;i<tries;i++){try{const r=await fetch(url,{signal:AbortSignal.timeout(45000)}),t=await r.text();let j;try{j=JSON.parse(t)}catch{const m=t.match(/<(?:returnAuthMsg|errMsg|resultMsg)>([^<]+)/);throw new Error(m?m[1]:'HTTP '+r.status+' JSON 아님')}
  const h=j.response?.header||j.header||j,c=String(h.resultCode??'');if(c&&!/^0+$/.test(c)){const e=new Error(c+' '+(h.resultMsg||''));e.stop=/^(3|03|20|30|31|22)$/.test(c);throw e}return j.response?.body||j.body||j}
 catch(e){err=e;if(e.stop)break;await wait((+process.env.WAIT||2000)*(i+1))}}throw new Error(err.message+(err.cause?.code?' '+err.cause.code:''))}
async function getXml(url,tries=3){let err;for(let i=0;i<tries;i++){try{const r=await fetch(url,{signal:AbortSignal.timeout(45000)}),t=await r.text(),c=t.match(/<(?:resultCode|returnReasonCode)>\s*(\d+)/)?.[1];
 if(r.status===401||r.status===403||c&&!/^0+$/.test(c)){const e=new Error((c||r.status)+' '+(t.match(/<(?:returnAuthMsg|resultMsg)>([^<]+)/)?.[1]||'허락되지 않음'));e.stop=true;e.auth=r.status===401||r.status===403||/^(20|30)$/.test(c||'');throw e}if(!r.ok||!t.includes('<'))throw new Error('HTTP '+r.status);return t}
 catch(e){err=e;if(e.stop)break;await wait((+process.env.WAIT||2000)*(i+1))}}const e=new Error(err.message+(err.cause?.code?' '+err.cause.code:''));e.auth=err.auth;throw e}
const rowsOf=b=>{const i=b.items?.item??b.items;return Array.isArray(i)?i:i&&typeof i==='object'?[i]:[]};
async function pages(make,size){let all=[],n=1,total=1;while(all.length<total&&n<=80){const b=await get(make(n,size)),r=rowsOf(b);total=+b.totalCount||0;if(!r.length)break;all.push(...r);n++}
 if(all.length<total*.9)throw new Error(`일부만 받음 ${all.length}/${total}`);return all}

const DIR=new URL('../site/data/',import.meta.url),read=async(f,d)=>{try{return JSON.parse(await readFile(new URL(f,DIR),'utf8'))}catch{return d}};
export const kst=(n=0)=>new Date(Date.now()+9*36e5+n*864e5).toISOString().slice(0,10);
/* 새로 받은 것이 갑자기 크게 줄면 고장으로 보고 이전 것을 쓴다 */
export const keep=(now,was)=>now&&now.length&&(was.length<50||now.length>=was.length*.4);
export function dedupe(l){const m=new Map();for(const o of l){const k=o.t.replace(/제?\s*\d+\s*회|20\d\d\s*년?/g,'').replace(/[^가-힣a-z0-9]/gi,'')||o.t,q=k+'|'+(o.s||'')+'|'+(o.sd||'')+(o.s?'':'|'+(o.sg||''));const p=m.get(q);if(!p||Object.keys(o).length>Object.keys(p).length)m.set(q,o)}return[...m.values()]}

async function main(){
 const raw=(process.env.DATA_GO_KR_KEY||'').trim();if(!raw){console.error('DATA_GO_KR_KEY 가 없습니다. 저장소 Settings > Secrets and variables > Actions 에 넣어 주세요.');process.exit(1)}
 const key=encodeURIComponent(/%[0-9a-f]{2}/i.test(raw)?decodeURIComponent(raw):raw),hide=s=>String(s).split(key).join('***').split(raw).join('***');
 const ev0=await read('events.json',{items:[]}),pl0=await read('places.json',{items:[]}),st=await read('status.json',{sources:{}}),intro=await read('intro.json',{});
 const prev=s=>[...ev0.items,...pl0.items].filter(o=>o.src===s),got={},now=new Date().toISOString();
 const done=(s,name,list,note)=>{const was=prev(s);if(keep(list,was)){got[s]=list;st.sources[s]={name,ok:true,at:now,count:list.length}}else{got[s]=was;st.sources[s]={...st.sources[s],name,ok:false,tried:now,count:was.length,note:hide(note||'받은 자료가 너무 적음')}}console.log(name,st.sources[s].ok?'성공':'실패',st.sources[s].count,st.sources[s].ok?'':st.sources[s].note)};
 const fresh=s=>{const x=st.sources[s];if(process.env.FORCE==='true'||!x?.ok||Date.now()-Date.parse(x.at)>FRESH)return false;got[s]=prev(s);console.log(x.name,'이미 받음',x.count);return true};
 for(const[s,[ep,name]]of Object.entries(STD)){if(fresh(s))continue;try{done(s,name,(await pages((n,z)=>`https://api.data.go.kr/openapi/${ep}?serviceKey=${key}&pageNo=${n}&numOfRows=${z}&type=json`,1000)).map(r=>MAP[s](r)).filter(Boolean))}catch(e){done(s,name,null,e.message)}}
 if(!fresh('tour'))try{
  const T='https://apis.data.go.kr/B551011/KorService2/',c=`serviceKey=${key}&MobileOS=ETC&MobileApp=KidsOuting&_type=json`,t=kst();
  const l=(await pages((n,z)=>`${T}searchFestival2?${c}&arrange=A&eventStartDate=${kst(-200).replace(/-/g,'')}&pageNo=${n}&numOfRows=${z}`,100)).filter(r=>(day(r.eventenddate)||day(r.eventstartdate))>=t);
  let calls=0,fail=0;const next={};
  for(const r of l){const h=intro[r.contentid];if(h&&h.m===r.modifiedtime){next[r.contentid]=h;continue}
   if(calls>=500||fail>=5){if(h)next[r.contentid]=h;continue}
   try{calls++;const x=rowsOf(await get(`${T}detailIntro2?${c}&contentId=${r.contentid}&contentTypeId=15`,2))[0]||{};next[r.contentid]={m:r.modifiedtime,i:Object.fromEntries(['eventplace','playtime','program','subevent','usetimefestival','agelimit','bookingplace','eventhomepage','sponsor1tel'].filter(k=>x[k]).map(k=>[k,k==='eventhomepage'?web(x[k]):clean(x[k],300)]))};await wait(60)}catch{fail++;if(h)next[r.contentid]=h}}
  await mkdir(DIR,{recursive:true});await writeFile(new URL('intro.json',DIR),JSON.stringify(next));
  done('tour','한국관광공사 축제',l.map(r=>MAP.tour(r,next[r.contentid]?.i)).filter(Boolean));
 }catch(e){done('tour','한국관광공사 축제',null,e.message)}
 if(!fresh('mall'))try{
  const T='https://apis.data.go.kr/B551011/KorService2/',c=`serviceKey=${key}&MobileOS=ETC&MobileApp=KidsOuting&_type=json`,all=(await pages((n,z)=>`${T}areaBasedList2?${c}&arrange=A&contentTypeId=38&lclsSystm1=SH&pageNo=${n}&numOfRows=${z}`,1000)),l=moda(all).concat(all.filter(mallKind));
  const old=await read('mall-intro.json',{}),next={};let calls=0,bad=0;
  for(const r of l){if(r.noIntro)continue;const h=old[r.contentid];if(h&&h.m===r.modifiedtime){next[r.contentid]=h;continue}if(calls>=400||bad>=5){if(h)next[r.contentid]=h;continue}
   try{calls++;const x=rowsOf(await get(`${T}detailIntro2?${c}&contentId=${r.contentid}&contentTypeId=38`,2))[0]||{};next[r.contentid]={m:r.modifiedtime,i:Object.fromEntries(['opentime','restdateshopping','parkingshopping','chkbabycarriageshopping','shopguide','infocentershopping'].filter(k=>x[k]).map(k=>[k,clean(x[k],300)]))};await wait(60)}catch{bad++;if(h)next[r.contentid]=h}}
  await writeFile(new URL('mall-intro.json',DIR),JSON.stringify(next));done('mall','쇼핑 시설',l.map(r=>MAP.mall(r,next[r.contentid]?.i)).filter(Boolean));
 }catch(e){done('mall','쇼핑 시설',null,e.message)}
 if(!fresh('culture'))try{
  const B='https://apis.data.go.kr/B553457/cultureinfo/',c=`serviceKey=${key}`,a=kst().replace(/-/g,''),b=kst(45).replace(/-/g,''),l=[];
  for(let n=1,total=1;l.length<total&&n<=12;n++){const x=await getXml(`${B}period2?${c}&from=${a}&to=${b}&PageNo=${n}&numOfrows=500`),q=xml(x);total=+(x.match(/<totalCount>(\d+)/)?.[1]||0);if(!q.length)break;l.push(...q)}
  const old=await read('culture.json',{}),next={},rank=r=>(forKid(r.title)?0:1)+(day(r.startDate)>kst(14)?1:0);let calls=0,bad=0;
  for(const r of l.filter(r=>MAP.culture(r)).sort((x,y)=>rank(x)-rank(y))){const h=old[r.seq];if(h){next[r.seq]=h;continue}if(calls>=450||bad>=5)continue;
   try{calls++;const i=xml(await getXml(`${B}detail2?${c}&seq=${encodeURIComponent(r.seq)}`,2))[0]||{};next[r.seq]=Object.fromEntries(['price','contents1','placeAddr','url','placeUrl','phone','gpsX','gpsY'].filter(k=>i[k]).map(k=>[k,/rl$/.test(k)?web(i[k]):clean(i[k],400)]));await wait(60)}catch{bad++}}
  await writeFile(new URL('culture.json',DIR),JSON.stringify(next));done('culture','문화정보',l.map(r=>MAP.culture(r,next[r.seq])).filter(Boolean));
 }catch(e){if(!st.sources.culture?.at){console.log('문화정보 건너뜀 (신청 전이거나 연결 안 됨)',hide(e.message));delete st.sources.culture;got.culture=[]}else done('culture','문화정보',null,e.message)}
 const sk=(process.env.SEOUL_KEY||'').trim();got.seoul=prev('seoul');
 if(sk&&!fresh('seoul'))try{
  const l=[];for(let a=1,total=1;a<=total&&a<=20000;a+=1000){const x=await get(`http://openapi.seoul.go.kr:8088/${encodeURIComponent(sk)}/json/culturalEventInfo/${a}/${a+999}/`),o=x.culturalEventInfo;if(!o?.row)throw new Error(clean(x.RESULT?.CODE||'응답 형식이 다름'));total=+o.list_total_count||0;l.push(...o.row)}
  done('seoul','서울시 문화행사',l.filter(r=>(day(r.END_DATE)||day(r.STRTDATE))>=kst()).map(r=>MAP.seoul(r)).filter(Boolean));
 }catch(e){done('seoul','서울시 문화행사',null,e.message.split(sk).join('***'))}
 const near=got.museum.concat(got.library,got.park).filter(o=>o.la&&o.sg);
 for(const o of got.culture)if(o.la&&!o.sg){let b=null,d=.03;for(const p of near){const x=(p.la-o.la)**2+(p.ln-o.ln)**2*.63;if(x<d){d=x;b=p}}if(b){o.sd=b.sd;o.sg=b.sg}}
 const t=kst(),items=dedupe([...got.tour,...got.seoul,...got.culture,...got.event].filter(o=>o.e>=t)).sort((a,b)=>a.s<b.s?-1:1),places=dedupe([...got.museum,...got.library,...got.park,...got.mall]);
 await mkdir(DIR,{recursive:true});
 await writeFile(new URL('events.json',DIR),JSON.stringify({at:now,items}));await writeFile(new URL('places.json',DIR),JSON.stringify({at:now,items:places}));await writeFile(new URL('status.json',DIR),JSON.stringify(st,null,1));
 console.log(`행사 ${items.length}, 장소 ${places.length}`);if(Object.values(st.sources).some(x=>!x.ok)){console.error('아직 못 받은 자료가 있습니다.');process.exit(1)}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)await main();
