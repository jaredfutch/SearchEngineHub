'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// Local single-user bridge. Upstream is set only by the operator, never a request.
function createServer({upstream='http://127.0.0.1:8080', html, timeoutMs=10000}={}) {
  const base = new URL(upstream);
  if (!['http:','https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) throw Error('Invalid SEH_UPSTREAM');
  const searchURL = base.href.replace(/\/+$/, '') + '/search';
  const page = (html ?? fs.readFileSync(path.join(__dirname,'index.html'),'utf8')).replace('<body>', '<body data-local-search="true">');
  if (!page.includes('data-local-search="true"')) throw Error('Missing workspace body');
  let active=0;
  function send(res, status, data, type='application/json; charset=utf-8') {
    res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'});
    res.end(type.startsWith('application/json')?JSON.stringify(data):data);
  }
  return http.createServer({maxHeaderSize:8192,requestTimeout:15000}, async (req,res)=>{
    const authority=req.headers.host;
    const port=req.socket.localPort;
    if (!['127.0.0.1:'+port,'localhost:'+port].includes(authority) || (req.headers.origin && req.headers.origin!=='http://'+authority) || (req.headers['sec-fetch-site'] && !['same-origin','none'].includes(req.headers['sec-fetch-site']))) return send(res,403,{error:'Local access only'});
    if(req.method!=='GET')return send(res,405,{error:'GET only'});
    if(!req.url.startsWith('/')||req.url.startsWith('//')||req.url.length>4096)return send(res,400,{error:'Invalid request'});
    const url=new URL(req.url,'http://'+authority);
    if (url.pathname==='/' || url.pathname==='/index.html' || url.pathname==='/SearchEngine.html')return send(res,200,page,'text/html; charset=utf-8');
    if(url.pathname==='/health')return send(res,200,{status:'ok',scope:'local bridge only'});
    if(url.pathname!=='/search')return send(res,404,{error:'Not found'});
    const q=url.searchParams.get('q')?.trim();
    if(!q||q.length>500)return send(res,400,{error:'Query must contain 1-500 characters'});
    if(active>=4)return send(res,429,{error:'Too many active searches'});
    active++;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeoutMs);
    const cancel=()=>{if(!res.writableEnded)controller.abort();};
    res.on('close',cancel);
    try {
      const target=new URL(searchURL);
      target.searchParams.set('q',q);target.searchParams.set('format','json');target.searchParams.set('safesearch','1');
      const upstreamResponse=await fetch(target,{signal:controller.signal,redirect:'error',headers:{Accept:'application/json'}});
      if(!upstreamResponse.ok)throw Error('Upstream HTTP error');
      const reader=upstreamResponse.body.getReader();let total=0;const chunks=[];
      while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2000000){await reader.cancel();throw Error('Response too large');}chunks.push(Buffer.from(value));}
      const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if(!Array.isArray(data.results))throw Error('Invalid upstream response');
      const results=data.results.slice(0,30).map(item=>({title:item.title,url:item.url,content:item.content,engine:item.engine,engines:item.engines}));
      if(!res.destroyed)send(res,200,{results,unresponsive_engines:Array.isArray(data.unresponsive_engines)?data.unresponsive_engines:[]});
    }catch(error){if(!res.destroyed)send(res,controller.signal.aborted?504:502,{error:controller.signal.aborted?'Search timed out':'Search backend unavailable or invalid. Verify SearXNG and JSON format.'});}
    finally{clearTimeout(timer);res.off('close',cancel);active--;}
  });
}
if(require.main===module){const port=Number(process.env.SEH_PORT||8790);if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid SEH_PORT');const server=createServer({upstream:process.env.SEH_UPSTREAM||'http://127.0.0.1:8080'});server.listen(port,'127.0.0.1',()=>console.log('SearchEngineHub: http://127.0.0.1:'+port));}
module.exports={createServer};
