/* Ghost-ad checker (Naukri Saaf page). Runs entirely in the browser and sends nothing anywhere. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)};
  var ta=$('#gh-text');if(!ta)return;
  var SAMPLES={
    ghost:"Urgently hiring!! Data Analyst, immediate joiner needed. Work from home, earn up to 60,000 per month. No experience needed, limited seats, walk-in interview this week.\n\nWe are a leading company building a talent pool for future opportunities at our client location. Dynamic, results-driven, self-starter, go-getter wanted. Send your CV and a registration fee of 500 to our HR on WhatsApp +91 98XXXXXX10 or recruiter.hr.jobs@gmail.com.",
    real:"Data Analyst, Pricing team (Bengaluru, hybrid)\n\nYou will own the weekly pricing dashboard in Power BI and write SQL against our PostgreSQL warehouse to explain why margins moved. Day to day: build and test queries, check data quality with Python (pandas), and present findings to the category managers every Thursday. You report to the Head of Pricing and work with two engineers on the data pipeline.\n\nYou should have 1 to 3 years of experience with SQL and a BI tool, and be comfortable with statistics such as confidence intervals. Salary range: 8 to 12 LPA. Interview process: a SQL exercise, a case discussion with the team, and a call with the Head of Pricing. We reply to every applicant within 10 days."
  };
  var BUZZ=['dynamic','ninja','self-starter','fast-paced','synergy','go-getter','results-driven','highly motivated','team player','hardworking','energetic','high-energy','guru'];
  var TOOLS=['sql','python','excel','power bi','powerbi','tableau','looker','pandas','numpy','postgres','mysql','snowflake','bigquery','spark','airflow','dbt','aws','azure','gcp','java','javascript','react','node','docker','kubernetes','git','scikit','tensorflow','pytorch','sas','dax','etl','api','django','flask','linux'];
  function words(t){return (t.trim().match(/\S+/g)||[]).length}
  function has(t,list){return list.filter(function(w){return t.indexOf(w)>-1})}
  function analyse(raw){
    var t=raw.toLowerCase(),n=words(raw),F=[],score=0;
    function bad(pts,title,why){F.push({bad:1,title:title,why:why});score+=pts}
    function good(pts,title,why){F.push({bad:0,title:title,why:why});score-=pts}
    if(/[a-z0-9._%+-]+@(gmail|yahoo|hotmail|outlook|rediffmail)\.[a-z]{2,}/.test(t)||/whatsapp|call\s*hr|contact\s*hr|(\+91[\s-]?|\b)[6-9]\d{9}\b/.test(t))
      bad(3,'Personal contact details','Asks you to reach a person on WhatsApp, a phone number or a free email, not a company channel.');
    if(/registration fee|security deposit|processing fee|pay (a )?fee|training fee|refundable deposit/.test(t))
      bad(3,'Asks you to pay','Real employers do not charge applicants. This is a strong scam signal.');
    var urg=has(t,['immediate joiner','immediate joining','urgently hiring','urgent requirement','walk-in','walk in','limited seats','fast hire','instant hire','spot offer','no interview']);
    if(urg.length)bad(2,'Pressure language','Phrases like "'+urg[0]+'" push you to act fast instead of describing the job.');
    var farm=has(t,['talent pool','future opportunities','building a pipeline','client location','unnamed client','confidential client']);
    if(farm.length)bad(2,'Collecting CVs','"'+farm[0]+'" suggests the ad is not for one open seat.');
    if(/earn up to|unlimited earning|no experience needed|no experience required|work from home.{0,30}earn/.test(t))
      bad(2,'Too-easy pay promise','Big pay, no experience, no details: a pattern seen in fake ads.');
    var bz=has(t,BUZZ);
    if(bz.length>=3)bad(2,'Buzzword pile-up',bz.length+' stock phrases ('+bz.slice(0,3).join(', ')+') with little said about the work.');
    if(n<60)bad(2,'Almost no description','Only '+n+' words. A real role usually says what you will do.');
    else if(n<110)bad(1,'Thin description',n+' words is short for a real role.');
    var tools=has(t,TOOLS);
    if(!tools.length)bad(1,'No tools or skills named','It never says which tools or skills the job needs.');
    if(/leading company|reputed (company|organi[sz]ation)|multinational company|top mnc/.test(t)&&n<200)bad(1,'Vague employer','Describes the company in generic terms instead of naming the team or product.');
    if(/(₹|rs\.?|inr)\s?\d|\d+\s?(lpa|lakh|per annum|ctc)|salary range/.test(t))good(1,'States pay','Gives a salary figure or range.');
    if(tools.length>=3)good(1,'Names specific tools','Mentions '+tools.slice(0,4).map(function(x){return x.trim()}).join(', ')+'.');
    if(/report(s)? to|interview (process|rounds?)|you will (own|build|write|work)|day to day|the team|reply to every/.test(t))good(1,'Describes the work or process','Says who you report to, what you will do or how hiring works.');
    return {score:score,flags:F,words:n};
  }
  var out=$('#gh-out'),scan=$('.gh-scan'),timer=0;
  function show(res){
    var s=res.score,zone=s<=0?0:(s<=3?1:2),x=Math.max(2,Math.min(96,((s+2)/9)*100));
    var title=['Looks specific','Mixed signals','Ghost-like signals'][zone];
    var why=['It names the work, the tools or the process, and has few warning signs.','Some warning signs, but also some real detail. Worth a closer look before you apply.','Several warning signs together. Be careful, and look for the same role on the company\'s own site.'][zone];
    out.innerHTML='<div class="gh-meter" aria-hidden="true"><i style="--x:0%"></i></div><div class="gh-zones" aria-hidden="true"><span>Looks specific</span><span>Mixed</span><span>Ghost-like</span></div><h3 class="gh-verdict"></h3><p class="gh-why"></p><ul class="gh-list"></ul><p class="gh-foot">A text-only check using the kind of rules behind Naukri Saaf. It cannot see how long an ad has been live or how often it was reposted, which are strong signals in the real project. It points at warning signs. It does not prove an ad is fake or real.</p>';
    $('.gh-verdict',out).textContent=title;$('.gh-why',out).textContent=why;
    var needle=$('.gh-meter i',out);requestAnimationFrame(function(){requestAnimationFrame(function(){needle.style.setProperty('--x',x+'%')})});
    var ul=$('.gh-list',out),items=res.flags.slice().sort(function(a,b){return b.bad-a.bad});
    if(!items.length)ul.innerHTML='<li class="in"><span class="k">&#10003;</span><div><b>No warning signs found</b><small>None of the rules fired on this text.</small></div></li>';
    items.forEach(function(f,i){var li=document.createElement('li');li.className=f.bad?'bad':'ok';li.innerHTML='<span class="k" aria-hidden="true">'+(f.bad?'!':'&#10003;')+'</span><div><b></b><small></small></div>';
      $('b',li).textContent=(f.bad?'Warning: ':'Good sign: ')+f.title;$('small',li).textContent=f.why;ul.appendChild(li);
      setTimeout(function(){li.classList.add('in')},reduce?0:300+i*140)});
  }
  function run(){
    var v=ta.value.trim();
    if(words(v)<5){out.innerHTML='<p class="gh-empty">Paste the text of a job ad first, or try one of the samples.</p>';ta.focus();return}
    clearTimeout(timer);
    if(!reduce){scan.classList.remove('go');void scan.offsetWidth;scan.classList.add('go');timer=setTimeout(function(){show(analyse(v))},650)}else show(analyse(v));
  }
  $('#gh-run').addEventListener('click',run);
  $('#gh-s1').addEventListener('click',function(){ta.value=SAMPLES.ghost;run()});
  $('#gh-s2').addEventListener('click',function(){ta.value=SAMPLES.real;run()});
  $('#gh-clear').addEventListener('click',function(){clearTimeout(timer);ta.value='';out.innerHTML='<p class="gh-empty">The result appears here.</p>';ta.focus()});
  ta.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key==='Enter')run()});
  window.__ghostAnalyse=analyse;
})();
