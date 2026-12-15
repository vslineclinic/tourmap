'use strict';
(() => {
const days = ['수','목','금','토','일','월','화'];
const dates = days.map((_,i)=>'2026-12-'+(16+i));
const monthDay = i => '12.'+(16+i);
const dateAt = ms => new Date(ms+32400000).toISOString().slice(0,10);
const today = () => dateAt(Date.now());
const stamp = ms => {const s=new Date(ms+32400000).toISOString();return s.slice(5,10).replace('-','.')+' '+s.slice(11,16)};
const first = Math.max(0,dates.indexOf(today()));
let active=first, selectedMode='auto';
// Namba, Japan · Open-Meteo daily forecast saved 2026-12-16 00:39 JST.
const base = [
 ['cloud','흐림',12,6,12],['rain','비',15,8,100],['cloud','흐림',14,8,0],['rain','이슬비',12,7,33],
 ['rain','소나기',8,7,98],['rain','이슬비',12,5,49],['cloud','흐림',12,3,10]
].map(([sky,txt,hi,lo,pop],i)=>({sky,txt,hi,lo,pop,day:dates[i]}));
const forecasts = base.map(o=>({...o}));
function sky(code){
 if(code<=1)return ['sun',code?'대체로 맑음':'맑음'];
 if(code===2)return ['mix','구름 조금'];
 if(code===3)return ['cloud','흐림'];
 if(code===45||code===48)return ['cloud','안개'];
 if(code>=95)return ['storm','뇌우'];
 if((code>=71&&code<=77)||code===85||code===86)return ['snow','눈'];
 return ['rain',code>=80?'소나기':code<=57?'이슬비':'비'];
}
function wxIcon(s){
 const sun='<g class="sun"><circle cx="24" cy="24" r="12" fill="#ffb818"/><path stroke="#ffa316" stroke-width="3.7" stroke-linecap="round" d="M24 3v4m0 34v4M3 24h4m34 0h4M9 9l3 3m24 24 3 3M9 39l3-3m24-24 3-3"/></g>';
 const cloud='<path d="M12 35a9 9 0 1 1 .5-18A13 13 0 0 1 38 21a7 7 0 1 1 0 14Z" fill="currentColor"/>';
 const drops='<path class="drops" d="m15 36-2 5m11-4-2 6m11-7-2 5" fill="none" stroke="#4095ff" stroke-width="3.6" stroke-linecap="round"/>';
 return '<svg class="wxicon" viewBox="0 0 48 48" aria-hidden="true">'+(s==='sun'?sun:
    (s==='mix'?'<g transform="scale(.7)">'+sun+'</g>':s==='cloud'?'<g transform="translate(0 3) scale(.74)" opacity=".48">'+cloud+'</g>':'')+
    '<g transform="translate(0 '+(s==='cloud'||s==='mix'?4:-4)+')">'+cloud+'</g>'+
    (s==='snow'?'<path d="M14 39h1m8 2h1m8-2h1" stroke="#5ba3ee" stroke-linecap="round" stroke-width="5"/>':s==='storm'?'<path fill="#ffb000" d="M24 26h9L21 45l1-10h-6Z"/>':s==='rain'?drops:''))+'</svg>';
}
function showWeather(){
 $('#temps').innerHTML=forecasts.map((w,i)=>`<button class="wday" aria-pressed="${i===active}" data-day="${i}"><b>${monthDay(i)} <small>${days[i]}</small></b>${wxIcon(w.sky)}<span>${w.txt}</span><strong>${w.hi}° <i>/</i> <em>${w.lo}°</em></strong></button>`).join('');
 $('#wx-source').textContent=forecasts.some(w=>w.ms)?'7일 예보 · 기온 °C':'12.16 확인 · 7일 예보';
 selectDay(active,false);
}
function selectDay(i,move=true) {
 active=i;$('#wx-more').innerHTML=i===6?'첫날로 <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>':'다음 날짜 <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';
 $$('.wday').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 const box=$('#temps'), b=box.children[i];
 box.scrollTo({left:b.offsetLeft-(box.clientWidth-b.offsetWidth)/2,behavior:move&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
 const w=forecasts[i],past=w.day<today(),wet=['rain','storm','snow'].includes(w.sky)||(w.pop??0)>=50;
 const label = w.ms?'Open-Meteo · '+stamp(w.ms)+' 조회':'Open-Meteo · 12.16 00:39 저장 예보';
 $('#outlook').innerHTML=`<span><b>${monthDay(i)} (${days[i]})</b> ${w.pop!=null?'최대 강수 확률 '+w.pop+'% · ':''}${wet?(w.sky==='snow'?'눈길에 대비해 미끄럽지 않은 신발을 챙기세요.':'접이식 우산을 챙기고 지하상가 위주로 둘러보세요.'):w.hi-w.lo>=8?'일교차가 '+(w.hi-w.lo)+'°예요. 벗기 쉬운 겉옷과 목도리를 챙기세요.':'밤에는 쌀쌀해요. 야경을 볼 때 입을 따뜻한 겉옷을 챙기세요.'}</span><small>${past?'지난 예보 · ':''}${label} · 일본 시간</small>`;
 renderTrip(i,wet);
}
$('#temps').onclick=e=>{const b=e.target.closest('button');if(b){selectedMode='auto';selectDay(+b.dataset.day)}};
$('#wx-more').onclick=()=>{selectedMode='auto';selectDay((active+1)%7)};
const cacheKey='osaka-2026-dec16-forecasts';
const valid=w=>w&&dates.includes(w.day)&&Number.isFinite(w.hi)&&Number.isFinite(w.lo)&&w.lo<=w.hi&&w.lo>=-50&&w.hi<=55&&(!w.pop||Number.isFinite(w.pop));
function decodeRow({day,code,hi,lo,pop,ms}){
 if(!valid({day,hi,lo,pop})||!Number.isInteger(code)||code<0||code>99||!Number.isFinite(ms)||ms>Date.now()||dateAt(ms)>day)return null;
 const [s,t]=sky(code);return {sky:s,txt:t,code,hi:Math.round(hi),lo:Math.round(lo),day,ms,pop:Number.isFinite(pop)&&pop>=0&&pop<=100?Math.round(pop):null};
}
try{for(const row of JSON.parse(localStorage.getItem(cacheKey)||'[]')){const w=decodeRow(row);if(w&&(w.day<today()||Date.now()-w.ms<21600000))forecasts[dates.indexOf(w.day)]=w}}catch{}
async function requestJson(url){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),7000);
 try{const r=await fetch(url,{signal:ctl.signal,cache:'no-store',credentials:'omit'});if(!r.ok)throw Error();return await r.json()}finally{clearTimeout(timer)}
}
async function updateWeather(manual=false){
 const button=$('#wx-refresh'), now=today();
 if(now>dates[6]||now<dateAt(Date.parse(dates[6])-15*86400000)){if(manual)toast('해당 날짜의 저장 예보입니다. 현재 날씨는 일본 기상청에서 확인하세요.');return}
 if(!manual&&forecasts.every(w=>w.day<now||Date.now()-w.ms<1800000))return;
 button.disabled=true;
 try{
  const param=new URLSearchParams({latitude:34.6646,longitude:135.5019,timezone:'Asia/Tokyo',start_date:now>dates[0]?now:dates[0],end_date:dates[6],daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'});
  const {daily:d}=await requestJson('https://api.open-meteo.com/v1/forecast?'+param);
  const rows=d.time.map((day,i)=>decodeRow({day,hi:d.temperature_2m_max[i],lo:d.temperature_2m_min[i],code:d.weather_code[i],pop:d.precipitation_probability_max?.[i],ms:Date.now()})).filter(Boolean);
  if(!rows.length)throw Error();
  rows.forEach(w=>forecasts[dates.indexOf(w.day)]=w);
  try{localStorage.setItem(cacheKey,JSON.stringify(forecasts.filter(f=>f.ms)))}catch{}
  const focusIdx=document.activeElement?.dataset?.day;
  showWeather();if(focusIdx!=null)$('#temps').children[focusIdx].focus({preventScroll:true});
  if(manual)toast('오사카 최신 예보를 불러왔습니다.');
 }catch{if(manual)toast('예보를 갱신하지 못해 마지막 확인 자료를 표시합니다.')}finally{button.disabled=false}
}
$('#wx-refresh').onclick=()=>updateWeather(true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('#wx-refresh').disabled)updateWeather()});

const rail='https://www.nankai.co.jp/kr_railway/access-timetable',park='https://nambaparks.com/facilities',city='https://nambacity.com/information',taka='https://www.takashimaya.co.jp/osaka/businesshours/',walk='https://walk.osaka-chikagai.jp/';
const venues={
 station:['난카이 난바역','南海なんば駅',rail,'간사이공항행 라피트 · 공항급행'],
 city:['난바 CITY','なんばCITY',city,'쇼핑 11:00–21:00 · 식당 11:00–22:00'],
 parks:['난바 파크스','なんばパークス',park,'쇼핑 11:00–21:00 · 식당 11:00–22:00'],
 walk:['난바 워크','なんばウォーク',walk,'쇼핑 10:00–21:00 · 식당 10:00–22:00'],
 taka:['다카시마야','高島屋 大阪店',taka,'일반 매장 10:00–20:00 · 7층 일부 19시까지'],
 hotel:['호텔 케이한 난바 그란데','ホテル京阪 なんば グランデ','https://www.hotelkeihan.co.jp/namba/access/','난카이 난바역 남쪽 개찰구에서 도보 약 6분'],
 dogu:['도구야스지','千日前道具屋筋商店街','https://www.doguyasuji.or.jp/ko/access/','그릇과 주방도구 · 매장별 영업시간 상이'],
 bridge:['에비스바시','戎橋 道頓堀','https://www.dotonbori.or.jp/','도톤보리강의 야경을 볼 수 있는 다리'],
 light:['난바 히카리타비','なんばパークス パークスガーデン','https://www.nankai.co.jp/news/261030.html','11.13–2.14 · 17:00–24:00','파크스 9층 별빛 광장과 8층 프로젝션을 보고 2층에서 18m 빛의 폭포를 올려다보세요. 일부 시설은 점등 시간이 달라요.'],
 mido:['미도스지 일루미네이션','難波西口交差点 御堂筋','https://hikari-kyoen.com/core/midosuji/','11.03–12.31 · 약 17:00–익일 01:00','난바니시구치 교차로에서 시작해 가로수 조명을 따라 신사이바시 방향으로 걸어보세요.'],
 hall:['오사카 빛의 르네상스','大阪市中央公会堂','https://hikari-kyoen.com/core/renaissance/','12.11–12.25 · 17:30–21:30','나카노시마 중앙공회당 동쪽 벽면에서 약 12분 간격으로 영상을 상영해요. 마지막 회차는 21시 20분 예정입니다.']
};
const mapLink=(k,dir=false)=>'https://www.google.com/maps/'+(dir?'dir/?api=1&destination=':'search/?api=1&query=')+encodeURIComponent(venues[k][1]+' 大阪');
const way=(k,txt='지도')=>link(mapLink(k),txt+' ↗','spot');
const stops={
 arrive:['도착 후','station','간사이공항에서 라피트나 공항급행을 타고 난바로 이동하세요. 짐을 맡긴 뒤 시작하면 편해요.'],
 city:['15:30','city','본관 B1층 오니츠카타이거·팬클을 보고 남관 B1층 몽벨과 2층 무인양품으로 이어가세요.'],
 meal:['18:30','city','남관 1층 후게쓰에서 오코노미야키로 마무리하세요. 뜨끈한 국물이 당기면 본관 1층 다지마야도 좋아요.'],
 garden:['17:00','light','파크스 9층 별빛 광장부터 8층의 빛과 영상, 2층에서 보는 빛의 폭포까지 무료로 즐기세요.'],
 dept:['10:00','taka','백화점이 먼저 열려요. 1층에서 시로와 데코르테를 둘러보고 손수건 코너에서 작은 선물을 골라보세요.'],
 lunch:['11:15','taka','8층 다이닝 메종에서 후쿠타로의 네기야키나 킷샨의 야키니쿠 중 골라보세요.'],
 rain:['14:00','walk','지하상가에서 간식과 선물을 고르세요. 식사가 늦어졌다면 1번가 유카리에서 오코노미야키를 맛보세요.'],
 gear:['11:00','parks','2층 빔즈와 꼼데가르송 PLAY부터 4층 알펜과 스노우피크까지 층별로 둘러보세요.'],
 stationery:['14:30','parks','5층 로프트와 나카가와 마사시치 상점에서 문구와 생활용품을 고르세요.'],
 dogu:['13:30','dogu','아케이드를 따라 걸으며 타코야키 팬, 작은 그릇과 젓가락을 구경해 보세요.'],
 street:['17:15','mido','난바니시구치 교차로에서 북쪽으로 짧게 걸어도 빛나는 가로수 길을 볼 수 있어요.'],
 canal:['18:00','bridge','다리 위에서 도톤보리강 양쪽의 간판과 물에 비친 네온을 한 장에 담아보세요.'],
 show:['18:00','hall','오사카 메트로 미도스지선으로 요도야바시역까지 이동하세요. 중앙공회당 동쪽에서 야간 상영을 볼 수 있어요.']
};
const courses=[
 ['난바 도착, 첫날은 빛의 산책',['arrive','city','garden','meal']],
 ['백화점에서 시작하는 난바 산책',['dept','lunch','dogu','street']],
 ['도구야스지에서 도톤보리까지',['gear','dogu','street','canal']],
 ['주말 쇼핑과 나카노시마 야경',['dept','lunch','stationery','show']],
 ['천천히 걷는 파크스와 난바 CITY',['gear','stationery','city','garden']],
 ['주방용품 거리와 빛의 폭포',['dept','dogu','city','garden']],
 ['난바 쇼핑과 미도스지 야경',['gear','stationery','street','canal']]
];
const indoor=[
 ['비 오는 날, 도착부터 저녁까지',['arrive','city','meal']],
 ['비를 피해 백화점과 지하상가로',['dept','lunch','rain']],
 ['파크스에서 보내는 오후',['gear','stationery','meal']],
 ['백화점 뷰티와 난바 CITY 쇼핑',['dept','lunch','city','meal']]
];
function renderTrip(i,wet){
 const inside=selectedMode==='inside'||(selectedMode==='auto'&&wet);
 const [name,keys]=inside?indoor[i===0?0:(i-1)%3+1]:courses[i];
 const rows=keys.map(k=>stops[k]);
 $('#diary').innerHTML=`<div class="route-cap"><b>12월 ${i+16}일 ${days[i]}요일</b><div role="group" aria-label="추천 코스 종류"><button data-mode="auto" aria-pressed="${selectedMode==='auto'}">날씨 맞춤</button><button data-mode="inside" aria-pressed="${selectedMode==='inside'}">실내</button><button data-mode="walk" aria-pressed="${selectedMode==='walk'}">산책</button></div></div>
 <h2>${name}</h2><p class="hint">${i===0?'12월 16일 출발 · 도착 시각에 따라 조정하세요.':'선택 코스 · 귀국일은 정해지지 않았어요.'} 시간은 현지 기준 예시입니다.</p>
 <ol class="stops">${rows.map(([t,k,line])=>`<li><time>${t}</time><div><strong>${venues[k][0]}</strong> ${way(k)}<p>${line}</p></div></li>`).join('')}</ol>
 <div class="day-bottom"><button data-tab="food"><svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3q-5 2-5 11h5"/></svg> 맛집 24곳</button><button data-tab="shopping"><svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 8h16l1 13H3zM8 10V6a4 4 0 1 1 8 0v4"/></svg> 쇼핑 262개 품목</button></div>`;
 const aliases={light:'parks',mido:'mido'};
 const highlight=rows.map(r=>aliases[r[1]]||r[1]);
 $('#day-map').innerHTML=`<div class="map-caption"><h3>난바 한눈에 보기</h3><span>위치 개략도 · 북쪽 ↑</span></div>
 <div class="atlas">
 <svg class="chart" aria-hidden="true" viewBox="0 0 500 340" preserveAspectRatio="none">
 <defs><pattern id="blocks" width="76" height="58" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)"><rect x="2" y="2" width="71" height="53" fill="#e7ecf6" rx="5"/><rect x="8" y="7" width="21" height="22" fill="#dfe5f2" rx="3"/></pattern></defs>
 <rect width="500" height="340" fill="url(#blocks)"/><path d="M-10 58 510 9" stroke="#aeddfb" stroke-width="20"/>
 <path d="M-10 125 520 88M144 359 114 102 122-10M425 354 385-10" fill="none" stroke="#fff" stroke-width="12"/>
 <path d="M-10 125 520 88M144 359 114 102 122-10M425 354 385-10" fill="none" stroke="#d3dded" stroke-width="1.4" stroke-dasharray="6 5"/>
 <path d="M216 340 207 203" stroke="#bdc9de" stroke-width="10"/><path d="M216 340 207 203" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/>
 <path d="M260 254l78-6 9 52-74 9Z" fill="#c2e9d0"/><path d="M180 142l85-9 10 94-87 7Z" fill="#d2dcf0"/>
 </svg>
 ${[['bridge',54,10],['walk',57,31],['mido',18,29],['dogu',82,54],['taka',42,46],['station',37,61],['city',60,67],['parks',54,82],['hotel',78,92]].map(([k,x,y])=>`<a class="dotplace ${highlight.includes(k)?'on':''}" style="left:${x}%;top:${y}%" target="_blank" rel="noopener" href="${mapLink(k)}">${({hotel:'케이한 호텔',mido:'미도스지',station:'난카이 난바',taka:'다카시마야'})[k]||venues[k][0]}</a>`).join('')}
 ${highlight.includes('hall')?'<a class="beyond" href="'+mapLink('hall')+'" target="_blank" rel="noopener">↑ 나카노시마</a>':''}
 </div><p class="hint">장소를 누르면 Google 지도가 열립니다. <b>●</b> 선택 코스</p>
 <div class="basecamp"><div><b>길찾기 기준점</b><small>숙소 미정 · 이전 호텔은 참고용입니다.</small></div>${way('station','난바역')}${way('hotel','호텔')}</div>`;
}
$('#diary').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;selectedMode=b.dataset.mode;selectDay(active,false);$('#diary [data-mode="'+selectedMode+'"]').focus({preventScroll:true})});
$('#go-plan').onclick=()=>{setTab('trip',false);$('#journey').scrollIntoView()};
$('#malls').innerHTML=['city','parks','taka','walk'].map((k,i)=>{
 const v=venues[k],id=k==='taka'?'takashimaya':k;
 const n=GROUPS.filter(g=>g.mall===id).length;
 return `<article><span>0${i+1}</span><h3>${v[0]}</h3><p>${v[3]}</p><b>${['몽벨 · 오니츠카 · 무인양품','빔즈 · PLAY · 로프트','시로 · 데코르테 · 시세이도','유카리 · 쇼쿠도엔'][i]}</b><div>${way(k)}${link(v[2],'공식 ↗')}<button ${n?'data-zone="'+id+'"':'data-walk-food'}>${n?'매장 '+n+'곳':'맛집 보기'} <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button></div></article>`;
}).join('')+'<small>일부 매장과 식당의 운영시간·주문 마감은 다릅니다. 출발 전에 공식 안내를 확인하세요.</small>';
$('#malls').onclick=e=>{const el=e.target.closest('button');if(!el)return;if(el.dataset.zone){resetFilters();state.mall=el.dataset.zone;syncFilterButtons();renderShopping();setTab('shopping')}else{$('#food-search').value='난바 워크';$('#food-type').value='all';$('#food-status').value='all';renderFoods();setTab('food')}};
$('#lights').innerHTML=['light','mido','hall'].map((k,i)=>{const v=venues[k];return `<article><header><svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M12 2q0 10 10 10-10 0-10 10 0-10-10-10Q12 12 12 2Z"/></svg> ${['NAMBA PARKS','MIDOSUJI','NAKANOSHIMA'][i]}</header><h3>${v[0]}</h3><b>${v[3]}</b><p>${v[4]}</p><div>${way(k,'행사 위치')}${link(v[2],'공식 일정 ↗')}</div></article>`}).join('');
showWeather();updateWeather();

// Draw only emitted light. The panorama stays still and the effects follow its coordinates.
const canvas=$('#night'), ctx=canvas.getContext('2d'), poster=$('.poster'), motion=$('#motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduced.matches, inView=true, last=0, elapsed=.48, raf=0;
const rnd=(i)=>Math.abs(Math.sin(411*i+124)*1e4)%1;
const sparks=Array.from({length:112},(_,i)=>[rnd(i)*1942,rnd(i+143)*800,rnd(i+355)]);
function shine(x,y,r,c,a){
 ctx.globalAlpha=Math.max(0,Math.min(a,1));ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function bloom(x,y,r,c,a){
 shine(x,y,r*5,c,.08*a);shine(x,y,r*2,c,.28*a);shine(x,y,r,c,a)
}
function fireworks(x,y,t,r,color){
 if(t<0||t>2.65)return;
 const grow=1-Math.exp(-2*t),alpha=Math.min(1,t*9,Math.max(0,1-t/2.6));
 for(let i=0;i<54;i++){
  const angle=i*2.39996, speed=r*(.4+.63*rnd(i)),vx=Math.cos(angle)*speed,vy=Math.sin(angle)*speed;
  ctx.strokeStyle=i%4===0?'#fffde5':color;ctx.globalAlpha=alpha*(.45+.55*rnd(i+7));ctx.lineWidth=i%3===0?2.25:1.75;
  ctx.beginPath();
  const tail=(1-Math.exp(-2*Math.max(0,t-.18)));
  ctx.moveTo(x+vx*tail,y+vy*tail+28*(t-.15)**2);
  ctx.lineTo(x+vx*grow,y+vy*grow+28*t*t);ctx.stroke();
  shine(x+vx*grow,y+vy*grow+28*t*t,2.4,'#fff3c9',alpha);
 }
}
function draw(t){
 ctx.clearRect(0,0,1942,809);ctx.globalCompositeOperation='lighter';
 sparks.forEach(([x,y,r],i)=>{
  const a=(.5+.5*Math.sin(4*r*t+i))**4;
  if(y<415&&x<1000){
    bloom(x,y,1.1+r*1.35,'#ffe8a6',a);
    if(i%4===0){
      ctx.globalAlpha=a;ctx.fillStyle='#fff4c0';ctx.fillRect(x-6*a,y,12*a,1.3);ctx.fillRect(x,y-7*a,1.3,14*a);
    }
  }
  if(y>400||i%2===0){
    const level=623+rnd(i+33)*181;
    if(!(x>1230&&x<1700&&level<705)){
      ctx.globalAlpha=.08+.56*a;ctx.fillStyle=['#ffc550','#ff4569','#7af3fa','#ffe29d'][i%4];
      ctx.fillRect(x+12*Math.sin(t*(r+1)+i),level+1.7*Math.sin(3*t+i),4+a*33,1+r*2)
    }
  }
 });
 for(let i=0;i<54;i++){
  const a=i*Math.PI/27, u=77*Math.cos(a), v=189*Math.sin(a);
  bloom(1134+u+.107*v,204+v,3.6,'#ffcd55',(.54+.46*Math.sin(a*4-2.8*t))**3);
 }
 for(const [x,y,r] of [[1168,369,10],[1536,370,7],[1691,390,9],[1402,124,10],[1696,240,10],[889,512,7],[1804,353,9],[982,485,6],[1298,456,7],[1558,309,9],[1625,248,11],[1355,304,8],[1447,438,7],[1050,421,8],[1826,449,10],[1507,656,6]]){
  bloom(x,y,r,'#ff6d32',.45+.4*Math.cos(t*2+x))
 }
 const cycle=t%8.2;
 fireworks(848,217,cycle,122,'#ffb344');fireworks(719,144,cycle-.66,75,'#ff82ba');
 fireworks(912,141,cycle-4.2,104,'#63dcff');fireworks(766,244,cycle-4.65,90,'#ffd074');
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function loop(now){
 if(now-last>=1000/26){elapsed+=Math.min((now-last)/1000,.062);last=now;draw(elapsed)}
 raf=requestAnimationFrame(loop);
}
function resume(){
 cancelAnimationFrame(raf);
 if(playing&&inView&&!document.hidden&&ctx){last=performance.now();raf=requestAnimationFrame(loop)}
 motion.setAttribute('aria-label',playing?'모션 일시정지':'모션 재생');motion.innerHTML=playing?'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M9 6v12m6-12v12"/></svg>':'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
}
function size(){
 if(!ctx)return;
 const scale=Math.min(1,poster.clientHeight*1.7/809);
 canvas.width=Math.round(1942*scale);canvas.height=Math.round(809*scale);
 ctx.setTransform(scale,0,0,scale,0,0);if(playing)draw(elapsed)
}
size();resume();window.addEventListener('resize',size);
motion.onclick=()=>{playing=!playing;resume()};
reduced.addEventListener?.('change',e=>{playing=!e.matches;size();resume()});
document.addEventListener('visibilitychange',resume);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;resume()}).observe(poster);


const observeScroll=()=>$('.backtop').classList.toggle('scrolled',window.scrollY>480);
observeScroll();window.addEventListener('scroll',observeScroll,{passive:true});
const time=$('#rail-time');
function calcTrain(){
 const out=$('#rail-calc');
 if(!time.value){out.textContent='열차 시각을 입력하면 짐을 찾으러 갈 시간을 알려 드립니다.';return}
 const [h,m]=time.value.split(':').map(Number);
 const before=n=>{let minutes=h*60+m-n;return (minutes<0?'전날 ':'')+new Date((minutes+1440)*60000).toISOString().slice(11,16)};
 out.textContent=before(45)+' 짐 수령 시작 → '+before(30)+' 숙소 출발 → '+time.value+' 열차 출발';
}
time.addEventListener('input',calcTrain);calcTrain();
let fxSeq=0;
const originFx=()=>state.fx===830.52?'12월 15일 15:30 기준가':'이 기기에 저장된 환율';
$('#fx-note').textContent=originFx();
function stopQuote(t){fxSeq++;$('#fx-note').textContent=t;$('#live-fx').disabled=false}
$('#fx').addEventListener('input',()=>stopQuote($('#fx').validity.valid&&$('#fx').value?'직접 입력한 환율':'100~3,000원 범위로 입력하세요. 이전 적용값을 유지합니다.'));
$('[data-fx-reset]').addEventListener('click',()=>stopQuote('12월 15일 15:30 기준가'));
$('#live-fx').onclick=async()=>{
 const seq=++fxSeq;
 $('#live-fx').disabled=true;
 $('#fx-note').textContent='최근 고시 환율을 확인 중입니다.';
 try{
  const result=await requestJson('https://api.frankfurter.dev/v2/rate/JPY/KRW');
  if(seq!==fxSeq)return;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(result.date)||result.date>today()||result.date<'2026-12-15'||result.base!=='JPY'||result.quote!=='KRW'||!(result.rate>=1&&result.rate<=30))throw Error();
  $('#fx').value=(result.rate*100).toFixed(2);updateCalculator();refreshComparisons();stopQuote('Frankfurter · '+result.date+' 기준');
 }catch{if(seq===fxSeq)stopQuote('환율 조회 실패 · 기존 환율을 유지합니다.')}
};
})();
