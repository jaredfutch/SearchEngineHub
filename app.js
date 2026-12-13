(function init(){
 const $=id=>document.getElementById(id), selected=new Set(['google','bing','duckduckgo']);let links=[];
 for(const group of new Set(PROVIDERS.map(p=>p.group))){const o=document.createElement('option');o.value=group;o.textContent=group;$('category').append(o);}
 const visible=()=>PROVIDERS.filter(p=>$('category').value==='All'||p.group===$('category').value);
 function invalidate(){links=[];$('links').replaceChildren();$('open-all').disabled=true;$('status').textContent='Build search links to use the current query and selection.';}
 function count(){$('count').textContent=selected.size+' selected';}
 function render(){$('providers').replaceChildren();for(const p of visible()){const label=document.createElement('label'),box=document.createElement('input'),copy=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('small');label.className='provider';box.type='checkbox';box.checked=selected.has(p.id);title.textContent=p.name;detail.textContent=p.group;copy.append(title,detail);label.append(box,copy);$('providers').append(label);box.addEventListener('change',()=>{box.checked?selected.add(p.id):selected.delete(p.id);count();invalidate();});}count();}
 $('category').addEventListener('change',render);
 $('select-visible').addEventListener('click',()=>{for(const p of visible())selected.add(p.id);render();invalidate();});
 $('clear').addEventListener('click',()=>{selected.clear();render();invalidate();});
 $('query').addEventListener('input',invalidate);
 $('search-form').addEventListener('submit',event=>{event.preventDefault();links=buildSearchLinks($('query').value,[...selected]);$('links').replaceChildren();$('open-all').disabled=!links.length;if(!links.length){$('status').textContent='Enter a nonblank query and choose at least one provider.';return;}for(const item of links){const a=document.createElement('a'),title=document.createElement('strong'),detail=document.createElement('small');a.className='link';a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';title.textContent=item.name+' ↗';detail.textContent=item.group+' · Open search';a.append(title,detail);$('links').append(a);}$('status').textContent=links.length+' destinations ready. Open individually or try opening all selected tabs.';});
 $('open-all').addEventListener('click',()=>{for(const item of links)window.open(item.url,'_blank','noopener,noreferrer');$('status').textContent='Requested '+links.length+' tabs. Your browser may block multiple pop-ups; individual links remain available.';});
 render();
 $('script-notice').hidden=true;
})();
