const $ = s => document.querySelector(s);
const search = $('input'), year = $('select'), list = $('#list');
const unique = a => [...new Set(a)];
const countries = rows => unique(rows.flatMap(t => t[3].map(p => p[1])));
const documented = rows => rows.filter(t=>!t[5]);
const confirmed = documented(trips);
const coords = p => p.slice(2);
const points = rows => rows.flatMap(t => t[3].map(coords));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
for(const y of unique(trips.map(t=>t[0]))) year.add(new Option(y || 'Undated',y));
$('#stats').innerHTML = [[confirmed.length,'Journeys'],[countries(confirmed).length,'Countries'],[unique(confirmed.flatMap(t=>t[3].map(p=>p[0]))).length,'Places']].map(([n,k])=>'<span><strong>'+n+'</strong>'+k+'</span>').join('');
const map = L.map('map',{zoomControl:false,zoomSnap:0.1,zoomDelta:1,minZoom:0,maxZoom:10,maxBounds:[[-85,-190],[85,190]],attributionControl:false}).setView([35,20],2);
L.control.zoom({position:'topright'}).addTo(map);
L.control.attribution({prefix:false}).addAttribution('<a href="https://www.naturalearthdata.com/">Natural Earth</a> · <a href="https://leafletjs.com/">Leaflet</a>').addTo(map);
const pins = L.layerGroup().addTo(map);
let land, selected, subset, reverse=false, visible=trips;
const style = f => ({color:'#889f8f',weight:.65,fillOpacity:1,fillColor:countries(documented(visible)).includes(f.properties.name)?'#e4b974':countries(visible).includes(f.properties.name)?'#c2cacc':'#f6f2e4'});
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
  if(rows.length) map.fitBounds(points(rows),{paddingTopLeft:[39,60],paddingBottomRight:[39,44],maxZoom:rows.length===1 && rows[0][3][0][0]===rows[0][3][0][1]?4:7,animate:false});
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
    const label=[...g.places].join(', ')+(rows.every(t=>t[5])?' (unconfirmed)':'');
    const icon=L.divIcon({className:'pin'+(rows.every(t=>t[5])?' pending':'')+(selected?' chosen':''),iconSize:[size,size],html:n>1?String(n):'•'});
    const marker=L.marker(g.loc,{icon,title:label,alt:label}).addTo(pins);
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
  visible=trips.filter(t=>(!$('#verified').checked||!t[5])&&(!subset||subset.has(t))&&(!year.value||String(t[0])===year.value)&&norm([t[2],...t[3].flatMap(p=>p.slice(0,2))].join(' ')).includes(q));
  if(reverse)visible.reverse().sort((a,b)=>Number(!a[0])-Number(!b[0]));
  land?.setStyle(style);
  list.replaceChildren();
  $('#status').textContent=visible.length?visible.length+(visible.length===1?' record · ':' records · ')+(visible.length-documented(visible).length)+' unconfirmed':'No journeys found';
  if(subset||q||year.value||selected||$('#verified').checked){
    const clear=document.createElement('button');clear.textContent='Clear all ×';clear.onclick=reset;$('#status').append(clear);
  }
  let prev;
  for(const t of visible){
    const [y,date,name,stops,note]=t;
    if(prev!==y){
      const h=document.createElement('h3');h.textContent=y||'Undated';list.append(h);prev=y;
    }
    const btn=document.createElement('button');
    btn.className='trip'+(selected===t?' active':'');
    btn.setAttribute('aria-expanded',selected===t);
    btn.innerHTML='<span class="title">'+name+'</span><span class="meta">'+date+' · '+countries([t]).join(' / ')+(t[5]?' · <em>Unconfirmed</em>':'')+'</span>';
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
function reset(){$('#verified').checked=false;search.value=year.value='';filter()}
search.oninput=year.onchange=$('#verified').onchange=filter;
$('#reset').onclick=reset;
$('#order').onclick=()=>{reverse=!reverse;$('#order').textContent=reverse?'Oldest first ↑':'Newest first ↓';render()};
new ResizeObserver(()=>{map.invalidateSize();frame(selected?[selected]:visible)}).observe($('#atlas'));
reset();
