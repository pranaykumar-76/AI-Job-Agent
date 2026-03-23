(function(){
  const kw=['apply','application','resume','cover letter','first name','last name','submit application'];
  const body=document.body.innerText.toLowerCase();
  const hits=kw.filter(k=>body.includes(k)).length;
  if(hits>=2){
    chrome.storage.local.set({lastJobUrl:window.location.href,lastJobTitle:document.title,detectedAt:Date.now()});
  }
})();
