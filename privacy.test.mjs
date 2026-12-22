import {chromium} from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
const home='https://app.example/akkar/';
const marker='DUMMY_92acf778';
const url='https://source.example/private/feed.xml?key='+marker+'&format=rss';
async function test(mode,consent){
  const ctx=await browser.newContext({serviceWorkers:'block'});
  const log=[],errors=[];
  const p=await ctx.newPage();
  p.on('pageerror',e=>errors.push(e.message));
  await ctx.addInitScript(({url,consent})=>{
    localStorage.akkar_folders_v3=JSON.stringify([{id:'group',name:'Test',feeds:[{id:'f',title:'Test',url,type:'rss'}]}]);
    for(const key of ['inoreader_20261124_merged','brark_feed_20261201_added','adressa_feed_20261201_added','minerva_100_imported_v1'])localStorage.setItem('akkar_'+key,'1');
    if(consent!=='fresh')localStorage.akkar_tts_settings=JSON.stringify({serverUrl:'https://sync.example',approvedServer:consent==='yes'?'https://sync.example':consent==='changed'?'https://old.example':undefined});
  },{url,consent});
  await ctx.route('**/*',async r=>{
    const req=r.request(),u=new URL(req.url());
    const payload=[req.url(),req.postData()||'',JSON.stringify(req.headers())].join(' ');
    const file=u.pathname.slice(7)||'index.html';
    if(req.url().startsWith(home)&&/^[\w.-]+$/.test(file)&&fs.existsSync(file))return r.fulfill({path:file});
    log.push({dest:u.hostname,tag:payload.includes(marker),path:u.pathname});
    if(u.hostname==='source.example'&&u.search.includes(marker)){
      if(mode==='timeout'){await new Promise(resolve=>setTimeout(resolve,9000));return r.abort().catch(()=>{});}
      if(mode==='network')return r.abort('failed');
      if(mode==='badxml')return r.fulfill({status:200,body:'<broken>'+('not an XML feed '.repeat(12)),contentType:'text/plain'});
      if(mode==='ok')return r.fulfill({status:200,body:'<rss version="2.0"><channel><title>Example</title><item><title>Test news</title><link>https://source.example/article</link><description>Example</description></item></channel></rss>',contentType:'application/rss+xml'});
    }
    return r.fulfill({status:502,body:''});
  });
  try{
    await p.goto(home,{waitUntil:'domcontentloaded'});
    if(mode==='ui'){
      await p.getByRole('button',{name:'Innstillinger',exact:true}).first().click();
      await p.getByText('Administrer servertilgang').click();
      const box=p.getByRole('checkbox',{name:/Tillat servertilgang/});
      assert.equal(await box.isChecked(),false);
      assert(!log.some(a=>a.dest==='sync.example'));
      await box.check();
    }
    await p.waitForTimeout(mode==='timeout'?9700:2400);
    const hosts=[...new Set(log.filter(a=>a.tag).map(a=>a.dest))].sort();
    const expected=consent==='yes'||mode==='ui'?['source.example','sync.example']:['source.example'];
    console.log(mode,consent,hosts.join(','));
    assert.deepEqual(errors,[]);
    assert.deepEqual(hosts,expected);
    assert(log.every(a=>expected.includes(a.dest)));
    if(mode==='ok')assert(await p.getByText('Test news',{exact:true}).count()>0);
  }finally{await ctx.close();}
}
try{
  await Promise.all([test('http','fresh'),test('network','no'),test('badxml','changed'),test('timeout','fresh'),test('http','yes'),test('ok','fresh'),test('ui','no')]);
}finally{await browser.close();}
