// The SQL lab. Sample queries show their saved result at once; the real engine (DuckDB, in the browser)
// downloads only when someone presses Run, so every other visitor pays nothing.
(function(){
  const root=document.getElementById('lab'); if(!root)return;
  const $=s=>root.querySelector(s);
  const ENGINE='https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.29.0/+esm';
  const MAX_ROWS=500, LIMIT_MS=20000;
  const ed=$('#lab-sql'), hl=$('#lab-hl'), out=$('#lab-out'), state=$('#lab-state'), note=$('.lab-note'),
        run=$('#lab-run'), reset=$('#lab-reset'), copy=$('#lab-copy');
  let lab=null, current=null, engine=null, running=false;

  const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const KW=/\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|PARTITION BY|OVER|WITH|AS|ON|JOIN|LEFT|RIGHT|INNER|OUTER|CROSS|AND|OR|NOT|IN|IS|NULL|LIKE|BETWEEN|CASE|WHEN|THEN|ELSE|END|LIMIT|DESC|ASC|HAVING|DISTINCT|UNION|ALL|DESCRIBE|SHOW|EXPLAIN|SUMMARIZE|CAST|COUNT|SUM|AVG|MIN|MAX|ROUND|RANK|NTILE|LAG|LEAD|ROW_NUMBER|STRFTIME|VARCHAR|DATE|INTEGER|DOUBLE)\b/gi;
  function paint(){
    const t=ed.value, parts=[], re=/(--[^\n]*)|('[^']*'?)|(\b\d+(?:\.\d+)?\b)/g; let last=0, m;
    const word=s=>esc(s).replace(KW,'<span class="k">$&</span>');
    while((m=re.exec(t))){
      parts.push(word(t.slice(last,m.index)));
      parts.push(`<span class="${m[1]?'c':m[2]?'s':'n'}">${esc(m[0])}</span>`);
      last=re.lastIndex;
    }
    parts.push(word(t.slice(last)));
    hl.innerHTML=parts.join('')+'\n';
    hl.scrollTop=ed.scrollTop;hl.scrollLeft=ed.scrollLeft;
  }
  ed.addEventListener('input',paint);
  ed.addEventListener('scroll',()=>{hl.scrollTop=ed.scrollTop;hl.scrollLeft=ed.scrollLeft});

  // ---- results ---------------------------------------------------------------------------------------
  const fmt=v=>v===null||v===undefined?null:typeof v==='number'?(Number.isInteger(v)?v.toLocaleString('en-IN'):String(+v.toFixed(4))):String(v);
  function table(cols,rows,total){
    const box=document.createElement('div');box.className='lab-out';
    if(!cols.length){out.replaceChildren();return}
    const t=document.createElement('table'), head=t.createTHead().insertRow();
    const numeric=cols.map((_,i)=>rows.length&&rows.every(r=>r[i]===null||typeof r[i]==='number'));
    cols.forEach((c,i)=>{const th=document.createElement('th');th.textContent=c;if(numeric[i])th.className='num';head.append(th)});
    const body=t.createTBody();
    rows.forEach(r=>{const tr=body.insertRow();r.forEach((v,i)=>{const td=tr.insertCell(),s=fmt(v);
      if(s===null){td.textContent='NULL';td.className='nil'}else{td.textContent=s;if(numeric[i])td.className='num'}})});
    if(!rows.length){const tr=body.insertRow(),td=tr.insertCell();td.colSpan=cols.length;td.textContent='No rows.';td.className='nil'}
    box.append(t);
    const more=total>rows.length?Object.assign(document.createElement('p'),{className:'lab-more',textContent:`Showing the first ${rows.length.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} rows.`}):null;
    out.replaceChildren(box,...(more?[more]:[]));
  }
  const say=(html)=>{state.innerHTML=html};
  function fail(msg){const d=document.createElement('div');d.className='lab-err';d.setAttribute('role','alert');d.textContent=msg;out.replaceChildren(d)}

  // ---- sample queries and tables ------------------------------------------------------------------------
  const norm=s=>s.replace(/\s+/g,' ').trim();
  function choose(q){
    current=q;ed.value=q.sql;paint();note.textContent=q.note;
    root.querySelectorAll('.lab-picks button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===q.id));
    table(q.result.columns,q.result.rows,q.result.rows.length);
    say(`Saved result <b>·</b> ${q.result.rows.length} row${q.result.rows.length===1?'':'s'} <b>·</b> press Run to run it live`);
  }
  function build(){
    const picks=$('.lab-picks');let g='';
    lab.queries.forEach(q=>{
      if(q.group!==g){g=q.group;const h=document.createElement('p');h.className='grp';h.textContent=g==='Profitara'?'Profitara: retail analytics':'Naukri Saaf: ghost job ads';picks.append(h)}
      const b=document.createElement('button');b.type='button';b.dataset.id=q.id;b.textContent=q.title;b.setAttribute('aria-pressed','false');
      b.onclick=()=>choose(q);picks.append(b);
    });
    const side=$('.lab-tables');let p='';
    lab.tables.forEach(t=>{
      if(t.project!==p){p=t.project;const h=document.createElement('p');h.className='proj';h.textContent=p;side.append(h)}
      const d=document.createElement('details'), s=document.createElement('summary');
      s.innerHTML=`<span>${t.name}</span><small>${t.rows.toLocaleString('en-US')} rows</small>`;
      const about=Object.assign(document.createElement('p'),{className:'about',textContent:t.about});
      const ul=document.createElement('ul');t.columns.forEach(c=>{const li=document.createElement('li');li.innerHTML=`${c.name}<span>${c.type.toLowerCase()}</span>`;ul.append(li)});
      const peek=Object.assign(document.createElement('button'),{type:'button',className:'peek',textContent:'Peek at 10 rows'});
      peek.onclick=()=>{ed.value=`SELECT *\nFROM ${t.name}\nLIMIT 10;`;paint();current=null;note.textContent=t.about;root.querySelectorAll('.lab-picks button').forEach(b=>b.setAttribute('aria-pressed','false'));runQuery()};
      d.append(s,about,ul,peek);side.append(d);
    });
  }

  // ---- the engine --------------------------------------------------------------------------------------
  async function start(){
    const t0=Date.now(), tick=setInterval(()=>say(`Downloading the SQL engine, about 6 MB, once <b>·</b> ${Math.round((Date.now()-t0)/1000)} s`),1000);
    say('Downloading the SQL engine, about 6 MB, once<b>…</b>');
    try{return await Promise.race([load(),new Promise((_,no)=>setTimeout(()=>no(new Error('SLOW')),120000))])}finally{clearInterval(tick)}
  }
  async function load(){
    const duck=await import(ENGINE);
    const bundle=await duck.selectBundle(duck.getJsDelivrBundles());
    const url=URL.createObjectURL(new Blob([`importScripts("${bundle.mainWorker}");`],{type:'text/javascript'}));
    const worker=new Worker(url), db=new duck.AsyncDuckDB(new duck.ConsoleLogger(duck.LogLevel.ERROR),worker);
    await db.instantiate(bundle.mainModule,bundle.pthreadWorker);URL.revokeObjectURL(url);
    const conn=await db.connect();
    say('Loading the tables<b>…</b>');
    for(const t of lab.tables){
      const text=await csv(t.name);
      await db.registerFileText(t.name+'.csv',text);
      await conn.query(`CREATE TABLE ${t.name} AS SELECT * FROM read_csv_auto('${t.name}.csv')`);
    }
    return {db,conn,worker};
  }
  // read-only: one SELECT-style statement, no file or network functions
  function check(sql){
    const bare=sql.replace(/--[^\n]*/g,' ').replace(/'[^']*'/g,"''").trim().replace(/;+\s*$/,'');
    if(!bare)return 'Type a query first.';
    if(bare.includes(';'))return 'Run one query at a time: remove the extra semicolon.';
    if(!/^(select|with|from|describe|show|explain|summarize)\b/i.test(bare))return 'A query here starts with SELECT, WITH, DESCRIBE or SHOW (the lab is read-only). Check the first word for a typo.';
    if(/\b(insert|update|delete|drop|alter|create|copy|attach|detach|install|load|export|import|pragma|call|set|read_\w+|glob|replace)\b/i.test(bare.replace(/\breplace\s*\(/gi,'('))||/https?:/i.test(bare))return 'Only reading from the lab tables is allowed here.';
    return '';
  }
  const val=(v,f)=>{
    if(v===null||v===undefined)return null;
    if(typeof v==='bigint')return Number(v);
    const type=String(f.type);
    if(/^(Date|Timestamp)/.test(type)){const d=new Date(typeof v==='number'?v:Number(v));return type.startsWith('Date')?d.toISOString().slice(0,10):d.toISOString().replace('T',' ').slice(0,19)}
    if(ArrayBuffer.isView(v)&&v.length){let n=0n;for(let i=v.length-1;i>=0;i--)n=(n<<32n)|BigInt(v[i]);const sc=f.type.scale||0;return Number(n)/Math.pow(10,sc)}
    return v;
  };
  async function runQuery(){
    if(running)return;
    const sql=ed.value, bad=check(sql);
    if(bad){fail(bad);say('Not run');return}
    running=true;run.disabled=true;run.textContent='Running…';
    try{
      if(!engine){
        engine=start();
        engine.catch(()=>{engine=null});
      }
      const {conn,worker}=await engine;
      say('Running<b>…</b>');
      const t0=performance.now(); let stop,stop2;
      // a runaway query cannot be interrupted for certain, so after 20 s the engine is shut down and restarts on the next Run
      const limit=new Promise((_,no)=>{stop=setTimeout(()=>{conn.cancelSent().catch(()=>{});stop2=setTimeout(()=>{worker.terminate();engine=null;no(new Error('TOOLONG'))},2500)},LIMIT_MS)});
      let res;try{res=await Promise.race([conn.query(sql),limit])}finally{clearTimeout(stop);clearTimeout(stop2)}
      const fields=res.schema.fields, cols=fields.map(f=>f.name), all=res.toArray();
      const rows=all.slice(0,MAX_ROWS).map(r=>fields.map(f=>val(r[f.name],f)));
      table(cols,rows,all.length);
      const ms=Math.max(1,Math.round(performance.now()-t0));
      say(`Live result <b>·</b> ${all.length.toLocaleString('en-US')} row${all.length===1?'':'s'} <b>·</b> ${ms} ms`);
    }catch(e){
      const m=String(e&&e.message||e);
      if(/SLOW/.test(m)){fail('The engine is taking too long to download. Check your connection and press Run to try again. The saved results above still work.');say('Engine download timed out')}
      else if(/importScripts|Failed to fetch|NetworkError|dynamically imported|\.csv|\.js|Worker/i.test(m)&&!engine){fail('The live engine could not load. You may be offline, or the network is blocking the download. The saved results above still work.');say('Engine unavailable')}
      else if(/TOOLONG|interrupt|cancel/i.test(m)){fail('Stopped after 20 seconds: that query was too heavy for the browser. Try a smaller one. The engine restarts on the next Run.');say('Stopped')}
      else{fail(m.replace(/^[A-Za-z ]*Error:\s*/,'').split('\n').slice(0,6).join('\n'));say('Query error')}
    }finally{running=false;run.disabled=false;run.textContent='Run'}
  }
  run.onclick=runQuery;
  ed.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();runQuery()}
    if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();const a=ed.selectionStart;ed.setRangeText('  ',a,ed.selectionEnd,'end');paint()}
  });
  reset.onclick=()=>{if(current)choose(current);else{const q=lab.queries[0];choose(q)}};
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(ed.value);copy.textContent='Copied';setTimeout(()=>copy.textContent='Copy',1400)}catch(e){ed.select()}};

  // the data ships as small script files, so the page also works when opened straight from disk
  function csv(name){
    window.LABCSV=window.LABCSV||{};
    if(window.LABCSV[name]!==undefined)return Promise.resolve(window.LABCSV[name]);
    return new Promise((ok,no)=>{const s=document.createElement('script');s.src=`data/lab/csv/${name}.js`;
      s.onload=()=>ok(window.LABCSV[name]);s.onerror=()=>no(new Error(name+'.js'));document.head.append(s)});
  }
  if(window.LAB){lab=window.LAB;build();choose(lab.queries[0])}
  else fail('The sample queries could not be loaded.');
})();
