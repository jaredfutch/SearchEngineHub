const PROVIDERS = [
  {
    "id": "dogpile",
    "name": "Dogpile",
    "group": "Web",
    "url": "https://www.dogpile.com/serp?q=",
    "prefix": ""
  },
  {
    "id": "google",
    "name": "Google",
    "group": "Web",
    "url": "https://www.google.com/search?q=",
    "prefix": ""
  },
  {
    "id": "bing",
    "name": "Bing",
    "group": "Web",
    "url": "https://www.bing.com/search?q=",
    "prefix": ""
  },
  {
    "id": "duckduckgo",
    "name": "DuckDuckGo",
    "group": "Web",
    "url": "https://duckduckgo.com/?q=",
    "prefix": ""
  },
  {
    "id": "brave",
    "name": "Brave Search",
    "group": "Web",
    "url": "https://search.brave.com/search?q=",
    "prefix": ""
  },
  {
    "id": "scholar",
    "name": "Google Scholar",
    "group": "Research",
    "url": "https://scholar.google.com/scholar?q=",
    "prefix": ""
  },
  {
    "id": "pubmed",
    "name": "PubMed",
    "group": "Research",
    "url": "https://pubmed.ncbi.nlm.nih.gov/?term=",
    "prefix": ""
  },
  {
    "id": "arxiv",
    "name": "arXiv",
    "group": "Research",
    "url": "https://arxiv.org/search/?searchtype=all&query=",
    "prefix": ""
  },
  {
    "id": "wikipedia",
    "name": "Wikipedia",
    "group": "Research",
    "url": "https://en.wikipedia.org/w/index.php?search=",
    "prefix": ""
  },
  {
    "id": "github",
    "name": "GitHub",
    "group": "Development",
    "url": "https://github.com/search?q=",
    "prefix": ""
  },
  {
    "id": "stackoverflow",
    "name": "Stack Overflow",
    "group": "Development",
    "url": "https://stackoverflow.com/search?q=",
    "prefix": ""
  },
  {
    "id": "mdn",
    "name": "MDN Web Docs",
    "group": "Development",
    "url": "https://developer.mozilla.org/en-US/search?q=",
    "prefix": ""
  },
  {
    "id": "amazon",
    "name": "Amazon",
    "group": "Shopping",
    "url": "https://www.amazon.com/s?k=",
    "prefix": ""
  },
  {
    "id": "ebay",
    "name": "eBay",
    "group": "Shopping",
    "url": "https://www.ebay.com/sch/i.html?_nkw=",
    "prefix": ""
  },
  {
    "id": "youtube",
    "name": "YouTube",
    "group": "Media",
    "url": "https://www.youtube.com/results?search_query=",
    "prefix": ""
  },
  {
    "id": "imdb",
    "name": "IMDb",
    "group": "Media",
    "url": "https://www.imdb.com/find/?q=",
    "prefix": ""
  },
  {
    "id": "gmail",
    "name": "Gmail",
    "group": "Utilities",
    "url": "https://mail.google.com/mail/u/0/#search/",
    "prefix": ""
  },
  {
    "id": "weather",
    "name": "Weather via Google",
    "group": "Utilities",
    "url": "https://www.google.com/search?q=",
    "prefix": "weather "
  },
  {
    "id": "metacrawler",
    "name": "MetaCrawler (legacy)",
    "group": "Web",
    "url": "https://www.metacrawler.com/",
    "prefix": "",
    "homeOnly": true
  },
  {
    "id": "crossref",
    "name": "Crossref",
    "group": "Research",
    "url": "https://search.crossref.org/?q=",
    "prefix": ""
  },
  {
    "id": "searxng",
    "name": "SearXNG (your server)",
    "group": "Web",
    "url": "",
    "prefix": ""
  }
];
const LIVE_IDS = ["wikipedia","github","crossref","searxng"];
function queryText(value){const q=String(value??"").trim();if(!q||q.length>500)return "";try{encodeURIComponent(q);}catch{return "";}return q;}
function safeWebUrl(value){const s=String(value??"").trim();return /^https?:\/\/[^\s/]+(?:[/?#]|$)/i.test(s)&&!/[\\\x00-\x20]/.test(s)&&!/^https?:\/\/[^/?#]*@/i.test(s)?s:"";}
function searxBase(value){const s=String(value??"").trim().replace(/\/+$/,"");return safeWebUrl(s)&&(/^https:\/\//i.test(s)||/^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/i.test(s))&&!/[?#]/.test(s)?s:"";}
function buildSearchLinks(query,ids,endpoint=""){
 const q=queryText(query);if(!q||!Array.isArray(ids))return [];
 return [...new Set(ids)].flatMap(id=>{
 const p=PROVIDERS.find(x=>x.id===id);if(!p)return [];
 const s=id==="searxng"?searxBase(endpoint):"";
 const url=id==="searxng"?(s?s+"/search?q="+encodeURIComponent(q):""):p.homeOnly?p.url:p.url+encodeURIComponent(p.prefix+q);
 return [{id:p.id,name:p.name,group:p.group,url,homeOnly:!!p.homeOnly}];
 });
}
function apiRequest(id,q,endpoint=""){
 const v=queryText(q);if(!v)return "";const e=encodeURIComponent(v);
 if(id==="wikipedia")return "https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srprop=&srlimit=12&srsearch="+e;
 if(id==="github")return "https://api.github.com/search/repositories?per_page=12&q="+e;
 if(id==="crossref")return "https://api.crossref.org/works?rows=12&query.bibliographic="+e;
 if(id==="searxng"){const b=searxBase(endpoint);return b?b+"/search?format=json&q="+e:"";}
 return "";
}
function normalizeResults(id,data){
 let a;
 if(id==="wikipedia"){if(!Array.isArray(data?.query?.search))throw Error("Unexpected Wikipedia response");a=data.query.search.map(x=>({title:x.title,url:"https://en.wikipedia.org/?curid="+encodeURIComponent(x.pageid),detail:"Wikipedia article"}));}
 else if(id==="github"){if(!Array.isArray(data?.items))throw Error("Unexpected GitHub response");a=data.items.map(x=>({title:x.full_name,url:x.html_url,detail:(x.description||"")+" · "+(x.stargazers_count??0)+" stars"}));}
 else if(id==="crossref"){if(!Array.isArray(data?.message?.items))throw Error("Unexpected Crossref response");a=data.message.items.map(x=>({title:x.title?.[0]||x.DOI,url:x.DOI?"https://doi.org/"+encodeURI(x.DOI):x.URL,detail:[x["container-title"]?.[0],x.published?.["date-parts"]?.[0]?.[0],x.type].filter(Boolean).join(" · ")}));}
 else if(id==="searxng"){if(!Array.isArray(data?.results))throw Error("Unexpected SearXNG response");a=data.results.map(x=>({title:x.title,url:x.url,detail:x.content,source:Array.isArray(x.engines)?x.engines.join(", "):x.engine}));}
 else return [];
 return a.map(x=>({title:String(x.title||"Untitled").slice(0,300),url:safeWebUrl(x.url),detail:String(x.detail||"").slice(0,600),source:String(x.source||"").slice(0,150)})).filter(x=>x.url).slice(0,12);
}
function clampPosition(x,y,w,h,maxW,maxH){return {x:Math.max(0,Math.min(x,Math.max(0,maxW-w))),y:Math.max(0,Math.min(y,Math.max(0,maxH-42)))};}
if(typeof module !== 'undefined'&&module.exports)module.exports={PROVIDERS,LIVE_IDS,queryText,safeWebUrl,searxBase,buildSearchLinks,apiRequest,normalizeResults,clampPosition};
