const $ = s => document.querySelector(s);
const search = $('input'), year = $('select'), list = $('#list');
const unique = a => [...new Set(a)];
const countries = rows => unique(rows.flatMap(t => t[3].map(p => p[1])));
const coords = p => p.slice(2);
const points = rows => rows.flatMap(t => t[3].map(coords));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const palette = {
  2026:'#c44122',2025:'#057e79',2024:'#7151c6',2023:'#cc8000',2022:'#126abc',
  2021:'#bd317d',2020:'#448328',2019:'#913a26',2018:'#029bb4',2017:'#aa4bc2',
  2016:'#0089a1',2015:'#ba9a08',2014:'#3244a6',2013:'#e45b89',2012:'#135e3c',2011:'#ea782e',2010:'#547981',2008:'#974c80',2004:'#9b5729',1997:'#3369a0'
};
const color = y => palette[y] || 'hsl('+((y*137)%360)+' 65% 42%)';
for(const y of unique(trips.map(t=>t[0]))){
  year.add(new Option(y,y));
  const chip=document.createElement('button');
  const count=trips.filter(t=>t[0]===y).length;
  chip.dataset.year=String(y);
  chip.innerHTML=y+' <span>'+count+'</span>';
  chip.setAttribute('aria-label',y+' · '+count+(count===1?' journey':' journeys'));
  chip.style.setProperty('--year',color(y));
  chip.onclick=()=>{year.value=year.value===String(y)?'':String(y);filter()};
  $('#years').append(chip);
}
function visitHistory(control,name,rows){
  const years=new Map();
  for(const [year] of rows) years.set(year,(years.get(year)||0)+1);
  const title=document.createElement('span');
  title.textContent=name+' ↗';
  const total=document.createElement('span');
  total.className='visit-count';
  total.textContent=rows.length+(rows.length===1?' visit':' visits');
  const dates=document.createElement('span');
  dates.className='visit-years';
  for(const [year,n] of [...years].sort((a,b)=>a[0]-b[0])){
    const yearLabel=document.createElement('span');
    yearLabel.textContent=(year||'Undated')+(n>1?' ×'+n:'');
    dates.append(yearLabel);
  }
  control.append(title,total,dates);
}
function setupDirectory(container){
  const toggle=document.getElementById('expand-places');
  const groups=[...container.querySelectorAll('details')];
  toggle.hidden=!groups.length;
  const sync=()=>toggle.textContent=groups.every(g=>g.open)?'Collapse all countries':'Expand all countries';
  for(const group of groups) group.ontoggle=sync;
  toggle.onclick=()=>{
    const expand=groups.some(g=>!g.open);
    for(const group of groups) group.open=expand;
    sync();
  };
  sync();
}
function destinationStats(rows){
  const result=new Map();
  for(const trip of rows){
    for(const [name,country] of trip[3]){
      const key=country+'|'+name;
      if(!result.has(key)) result.set(key,{name,country,trips:new Set()});
      result.get(key).trips.add(trip);
    }
  }
  return [...result.values()];
}
const dialog=$('#destinations');
function applyGroup(rows){
  dialog.close();
  subset=new Set(rows);
  selected=null;
  render();
  frame(visible);
}
function openDestinations(){
  const stats=destinationStats(visible);
  const once=stats.filter(d=>d.trips.size===1).length;
  $('#summary').textContent=stats.length+' unique destinations · '+once+' visited on one journey · '+(stats.length-once)+' on multiple journeys';
  const years=$('#annual'),directory=$('#directory');
  years.replaceChildren();
  directory.replaceChildren();
  const yearly=unique(visible.map(t=>t[0])).sort((a,b)=>b-a).map(y=>{
    const rows=visible.filter(t=>t[0]===y);
    return {y,rows,count:destinationStats(rows).length};
  });
  const peak=Math.max(1,...yearly.map(item=>item.count));
  for(const {y,rows,count} of yearly){
    const button=document.createElement('button');
    button.style.setProperty('--year',color(y));
    button.innerHTML=y+'<span><em style="width:'+100*count/peak+'%"></em></span>'+count;
    button.setAttribute('aria-label',y+' · '+count+' unique destinations');
    button.onclick=()=>applyGroup(rows);
    years.append(button);
  }
  const groups=countries(visible).map(country=>({
    country,items:stats.filter(d=>d.country===country).sort((a,b)=>a.name.localeCompare(b.name))
  })).sort((a,b)=>b.items.length-a.items.length||a.country.localeCompare(b.country));
  for(const {country,items} of groups){
    const group=document.createElement('details');
    const heading=document.createElement('summary');
    heading.textContent=country+' · '+items.length;
    group.append(heading);
    for(const item of items){
      const button=document.createElement('button');
      visitHistory(button,item.name,[...item.trips]);
      button.onclick=()=>applyGroup(item.trips);
      group.append(button);
    }
    directory.append(group);
  }
  setupDirectory(directory);
  dialog.showModal();
  dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
function updateStats(rows){
  const n=destinationStats(rows).length;
  const stats=[[rows.length,'Journey','Journeys'],[countries(rows).length,'Country','Countries']];
  $('#stats').innerHTML=stats.map(([value,one,many])=>'<span><strong>'+value+'</strong>'+(value===1?one:many)+'</span>').join('')+
    '<button aria-haspopup="dialog"><strong>'+n+'</strong><span>Unique '+(n===1?'destination':'destinations')+' ↗</span></button>';
  $('#stats button').onclick=openDestinations;
}
const map = L.map('map',{zoomControl:false,zoomSnap:0.1,zoomDelta:1,minZoom:0,maxZoom:10,maxBounds:[[-85,-190],[85,190]],attributionControl:false}).setView([35,20],2);
L.control.zoom({position:'topright'}).addTo(map);
L.control.attribution({prefix:false}).addAttribution('<a href="https://www.naturalearthdata.com/">Natural Earth</a> · <a href="https://leafletjs.com/">Leaflet</a>').addTo(map);
const pins = L.layerGroup().addTo(map);
let land, selected, subset, reverse=false, visible=trips;
const style = f => ({color:'#889f8f',weight:.65,fillOpacity:1,fillColor:countries(visible).includes(f.properties.name)?'#e4b974':'#f6f2e4'});
fetch('vendor/world.json').then(r=>r.json()).then(data=>{
  const world=topojson.feature(data,data.objects.countries);
  // Keep date-line vertices on the same side as the rest of each polygon.
  for(const {geometry:g,properties} of world.features){
    if(properties.name==='Antarctica') continue;
    for(const poly of g.type==='Polygon'?[g.coordinates]:g.coordinates){
      for(const ring of poly){
        for(let i=1;i<ring.length;i++){
          const jump=ring[i][0]-ring[i-1][0];
          if(Math.abs(jump)>180) ring[i][0]-=360*Math.sign(jump);
        }
        const mid=ring.reduce((sum,p)=>sum+p[0],0)/ring.length;
        if(Math.abs(mid)>180) for(const p of ring) p[0]-=360*Math.sign(mid);
      }
    }
  }
  land=L.geoJSON(world,{style,interactive:false,renderer:L.canvas()}).addTo(map);
}).catch(()=>$('#key').textContent='Base map unavailable. Reload to retry.');
function frame(rows){
  if(rows.length) map.fitBounds(points(rows),{paddingTopLeft:[39,60],paddingBottomRight:[39,44],maxZoom:rows.length===1 && rows[0][3][0][0]===rows[0][3][0][1]?4:rows.length===1 && rows[0][3].length>1?9:7,animate:false});
  draw();
}
function draw(){
  pins.clearLayers();
  const groups=[];
  for(const t of selected?[selected]:visible){
    for(const p of t[3]){
      const xy=map.latLngToLayerPoint(coords(p));
      let g=groups.find(a=>xy.distanceTo(a.xy)<35);
      if(!g){g={xy,loc:coords(p),rows:new Set(),places:new Set()};groups.push(g)}
      g.rows.add(t);g.places.add(p[0]);
    }
  }
  for(const g of groups){
    const rows=[...g.rows], n=rows.length, size=n>1?34:22;
    const years=unique(rows.map(t=>t[0])).sort((a,b)=>b-a);
    const label=[...g.places].join(', ')+' · '+years.join(', ');
    const paint=years.length===1?color(years[0]):'conic-gradient('+years.map((y,i)=>color(y)+' '+100*i/years.length+'% '+100*(i+1)/years.length+'%').join(',')+')';
    const icon=L.divIcon({className:'pin'+(selected?' chosen':''),iconSize:[size,size],html:n>1?'<span>'+n+'</span>':''});
    const marker=L.marker(g.loc,{icon,title:label,alt:label}).addTo(pins);
    marker.getElement().style.background=paint;
    marker.getElement().setAttribute('aria-label',label);
    marker.bindTooltip(label,{permanent:!!selected && groups.length<=3,direction:'top',offset:[0,-10]});
    marker.on('click',()=>{
      if(selected) return;
      subset=new Set(rows);
      selected=n===1?rows[0]:null;
      render();frame(rows);
    });
  }
}
map.on('zoomend',draw);
function render(){
  const q=norm(search.value);
  visible=trips.filter(t=>(!subset||subset.has(t))&&(!year.value||String(t[0])===year.value)&&norm([t[2],...t[3].flatMap(p=>p.slice(0,2))].join(' ')).includes(q));
  if(reverse)visible.reverse().sort((a,b)=>Number(!a[0])-Number(!b[0]));
  updateStats(visible);
  land?.setStyle(style);
  list.replaceChildren();
  for(const chip of $('#years').children) chip.setAttribute('aria-pressed',String(year.value===chip.dataset.year));
  $('#status').textContent=visible.length?visible.length+(visible.length===1?' journey':' journeys'):'No journeys found';
  if(!subset&&!q&&!year.value&&!selected) $('#status').insertAdjacentHTML('beforeend','<span>≈ approximate date</span>');
  if(subset||q||year.value||selected){
    const clear=document.createElement('button');clear.textContent='Clear all ×';clear.onclick=reset;$('#status').append(clear);
  }
  let prev;
  for(const t of visible){
    const [y,date,name,stops,note]=t;
    if(prev!==y){
      const h=document.createElement('h3');h.style.setProperty('--year',color(y));h.textContent=y;list.append(h);prev=y;
    }
    const btn=document.createElement('button');
    btn.style.setProperty('--year',color(y));
    btn.className='trip'+(selected===t?' active':'');
    btn.setAttribute('aria-expanded',selected===t);
    btn.innerHTML='<span class="title">'+name+'</span><span class="meta">'+date+' · '+countries([t]).join(' / ')+'</span>';
    if(selected===t){
      const desc=[stops.length>1?stops.map(p=>p[0]).join(' · '):'',note].filter(Boolean).join('<br>');
      btn.innerHTML+='<span class="detail">'+(desc||'Shown on the map')+'</span>';
    }
    btn.onclick=()=>{
      const top=list.scrollTop;
      selected=selected===t?null:t;
      render();list.scrollTop=top;
      const current=list.querySelectorAll('button')[visible.indexOf(t)];
      current.focus({preventScroll:true});current.scrollIntoView({block:'nearest'});
      frame(selected?[selected]:visible);
    };
    list.append(btn);
  }
  list.scrollTop=0;draw();
}
function filter(){selected=subset=null;render();frame(visible)}
function reset(){search.value=year.value='';filter()}
search.oninput=year.onchange=filter;
$('#reset').onclick=reset;
$('#order').onclick=()=>{reverse=!reverse;$('#order').textContent=reverse?'Oldest first ↑':'Newest first ↓';render()};
new ResizeObserver(()=>{map.invalidateSize();frame(selected?[selected]:visible)}).observe($('#atlas'));
reset();
