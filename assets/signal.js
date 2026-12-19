const $=q=>document.querySelector(q),video=$('dialog video'),modal=$('dialog');
const shots=[
[0,0,'“每一个声音，都是我一个人采的。”','从玻璃后看领奖台。让童夏的背影占住前景，观众和她一起听见这句谎话。','录音台、监听耳机、奖杯。让暖色灯光止于隔音玻璃。'],
[1,2,'“下次你就自己去录。”','切到雨夜中景。钥匙还给搭档，母带留在她怀里。一场告别里交代谁有能力救场。','童夏雨夜造型、红伞、开盘磁带。进棚前收伞，磁带保留。'],
[3,6,'“回来。你的名字排第一。”','用话筒遮住半张脸，把观众注意力拉到林岸迟疑的眼睛。让声音先切进下一镜。','林岸、剧院红幕、金色话筒。沿用领奖台的暖光。'],
[5,8,'“今晚排在我前面的，还有十七个人。”','手停在控制台上，把决定留到下一镜。再切俯视图，右侧推子升起时，音乐让位给电台。','左右声道标识、红灯、两排推子。复核右侧电台标识与下一镜报幕一致。']
];
let start=0;
const buttons=document.querySelectorAll('.shots button');
buttons.forEach((b,i)=>b.onclick=()=>{
 const [frame,t,line,move,prop]=shots[i];start=t;
 buttons.forEach(v=>v.setAttribute('aria-pressed',v===b));
 const still=$('#still');still.style.backgroundPosition=(frame%3)*50+'% '+Math.floor(frame/3)*50+'%';still.setAttribute('aria-label',move);
 still.getAnimations().forEach(a=>a.cancel());
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)still.animate([{opacity:.4},{opacity:1}],{duration:320});
 $('#code').textContent='SHOT 0'+(i+1)+'　 /　 00:0'+t;
 $('#line').textContent=line;$('#move').textContent=move;$('#prop').textContent=prop;
});
buttons[0].click();
function play(t){modal.showModal();video.currentTime=t;video.play().catch(()=>{});}
$('#play').onclick=()=>play(0);$('#jump').onclick=()=>play(start);modal.onclose=()=>video.pause();
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return;
  target.animate([{opacity:.2,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:580,easing:'ease-out'});
  observer.unobserve(target);
 }),{threshold:.12});
 document.querySelectorAll('article,.studio').forEach(el=>observer.observe(el));
}
const all=q=>Array.from(document.querySelectorAll(q)),lead=$('#lead'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),local=document.body.classList.contains('private');
let wantsPlay=!reduce.matches&&!navigator.connection?.saveData;
const playBtn=$('#pause');
function motion(){if(wantsPlay&&!document.hidden&&!document.querySelector('dialog[open]')&&$('.opening').getBoundingClientRect().bottom>0)lead.play().catch(()=>{wantsPlay=false;mark()});else lead.pause();mark()}
function mark(){playBtn.textContent=wantsPlay?'Ⅱ':'▶';playBtn.setAttribute('aria-label',wantsPlay?'暂停预告':'播放预告')}
playBtn.onclick=()=>{wantsPlay=!wantsPlay;motion()};reduce.onchange=()=>{wantsPlay=!reduce.matches;motion()};
document.addEventListener('visibilitychange',motion);new IntersectionObserver(motion).observe(lead);
lead.ontimeupdate=()=>{const t=lead.currentTime;const [a,b]=t<7?['假情深陷',t>=3&&local?'第 1 集 · 主笔段落':'主笔改稿 · 分镜重绘']:t<10?['没有你，我彻夜无眠','西语主笔 · 内容组长']:t<14?local?['场景与造型','本机选材']:t<12?['26 集资产清单','两版实表 · 脱敏统计']:['零点留声','原创试写 · AI 设定']:['权可莹','海外短剧编剧 · AI 编导'];$('#current').textContent=a;$('#credit').textContent=b;$('.track').style.transform='scaleX('+t/16+')'};
motion();
const viewer=$('#viewer'),media=$('#media'),pictures=()=>all('[data-pic]').filter(x=>x.offsetWidth);let pic;
function show(el){pic=el;$('#viewer strong').textContent=el.dataset.title;media.replaceChildren();const v=!!el.dataset.watch;$('.browse').hidden=v;const content=document.createElement(v?'video':'img');if(v){content.controls=true;content.playsInline=true;content.autoplay=true}else content.alt=el.dataset.title;content.src=el.dataset.watch||el.dataset.pic;media.append(content);if(!viewer.open)viewer.showModal();motion()}
function step(i){const list=pictures();show(list[(list.indexOf(pic)+i+list.length)%list.length])}
all('[data-pic],[data-watch]').forEach(el=>el.onclick=()=>show(el));$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
viewer.onkeydown=e=>{if(!pic.dataset.watch&&['ArrowRight','ArrowLeft'].includes(e.key))step(e.key==='ArrowRight'?1:-1)};
viewer.onclose=()=>{media.replaceChildren();motion()};modal.addEventListener('close',motion);$('#jump').addEventListener('click',motion);$('#play').addEventListener('click',motion);
function control(attr,fn,init=0){const list=all('[data-'+attr+']');list.forEach((b,i)=>b.onclick=()=>{list.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(i,b)});if(init!==null)list[init].click()}
control('view',(i,b)=>$('iframe').contentWindow.postMessage(b.dataset.view,'*'),null);
function expand(){const on=$('#deskframe').classList.toggle('full');document.body.style.overflow=on?'hidden':''}
$('#enlarge').onclick=$('#exit').onclick=expand;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.full'))expand()});
control('cut',i=>{
 $('.story').classList.toggle('before',!i);
 $('#beats').innerHTML=(i?['听见真相','攥紧水杯','失手掉杯']:['退到门边','故意弄响','装作刚到']).map((s,j)=>'<b>0'+(j+1)+'　'+s+'</b>').join('');
 $('#reading').innerHTML=i?'<h3>让手先说出她的愤怒。</h3><p>我把故意弄响门改成手抖掉杯。她赶紧蹲下去捡。对方听到了响声，观众却看见了她为什么慌。</p><small>原稿动作节选</small><blockquote>“手抖水杯掉落在地”</blockquote><strong>接戏检查</strong><p>杯子是空的还是满的？她接下来说在找水。我的复审建议是提前给空杯一个特写。</p>':'<h3>她还有余力把秘密藏好。</h3><p>原情节里，她退回门边，故意碰响房门，替自己的出现找一个解释。</p><small>镜头安排 · 示意</small><blockquote>先让观众看清退步，再听门响。</blockquote><strong>接戏检查</strong><p>确认人物站位和门的开合方向。响声之后，她应当看起来像刚走到这里。</p>';
});
document.querySelector('[data-cut="1"]').click();
control('state',i=>{$('#paper').classList.toggle('reverse',!!i);$('#direction').textContent=i?'←　推回':'递出　→';$('#assetnote').textContent=i?'第 8 集，推回来的是同一张没签过的纸。核对推回方向和接手位置，不能在反打镜头里凭空多出签名。':'递出时合同还没有签字。先把签名栏拍清楚，后面她推回去，观众才知道她拒绝了什么。'});
const flows=[
 ['资产拆解','雨夜。童夏归还钥匙，抱紧母带。','把“归还”拆成两个持有者，把“抱紧”标为下一场继续出现的道具。','童夏雨夜造型、钥匙、母带、录音棚外景。钥匙留给林岸，母带跟童夏走。'],
 ['人物连续性','童夏在雨夜离开录音棚，次日走到码头。','先定正面、侧面、背面，再对照刘海、发长、耳机与风衣领口。','雨夜与清晨共用角色基准。修改湿发和照明，保留服装轮廓。'],
 ['把内心话写成动作','她不想再替抢走署名的人收拾残局。','让两件东西去往不同方向。钥匙还给他，母带由她带走。','林岸摊开掌心。钥匙落下。童夏把母带往怀里又收了一寸。'],
 ['按选择拆镜头','两路声音，只能接通一路。','先让观众看清两路标识，再切手的停顿，最后听见报幕。','全景交代位置 → 特写延迟答案 → 右路推起，切港口收音机。'],
 ['让声音提前进入下一场','剧院里，林岸还在争取最后一次机会。','保留停顿，把海风提前到画面切换前。台词断在完整意思上。','转场试听顺序为剧院底噪、海风、报幕。再用手机外放复听。'],
 ['按时间码复审','动态分镜 00:10 至 00:12，童夏推起电台。','先静音检查推子方向，再听报幕。发现冲突就退回具体镜号。','反馈样例：右路应先亮，报幕随后进入。复审时连看前后各一镜。']
];
control('flow',i=>{const data=flows[i],img=i<2?'assets/board.webp':'writer-room/frames.jpg';$('#example').dataset.pic=$('#example img').src=img;$('#example img').alt=$('#example').dataset.title='零点留声 · '+data[0];$('#steps').innerHTML='<h3>'+data[0]+'</h3>'+data.slice(1).map((s,j)=>'<div><strong>'+['输入','操作','成品'][j]+'</strong><p>'+s+'</p></div>').join('')});
if(!reduce.matches){const eye=new IntersectionObserver(entries=>entries.filter(e=>e.isIntersecting).forEach(e=>{e.target.animate([{clipPath:'inset(0 70% 0 0)',opacity:.25},{clipPath:'inset(0)',opacity:1}],{duration:580,easing:'cubic-bezier(.15,.7,.18,1)'});eye.unobserve(e.target)}));all('.wall button,.clip,.plate,#paper,.flow').forEach(e=>eye.observe(e))}
