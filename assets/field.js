(()=>{
'use strict';
const $=q=>document.querySelector(q),many=q=>Array.from(document.querySelectorAll(q)),kits=window.KQMethods;
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const line=(what,note)=>{const r=node('div',null,'sk-line');r.append(node('b',what),node('div',note));return r};
const save=(filename,s,type='text/markdown')=>{
 const url=URL.createObjectURL(new Blob([s],{type:type+';charset=utf-8'})),a=node('a');a.download=filename;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000);
};
function csv(filename,data){
 const safe=v=>{let t=String(v??'').replace(/[\u0000-\u001f]+/g,' ').trim();if(/^[=+@\-＝＋－＠]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
 save(filename+'.csv','\ufeff'+data.map(row=>row.map(safe).join(',')).join('\r\n')+'\r\n','text/csv')
}
const actions={};
many('[data-save]').forEach(b=>b.addEventListener('click',()=>actions[b.dataset.save]()));
function choose(attr,fn,initial=0){
 const bs=many('[data-'+attr+']');
 const set=n=>{bs.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));fn(n)};
 bs.forEach((b,i)=>b.onclick=()=>set(i));set(initial);
}
const qc=$('#qc-clip'),tabs=many('[data-tool]'),panels=many('[data-panel]');
function showPanel(id){
 if(!tabs.some(t=>t.dataset.tool===id))return false;
 if(id!=='review')qc.pause();
 tabs.forEach(t=>t.setAttribute('aria-current',t.dataset.tool===id?'location':'false'));
 panels.forEach(p=>p.hidden=p.dataset.panel!==id);
 if(id==='review'&&qc.preload==='none')qc.preload='metadata';
 return true;
}
function route(jump=false){
 const hash=location.hash.slice(1);
 if(hash==='skills'||!hash)showPanel('p0');
 else if(showPanel(hash)&&jump)$('#skills').scrollIntoView({behavior:'instant',block:'start'});
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;
 const key=a.getAttribute('href').slice(1);if(!tabs.some(t=>t.dataset.tool===key)&&key!=='skills')return;
 const y=$('#skills').getBoundingClientRect().top;
 if(a.dataset.tool&&y>=-8&&y<150){
  try{history.pushState(null,'','#'+key);e.preventDefault();showPanel(key);return}catch{}
 }
 showPanel(key==='skills'?'p0':key);
 if(a.dataset.tool&&location.hash==='#'+key){e.preventDefault();$('#skills').scrollIntoView({block:'start'})}
});
window.addEventListener('hashchange',()=>route(true));route();
window.addEventListener('load',()=>{if(many('[data-tool]').some(t=>t.id===location.hash.slice(1)))route(true)},{once:true});
choose('fit',n=>{
 const first=$('#lookfirst');first.textContent=['A','B','待核'][n];first.dataset.stage=String(n);
 $('#fit-note').textContent=[
 '风险高。第 1 集直接套第 2 集的 A，若是后来那场戏的预演，五人的造型都会对不上。',
 '五人沿用 B。把第 8 集定妆照回挂第 1 集，按站位逐人核对。第 6 集早餐前后要留两套。',
 '这是我会保留的待核项。先对照两场的走位和动作。确认同一时点才锁 B，否则单列第 1 集。'
 ][n];
},2);
const beats=[
 ['蓝 · 潜台词','01　听见','她想听下去，又不想让里面的人知道她在听。','视线停在门内，先别去看手里的杯子。','中近景留住眼神，先让观众察觉她听懂了。',0,'#81b3ff'],
 ['绿 · 表演动作','02　攥杯','怒气先落到手指上。','拇指按紧杯壁，手腕轻颤一下。肩膀别跟着大动。','等指尖压紧再切近景，杯子从哪只手脱落要接住。',1,'#9be9ac'],
 ['红 · 重击','03　杯落','她没打算让任何人听见。偏偏这时出了声。','手指突然松开，目光慢半拍才跟下去。','先让观众看见脱手，再落碰地声。不要先演被发现。',2,'#ff836e'],
 ['橙 · 主动选择','04　补救','她要在别人看见之前给自己找到理由。','迅速蹲下去捡，眼睛却往门口瞟。','让手去找杯子，视线仍在门边。核实下一句找水与杯中水量。',2,'#ffb459'],
 ['紫 · 反应镜','05　被听见','门外的人已经失控，门里的人只听见一声响。','让对方正在说的半句话停住，再朝门的方向看。','建议补一个反打，切在碰地声之后。听者此时还不知道原因。',0,'#c8a0ff']
];
many('[data-beat]').forEach((b,i)=>b.style.setProperty('--tint',beats[i][6]));
choose('beat',n=>{
 const [kind,time,intent,move,shot,frame,tint]=beats[n],dest=$('#acting-note');
 $('.beat-still').style.setProperty('--frame',frame);
 $('.beat-board').style.setProperty('--focus',tint);
 const title=node('div',time+'　/　'+kind,'beat-title');title.style.color=tint;
 dest.replaceChildren(title,line('意图',intent),line('表演',move),line('镜头',shot));
 if(n>2)dest.append(node('div','补充调度建议，图示回看动作触发点。','sk-fine'));
},1);
actions.acting=()=>save('五色批戏-导演读本.md','# 五色批戏 · 导演读本\n\n权可莹 《假情深陷》改稿的表演试排。以下为公开演示批注。\n\n'+beats.map(([k,t,i,m,c])=>'## '+t+'　'+k+'\n\n'+i+'\n\n- 表演　'+m+'\n- 镜头　'+c).join('\n\n'));
const counts=[5,5,5,6,6,6,6,6,8,12];
counts.forEach((n,i)=>{
 const row=node('div');row.setAttribute('aria-label','样本 '+(i+1)+'，'+n+' 个有记录的集尾');
 row.append(node('code',String.fromCharCode(65+i)));
 for(let j=1;j<=12;j++){const e=node('span');if(j<=n)e.className='lit';e.style.setProperty('--delay',(i*19+j*22)+'ms');row.append(e)}
 row.append(node('code',String(n).padStart(2,'0')));$('#pickdots').append(row)
});
choose('hook',n=>{
 const items=n?[['集尾','林岸求她救场。她的手停在两路推子之间。首映礼和港口电台，她会让谁先开口？'],['我的选择','保留这一版。观众知道她受过什么委屈，还不知道她会怎样用手里的权力。'],['下集兑现','推起电台这一路。船员的名字响起，首映礼依旧无声。']]:
 [['集尾','她又按了一次播放键，准备把同一段录音再放一遍。'],['我的判断','观众早已听过内容。停在这里，旧消息被当成了新悬念。'],['只改一处','给播放键加一个看得见的去向。若接通的是首映礼全场，问题就变成她敢不敢当众揭穿他。']];
 $('#hook-note').replaceChildren(...items.map(a=>line(...a)));
},1);
actions.picks=()=>csv('逐集钩子复核',[['稿件代号','阅读范围','集号','新增信息或阻力','主角行动','观众已知','集尾问题','下一集的首个回应','依据位置','判断'],['原创示例·可删','两场试写','前场','首映礼失声','手停在两路之间','署名已被抢','她把声道留给谁','接通电台','推子、报幕','有兑现'],...Array.from({length:12},(_,i)=>['','','EP'+String(i+1).padStart(2,'0'),'','','','','','',''])]);
/* Structured input. Never infer a missing name or a prop transfer. */
const input=$('#script-input');
let parsed=[];
function analyze(){
 const result=$('#parse-result'),btn=$('[data-save="breakdown"]');parsed=[];btn.disabled=true;result.replaceChildren();
 const source=input.value;const groups=new Map(),errors=[];
 source.split(/\n/).forEach((r,i)=>{
  if(!r.trim())return;
  let parts=r.split(/[|｜]/).map(k=>k.trim()),[ep,cat,name,state,flag='']=parts;
  if(!/^\d{1,4}$/.test(ep)||Number(ep)<1||!['道具','造型','场景'].includes(cat)||!name||!state||!['','交接','证据','待核'].includes(flag)||parts.length>5){
   errors.push(i+1);return;
  }
  ep='EP'+String(Number(ep)).padStart(2,'0');
  const key=cat+'-'+name;
  if(!groups.has(key))groups.set(key,{cat,name,id:({造型:'C',场景:'S',道具:'P'})[cat]+String(groups.size+1).padStart(2,'0'),rows:[],eps:new Set(),states:new Set()});
  const g=groups.get(key);
  g.rows.push({ep,state,flag,pos:i+1});g.eps.add(ep);g.states.add(state);
 });
 $('#parse-title').textContent=source===extraction&&raw.value===sceneExample?'钥匙还回去了，母带跟谁走？':'分场资产 · 试算结果';
 if(!groups.size||errors.length){
 result.append(node('div',errors.length?'第 '+errors.join('、')+' 行需要检查。集号填正整数，分隔符用竖线，状态不能为空。':'先填一行分场，或点“恢复例子”。','sk-verdict error'));return;
 }
 const index=node('div',null,'parse-list');let urgent=0,hold=0;
 for(const g of groups.values()){
  const must=g.rows.some(r=>['交接','证据'].includes(r.flag)),wait=g.rows.some(r=>r.flag==='待核'),multi=g.eps.size>1;
  const label=must?'优先':multi?'跨集':g.states.size>1?'变体':'单场';
  const reason=must?'核对交接或证据':multi?'核对跨集复用':g.states.size>1?'核对同场变化':'暂缓单独制作';
  if(wait)hold++;if(must||multi||g.states.size>1)urgent++;
  const group=node('details'),head=node('summary');
  const badge=node('span',label+(wait?' · 待核':''));if(wait)badge.className='pending';
  head.append(node('code',g.id),node('b',g.name),badge);group.append(head);
  g.rows.forEach(r=>{
   const todo=r.flag==='待核'?'查原镜，暂不锁定':reason;
   group.append(node('div',r.ep+'　'+r.state+'　/　'+todo));
   parsed.push([g.id,g.cat,g.name,r.ep,r.state,r.flag||'—',todo,r.pos]);
  });
  if(wait)group.open=true;
  index.append(group);
 }
 result.append(node('div',parsed.length+' 条记录 → '+groups.size+' 项资产　·　'+urgent+' 项优先复核，'+hold+' 项含待核','parse-head'),index);
 btn.disabled=false;
}
const raw=$('#scene-text');
const sceneExample='第 1 集　棚外。童夏把钥匙交给林岸。她把母带又往怀里收了一寸。\n第 2 集　电台。童夏把母带放上控制台。桌角有一只纸杯。钥匙怎么又在她手里？';
const lex=[['#who','造型'],['#where','场景'],['#what','道具']];
let mode=0,extraction='',summaryText='';
function parseScript(){
 const terms=[],seen=new Set();
 for(const [id,category] of lex){
  for(const term of $(id).value.split(/[,，、\n]/)){
   const aliases=term.split(/[=＝]/).map(s=>s.trim()).filter(Boolean);if(!aliases.length)continue;
   for(const token of aliases){
    if(/[|｜]/.test(token)||seen.has(token.toLowerCase()))throw Error('词表里有同名词或竖线。请让每个别名只对应一项资产。');
    seen.add(token.toLowerCase());
   }
   terms.push({name:aliases[0],aliases,category});
  }
 }
 if(!raw.value.trim()||!terms.length)throw Error('请先填入带集号的分场和至少一个需要识别的名称。');
 const result=[],missed=[];let ep='',position=0;
 for(let text of raw.value.split(/\r?\n|(?<=[。！!？?])|(?<=[.])\s+/)){
  text=text.trim();if(!text)continue;
  const match=text.match(/^(?:第\s*([0-9]{1,4})\s*集|(?:EP(?:ISODE)?|CAP[IÍ]TULO)\.?\s*([0-9]{1,4})(?!\d))\s*[：:·\-–—.、]?\s*/i);
  if(match){ep=match[1]||match[2];text=text.slice(match[0].length).trim()}
  if(!ep||+ep===0)throw Error('请用“第 1 集”、EP1 或 Capítulo 1 开头。每次换集请另起一行。');
  if(!text)continue;
  position++;
  const lower=text.toLowerCase();let used=false;
  for(const t of terms){
   if(!t.aliases.some(a=>{
    const k=a.toLowerCase();if(!lower.includes(k))return false;
    if(!/^[a-z0-9áéíóúñü ]+$/.test(k))return true;
    let offset=-1;
    while((offset=lower.indexOf(k,offset+1))>=0){
     if(!/[a-z0-9áéíóúñü]/.test(lower[offset-1]||'')&&!/[a-z0-9áéíóúñü]/.test(lower[offset+k.length]||''))return true;
    }return false;
   }))continue;
   used=true;
   let flag='';
   if(/待核|没出现|未出镜|提到|听说|回忆|也许|[?？]|mention|maybe|perhaps|quizá|solo se menciona/i.test(text))flag='待核';
   else if(t.category==='道具'&&/递给|递出|递还|转交|交给|送给|接过|还给|塞给|推回|接住|交换|hands? (?:over|back)|passes? |gives? |entrega|devuelve/i.test(text))flag='交接';
   else if(t.category==='道具'&&/证据|背面|翻面|签名|证物|签字|回放|播放录音|evidence|signature|firma|prueba/i.test(text))flag='证据';
   result.push([ep,t.category,t.name,text.replace(/[|｜]/g,'／'),flag].filter(Boolean).join('｜'));
   if(result.length>180)throw Error('一次最多列出 180 条命中。请按集分批处理。');
  }
  if(!used)missed.push(position);
 }
 if(!result.length)throw Error('片段中没有命中词表。请将人物、场景或道具替换成你剧本里的名字。');
 extraction=result.join('\n');
 summaryText=missed.length?'第 '+missed.slice(0,12).join('、')+(missed.length>12?' 等':'')+' 句没有命中，指代词和漏项需人工补看。':'疑问句先标待核。多件道具同句出现时，请核对动作归属。';
 if(extraction.length>10000)throw Error('明细行太长，请减少片段长度后重试。');
 return extraction;
}
function showMode(n){
 mode=n;$('#plain-input').hidden=n===1;$('#grid-input').hidden=n===0;
 $('#parse-action').textContent=n?'生成资产表　→':'一键提取资产　→';
 many('[data-parsemode]').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
}
function markDirty(){
 parsed=[];$('[data-save="breakdown"]').disabled=true;$('#parse-result').replaceChildren(node('p',mode?'明细已修改，点“生成资产表”刷新结果。':'分场或词表已改动，点“一键提取资产”刷新结果。'));$('#parse-title').textContent='等待重新核对';
}
function parseNow(){
 const status=$('#parse-result');$('#parse-notice').textContent='';
 if(!mode){
  try{input.value=parseScript();$('#parse-notice').textContent=summaryText}
  catch(err){markDirty();status.replaceChildren(node('div',err.message,'sk-verdict error'));return}
 }
 analyze();
}
many('[data-parsemode]').forEach((b,i)=>b.onclick=()=>{
 if(mode===i)return;
 if(i===1){
  if(!parsed.length)parseNow();
  if(!parsed.length){if(input.value){showMode(1);markDirty()}return}
  showMode(1);$('#parse-notice').textContent='这份明细可以校订。回到分场重新提取时，明细会按照词表重建。';
 }else{
  showMode(0);$('#parse-notice').textContent='上次的校订结果仍可导出。重新提取将按当前分场重建明细。';
 }
});
[raw,...lex.map(([id])=>$(id)),input].forEach(el=>el.addEventListener('input',markDirty));
$('#parse-action').onclick=parseNow;
$('#parse-reset').onclick=()=>{raw.value=sceneExample;for(const [id] of lex)$(id).value=$(id).defaultValue;showMode(0);parseNow()};
$('#parse-reset').click();
actions.breakdown=()=>{if(parsed.length)csv('分场资产交接',[['编号','类别','名称','集号','画面状态','标记','处理建议','原输入行'],...parsed])};
let look=0,castLines=[];
function portrait(){
 const changed=$('#tie-change').checked;
 const [at,delta,follow]=[
 ['棚外淋雨','发梢贴颊，风衣领口有湿痕。雨伞撑开，母带贴住身体。','收伞后母带跟她进电台。下一镜头发不能立刻干。'],
 ['刚进电台','沿用湿发与潮湿领口。伞收起，窗外冷光转为室内暖光。','核对风衣肩线和母带的位置，暖光不能把深色风衣换成另一件。'],
 ['次日清晨','允许头发和衣领干透。服装有无更换，先看下一场文字依据。','即使过夜，发长仍要相符。新衣未定时只登记需求。']
 ][look];
 castLines=[['场次',at],['锁定','童夏 · 短发轮廓、深色风衣和红色内搭。'],['只改',delta],['接戏',follow],['处理',changed?'退回发型。只修长发和发梢轮廓，保留构图、光源和已通过的衣装。':'按基准出候选图，再逐项比对。角色图需独立确认。']];
 const dest=$('#casting-note');dest.replaceChildren(...castLines.slice(1).map(a=>line(...a)));dest.lastElementChild.classList.toggle('warning',changed);
 $('.cast-board').dataset.stage=String(look);
}
choose('look',n=>{look=n;portrait()});$('#tie-change').onchange=portrait;
actions.casting=()=>save('童夏-场次变更单.md','# 零点留声 · 虚构角色变更单\n\n'+castLines.map(a=>'- **'+a[0]+'**　'+a[1]).join('\n'));
const val=id=>$('#qc-'+id).value.trim(),say=msg=>$('#qc-status').textContent=msg;
const time=n=>{const ms=Math.round(Math.max(Number(n)||0,0)*1000);return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(k=>String(k).padStart(2,'0')).join(':')+'.'+String(ms%1000).padStart(3,'0')};
let stopAt=null,localFile=null,sourceID=0,notes=[];
function segment(){
 const start=Number(val('in')),end=Number(val('out'));
 if(!val('in')||!val('out')||start<0||!isFinite(end)||start>=end||Math.round(start*1000)>=Math.round(end*1000)){say('请检查起止时间。结束须晚于开始，至少相隔 1 毫秒。');return}
 if(!Number.isFinite(qc.duration)||qc.error){say('等视频加载完成再标记。若无法播放，请换用浏览器支持的格式。');return}
 if(end>qc.duration+.0005){say('标记超出片长，请把结束改到 '+qc.duration.toFixed(3)+' 秒以内。');return}
 return [start,end];
}
qc.onloadedmetadata=()=>{
 if(!localFile&&qc.duration>10)qc.currentTime=10.1;
 if(localFile){$('#qc-out').value=String(Math.min(2,Math.floor(qc.duration*1000)/1000));say('本地片长 '+time(qc.duration)+'。可暂停后分别取起止时间。')}
};
qc.ontimeupdate=()=>{$('#qc-clock').textContent=time(qc.currentTime);if(stopAt!=null&&qc.currentTime>=stopAt){let stop=stopAt;stopAt=null;qc.pause();if(stop<qc.duration)qc.currentTime=stop}};
qc.onended=()=>{stopAt=null};qc.addEventListener('pause',()=>{stopAt=null});
qc.onerror=()=>say('未能播放这个文件。可以选择本地 MP4，或恢复样片。');
function replay(start,end){
 say('回看 '+time(Math.max(0,start-1))+' — '+time(Math.min(qc.duration,end+1)));
 qc.currentTime=Math.max(0,start-1);stopAt=Math.min(qc.duration,end+1);
 qc.play().catch(()=>{stopAt=null;say('请在播放器内点播放。')});
}
$('#qc-replay').onclick=()=>{const s=segment();if(s)replay(...s)};
many('[data-stamp]').forEach(b=>b.onclick=()=>{qc.pause();stopAt=null;$('#qc-'+b.dataset.stamp).value=qc.currentTime.toFixed(3);say('已标记 '+time(qc.currentTime))});
$('#qc-pick').onclick=()=>$('#qc-file').click();
function loadClip(file){
 qc.pause();stopAt=null;
 if(localFile)URL.revokeObjectURL(localFile);
 localFile=file?URL.createObjectURL(file):null;
 if(file)sourceID++;
 $('#clip-label').textContent=file?'本地片段 '+sourceID+'　/　仅当前页面':'《零点留声》　/　动态分镜';
 $('#qc-about').textContent=file?'不上传文件，不写入原文件名。切换样片保留清单，刷新页面会清空。':'试看片段 10–12 秒。先看推子方向，再核对下一镜字幕。文件只在当前浏览器打开。';
 $('#qc-in').value=file?'0':'10';$('#qc-out').value=file?'':'12';
 $('#qc-ver').value=file?'片段 '+sourceID+' V1':'样片 V1';$('#qc-note').value=file?'':$('#qc-note').defaultValue;
 $('#qc-kind').selectedIndex=0;$('#qc-file').value='';say('');qc.poster=file?'':'assets/night.webp';qc.src=localFile||'assets/air.mp4';qc.load();
}
$('#qc-reset').onclick=()=>loadClip(null);
$('#qc-file').onchange=e=>{let f=e.target.files[0];if(f)loadClip(f)};
function ledger(){
 const log=$('#qc-log');log.replaceChildren();
 const exportBtn=$('[data-save="review"]');exportBtn.disabled=!notes.length;exportBtn.textContent=notes.length?'导出 '+notes.length+' 条 CSV　↓':'导出 CSV';
 notes.forEach((note,index)=>{
  const r=node('div',null,'qc-item'),head=node('div'),desc=node('div',note.text),status=node('select'),remove=node('button','移除');
  head.append(node('b',(index+1)+'　'+note.version+' · '+note.kind),node('code',time(note.start)+' – '+time(note.end)));
  for(const txt of ['待复核','待返修','已核对','仍需复查']){const opt=node('option',txt);opt.value=txt;status.append(opt)}
  status.value=note.result;status.setAttribute('aria-label','第 '+(index+1)+' 条核对结果');status.onchange=()=>note.result=status.value;
  remove.onclick=()=>{notes.splice(index,1);ledger();say('已移除第 '+(index+1)+' 条。')};
  r.append(head,desc,status,remove);log.append(r);
 });
}
$('#qc-add').onclick=()=>{
 const s=segment();if(!s)return;
 if(!val('note')||!val('ver')){say('请填写版本和能复核的观察。');return}
 const row={version:val('ver'),kind:val('kind'),start:s[0],end:s[1],text:val('note'),result:'待复核'};
 if(notes.some(n=>['version','kind','start','end','text'].every(k=>row[k]===n[k]))){say('相同的记录已在清单内。');return}
 notes.push(row);ledger();say('已记录。请在离开前导出，刷新会清空。');
};
actions.review=()=>{if(notes.length)csv('审片记录',[['版本','开始时间','结束时间','检查项','观察及验收要求','核对结果'],...notes.map(n=>[n.version,time(n.start),time(n.end),n.kind,n.text,n.result])])};
document.addEventListener('visibilitychange',()=>{if(document.hidden)qc.pause()});
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO'&&e.target!==qc&&e.target.id!=='lead')qc.pause()},true);
const kit=$('#skill-modal'),body=$('#card-body'),title=$('#card-title'),hint=$('#card-hint');
let active='';
function cards(key){
 active=key;const menu=key==='index',doc=kits[key];
 $('#all-cards').hidden=menu;$('#copy-card').hidden=menu;$('#save-card').hidden=menu;
 title.textContent=menu?'九张短剧技能卡':doc.name;
 body.replaceChildren();hint.textContent=menu?'选择一张，可以直接阅读、复制或单独下载。':'公开重写版 · 纯文字方法';
 if(menu){
  body.append(node('p','我把选本、改稿、拆资产和审片时常用的判断，结合实际用过的工具，重新写成这九张卡。可以照着做，也可以交给 AI 配合使用。'));
  const grid=node('div',null,'kit-grid');
  Object.entries(kits).forEach(([id,k],i)=>{
   const b=node('button');b.append(node('code','0'+(i+1)+' ↗'),node('b',k.name),node('div',k.desc));b.onclick=()=>cards(id);grid.append(b)
  });body.append(grid)
 }else{
  let list=null;
  for(let s of doc.md.split('\n').slice(7)){
   if(s==='---')break;
   if(!s)continue;
   if(/^\d+\. /.test(s)){if(!list){list=node('ol');body.append(list)}list.append(node('li',s.replace(/^\d+\. /,'')));continue}
   list=null;
   body.append(s.startsWith('## ')?node('h3',s.slice(3)):node('p',s));
  }
 }
 if(!kit.open){qc.pause();kit.showModal();motion()}
 $('.kit-scroll').scrollTop=0;title.tabIndex=-1;title.focus({preventScroll:true});
}
$('#close-card').onclick=()=>kit.close();kit.onclose=()=>motion();
$('#all-cards').onclick=()=>cards('index');
many('[data-kit]').forEach(b=>b.addEventListener('click',()=>cards(b.dataset.kit)));
$('#save-card').onclick=()=>{if(kits[active])save('SKILL.md',kits[active].md)};
$('#copy-card').onclick=async()=>{
 const s=kits[active].md;
 try{await navigator.clipboard.writeText(s);hint.textContent='技能卡已复制。'}
 catch{
  const t=node('textarea');t.value=s;t.setAttribute('aria-label','技能卡全文');body.prepend(t);$('.kit-scroll').scrollTop=0;t.focus();t.select();
  try{if(!document.execCommand('copy'))throw 0;hint.textContent='技能卡已复制。';t.remove()}catch{hint.textContent='文字已选中，请使用系统复制。'}
 }
};
function flowCard(i){
 const [skill,url,text]=[
 ['breakdown','#breakdown','试拆资产'],['casting','#casting','试做变更单'],['acting','#acting','看五色批戏'],['director','#studio','点开分镜'],['finish','#review','按秒回看'],['review','#review','填写返修单']
 ][i];$('#flow-kit').onclick=()=>cards(skill);$('#flow-test').href=url;$('#flow-test').textContent=text+'　→';
}
many('[data-flow]').forEach((b,i)=>b.addEventListener('click',()=>flowCard(i)));flowCard(0);
})();
