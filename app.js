(function init(){
 const $=id=>document.getElementById(id), desk=$("desktop"), dock=$("dock"), selected=new Set(document.body.dataset.localSearch==="true"?["searxng","wikipedia","github","crossref","dogpile"]:["wikipedia","github","crossref","dogpile"]), windows=new Map();let seq=0,z=1;
 const narrow=()=>window.matchMedia("(max-width:700px)").matches;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const button=(text,fn,aria)=>{const b=el("button","",text);b.type="button";if(aria)b.setAttribute("aria-label",aria);b.addEventListener("click",fn);return b;};
 const anchor=(label,url)=>{const a=el("a","",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
 const count=()=>{$("count").textContent=selected.size+" selected";$("window-count").textContent=windows.size+" window"+(windows.size===1?"":"s");$("empty").hidden=windows.size!==0;};
 const visible=()=>PROVIDERS.filter(p=>$("category").value==="All"||p.group===$("category").value);
 function renderProviders(){$("providers").replaceChildren();for(const p of visible()){const label=el("label"),box=el("input");box.type="checkbox";box.checked=selected.has(p.id);label.append(box,el("span","",p.name+(LIVE_IDS.includes(p.id)?" · live":"")));box.addEventListener("change",()=>{box.checked?selected.add(p.id):selected.delete(p.id);count();});$("providers").append(label);}count();}
 for(const group of new Set(PROVIDERS.map(p=>p.group))){const o=el("option","",group);o.value=group;$("category").append(o);}
 $("category").addEventListener("change",renderProviders);
 $("live-select").addEventListener("click",()=>{selected.clear();for(const id of LIVE_IDS)if(id!=="searxng"||searxBase($("endpoint").value))selected.add(id);renderProviders();});
 $("all-select").addEventListener("click",()=>{for(const p of visible())selected.add(p.id);renderProviders();});
 $("clear-select").addEventListener("click",()=>{selected.clear();renderProviders();});
 function focus(w){w.node.style.zIndex=String(++z);}
 function bounds(w){return {x:w.node.offsetLeft,y:w.node.offsetTop,width:w.node.offsetWidth,height:w.node.offsetHeight};}
 function place(w,x,y,width,height){if(narrow())return;const sizeW=Math.max(280,Math.min(width,desk.clientWidth)),sizeH=Math.max(210,Math.min(height,desk.clientHeight));const pos=clampPosition(x,y,sizeW,sizeH,desk.clientWidth,desk.clientHeight);Object.assign(w.node.style,{left:pos.x+"px",top:pos.y+"px",width:sizeW+"px",height:sizeH+"px"});}
 function restore(w){if(w.minimized){w.minimized=false;w.node.hidden=false;w.dockButton?.remove();w.dockButton=null;focus(w);}}
 function toggleMax(w){restore(w);if(w.maximized){w.maximized=false;w.node.classList.remove("maximized");if(w.saved)place(w,w.saved.x,w.saved.y,w.saved.width,w.saved.height);}else{w.saved=bounds(w);w.maximized=true;w.node.classList.add("maximized");place(w,0,0,desk.clientWidth,desk.clientHeight);}focus(w);}
 function close(w){w.abort?.abort();w.node.remove();w.dockButton?.remove();windows.delete(w.id);count();}
 function minimize(w){if(w.minimized)return;w.minimized=true;w.node.hidden=true;w.dockButton=button("↗ "+w.query,()=>restore(w),"Restore "+w.query);dock.append(w.dockButton);}
 function pointerMove(w,handle,resize){handle.addEventListener("pointerdown",e=>{if(narrow()||w.maximized||e.button!==0||e.target.closest("button"))return;e.preventDefault();focus(w);const b=bounds(w),sx=e.clientX,sy=e.clientY;handle.setPointerCapture(e.pointerId);const move=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(resize)place(w,b.x,b.y,Math.min(desk.clientWidth-b.x,b.width+dx),Math.min(desk.clientHeight-b.y,b.height+dy));else place(w,b.x+dx,b.y+dy,b.width,b.height);};const end=()=>{handle.removeEventListener("pointermove",move);handle.removeEventListener("pointerup",end);handle.removeEventListener("pointercancel",end);handle.removeEventListener("lostpointercapture",end);};handle.addEventListener("pointermove",move);handle.addEventListener("pointerup",end);handle.addEventListener("pointercancel",end);handle.addEventListener("lostpointercapture",end);});}
 function external(w,p,target){if(!target)return;if(p.id==="searxng"&&document.body.dataset.localSearch==="true"&&w.endpoint===window.location.origin){w.body.append(el("p","small","Live general web results appear directly in this window. Follow any result to visit its website."));return;}const actions=el("div","external-actions");actions.append(anchor(p.homeOnly?"Open provider homepage ↗":"Open full search ↗",target));if(!p.homeOnly&&!LIVE_IDS.includes(p.id)&&p.id!=="gmail"){actions.append(button("Try in this window",()=>{const frame=el("iframe","embedded");frame.title=p.name+" search";frame.referrerPolicy="no-referrer";frame.setAttribute("sandbox","allow-forms allow-scripts allow-same-origin allow-popups");frame.src=target;const hint=el("p","small","Embedding is optional and may be refused by the provider or browser. If blank or blocked, use Open full search.");w.body.append(hint,frame);actions.querySelector("button").disabled=true;}));}w.body.append(actions);}
 async function show(w,id){
  w.abort?.abort();w.abort=null;const generation=++w.generation;w.active=id;
  for(const b of w.tabs.children)b.setAttribute("aria-pressed",String(b.dataset.id===id));
  const p=w.providers.find(x=>x.id===id);w.body.replaceChildren(el("h3","",p.name+" · "+w.query));
  if(!LIVE_IDS.includes(id)){w.body.append(el("p","small",p.homeOnly?"Historical provider: current query endpoint could not be verified.":"This provider supplies a full search page, not a supported result API. Try embedding where permitted, or open the full search."));external(w,p,p.url);return;}
  const url=apiRequest(id,w.query,w.endpoint);
  if(!url){w.body.append(el("p","","Configure your SearXNG server in the search controls and start a new search."));return;}
  external(w,p,p.url);
  const status=el("p","small","Loading real results…");w.body.append(status);
  const controller=new AbortController();w.abort=controller;let timed=false;
  const timeout=setTimeout(()=>{timed=true;controller.abort();},12000);
  try{
   const response=await fetch(url,{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer"});
   if(!response.ok)throw Error("HTTP "+response.status);
   const data=await response.json(),results=normalizeResults(id,data);
   if(w.generation!==generation||!windows.has(w.id))return;
   status.textContent=results.length?results.length+" results · "+p.name:"No results returned by "+p.name+".";
   if(id==="searxng"&&Array.isArray(data.unresponsive_engines)&&data.unresponsive_engines.length)w.body.append(el("p","small","Some upstream engines did not respond."));
   for(const result of results){const r=el("article","result");r.append(anchor(result.title,result.url));r.append(el("div","source",result.url));if(result.detail)r.append(el("p","",result.detail));if(result.source)r.append(el("div","source",result.source));w.body.append(r);}
  }catch(error){if(w.generation!==generation||!windows.has(w.id))return;status.textContent=timed?"Search timed out.":controller.signal.aborted?"Search canceled.":"Unable to load results ("+String(error.message||"network/CORS error") +").";status.append(document.createTextNode(" Use the external search or retry."));w.body.append(button("Retry",()=>show(w,id)));}
  finally{clearTimeout(timeout);if(w.abort===controller)w.abort=null;}
 }
 function create(query,providers,endpoint){
  const id=++seq,node=el("section","window"),title=el("div","titlebar"),caption=el("div","titletext",query),tabs=el("div","sourcebar"),body=el("div","winbody"),handle=el("div","resize");
  const w={id,query,providers,endpoint,node,body,tabs,generation:0,minimized:false,maximized:false};windows.set(id,w);
  node.setAttribute("aria-label","Search window: "+query);caption.title=query;
  title.append(caption,button("–",()=>minimize(w),"Minimize "+query),button("□",()=>toggleMax(w),"Maximize or restore "+query),button("×",()=>close(w),"Close "+query));
  title.addEventListener("dblclick",e=>{if(!e.target.closest("button"))toggleMax(w);});
  for(const p of providers){const b=button(p.name,()=>show(w,p.id));b.dataset.id=p.id;tabs.append(b);}
  node.append(title,tabs,body,handle);desk.append(node);node.addEventListener("pointerdown",()=>focus(w));pointerMove(w,title,false);pointerMove(w,handle,true);focus(w);
  const offset=(windows.size-1)%7*28;place(w,12+offset,12+offset,Math.min(620,desk.clientWidth-24),470);
  count();show(w,providers.find(p=>LIVE_IDS.includes(p.id)&&(p.id!=="searxng"||endpoint))?.id||providers[0].id);
  if(narrow())node.scrollIntoView({block:"nearest",behavior:"smooth"});
 }
 $("search-form").addEventListener("submit",e=>{e.preventDefault();const q=queryText($("query").value),endpoint=searxBase($("endpoint").value),providers=buildSearchLinks(q,[...selected],endpoint);if(!providers.length){$("notice").textContent="Enter a search and select at least one provider.";return;}if(windows.size>=20){$("notice").textContent="Close a window before opening another (20 window limit).";return;}create(q,providers,endpoint);$("notice").textContent="Opened search #"+seq+". Existing searches remain open.";});
 function arrange(tile){const a=[...windows.values()].filter(w=>!w.minimized);if(!a.length)return;const cols=Math.max(1,Math.min(Math.floor(desk.clientWidth/280),Math.ceil(Math.sqrt(a.length)))),rows=Math.ceil(a.length/cols);a.forEach((w,i)=>{w.maximized=false;w.node.classList.remove("maximized");if(tile){const width=Math.floor(desk.clientWidth/cols),height=Math.max(210,Math.floor(desk.clientHeight/rows));place(w,(i%cols)*width,Math.floor(i/cols)*height,width,height);}else{const offset=i%7*28;place(w,12+offset,12+offset,Math.min(620,desk.clientWidth-24),470);}focus(w);});if(tile&&rows*210>desk.clientHeight&&!narrow())$("notice").textContent="Too many windows to tile without overlap; minimize or close some windows.";}
 $("tile").addEventListener("click",()=>arrange(true));$("cascade").addEventListener("click",()=>arrange(false));$("close-all").addEventListener("click",()=>{for(const w of [...windows.values()])close(w);});
 window.addEventListener("resize",()=>{if(!narrow())for(const w of windows.values())if(!w.minimized){const b=bounds(w);w.maximized?place(w,0,0,desk.clientWidth,desk.clientHeight):place(w,b.x,b.y,b.width,b.height);}});
 if(document.body.dataset.localSearch==="true")$("endpoint").value=window.location.origin;
 renderProviders();$("notice").textContent=document.body.dataset.localSearch==="true"?"Local web search mode. SearXNG must be running; use the source tabs for alternatives.":"Ready. Search results load in separate windows; select a source tab to switch providers.";
})();
