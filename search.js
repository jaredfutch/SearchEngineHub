/* SearchEngineHub: allowlisted provider registry and URL construction. */
const PROVIDERS = [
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
  }
];
function buildSearchLinks(query,ids){
 const q=String(query??"").trim();
 if(!q||q.length>500||!Array.isArray(ids))return [];
 return [...new Set(ids)].flatMap(id=>{
  const p=PROVIDERS.find(x=>x.id===id);
  if(!p)return [];
  let encoded;try{encoded=encodeURIComponent(p.prefix+q);}catch{return [];}
  return [{id:p.id,name:p.name,group:p.group,url:p.url+encoded}];
 });
}
if (typeof module !== 'undefined' && module.exports) module.exports = {PROVIDERS,buildSearchLinks};
