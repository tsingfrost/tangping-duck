(() => {
  'use strict';
  const id = key => document.getElementById(key);
  const stateText = {
    idle: ['开始休息', '按下开始，陪它做一个小小的梦。', '轻点躺平鸭，听一句悄悄话'],
    running: ['暂停一下', '现在，什么都不用赶。', '戳破梦泡，接住它的梦话'],
    paused: ['继续休息', '时间停在这里，等你回来。', '轻点躺平鸭，听一句悄悄话'],
    done: ['再休息一会儿', '睡醒啦。接下来，按你的节奏来。', '轻点躺平鸭，听一句悄悄话']
  };
  const fragments = [
    '刚刚那朵云，长得有点像我。', '我把今天剩下的力气，留给伸懒腰了。', '方座是背包，背包是枕头。', '月亮也只上半天班。', '展柜关好了。今天辛苦啦。', '你看，水面上的星星也在打盹。'
  ];
  const dreams = [
    '嘘，梦里的湖水刚刚睡着。','我梦见你给月亮让了个座。','枕头的另一面，还是凉的。','下一站，云朵的背面。','今天的最后一个展品，是一个哈欠。'
  ];
  const timer = new RestTimer(10);
  let state,remaining,interval,phrase=0,dreamNo=0,speechTimeout;
  let enabled=false,context;
  const pad = n=>String(n).padStart(2,'0');
  const clockText = n=>pad(Math.floor(n/60))+':'+pad(n%60);
  const use = (button,icon) => id(button).querySelector('use').setAttribute('href','#'+icon);
  const label = (button,text) => {
    id(button).title=text;
    id(button).setAttribute('aria-label',text);
  };
  // The digits echo the rectangular clock in the original design.
  const shapes = ['M6 0h30l4 4-5 5H7L2 4Z','M38 6l4 4v19l-4 4-5-5V11Z',
    'M38 37l4 4v19l-4 4-5-5V42Z','M7 61h28l5 5-4 4H6l-4-4Z',
    'M4 37l5 5v17l-5 5-4-4V41Z','M4 6l5 5v17l-5 5-4-4V10Z','M7 31h28l4 4-4 4H7l-4-4Z'];
  const segments=['012345','12','01643','01623','5612','05623','056234','012','0123456','015623'];
  const fields = [1,53,126,178].map((x,i)=>{
    const group=document.createElementNS('http://www.w3.org/2000/svg','g');
    group.setAttribute('transform','translate('+x+' 0)');
    id('digits').appendChild(group);
    for(const d of shapes){
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);group.appendChild(path);
    }
    return group;
  });
  const dots = document.createElementNS('http://www.w3.org/2000/svg','path');
  dots.id='dots';dots.setAttribute('d','M106 19h9v9h-9zM106 43h9v9h-9z');
  id('digits').appendChild(dots);
  function paintClock(n) {
    const time=clockText(n);
    fields.forEach((g,i)=>{
      const active=segments[Number(time[i+(i>1?1:0)])];
      [...g.children].forEach((s,j)=>s.setAttribute('opacity',active.includes(String(j))?'1':'.045'));
    });
    id('clock').setAttribute('aria-label','剩余 '+Math.floor(n/60)+' 分 '+(n%60)+' 秒');
    document.title=state==='idle'?'躺平鸭 · 闭馆以后':state==='done'?'休息结束 · 躺平鸭':time+(state==='paused'?' 已暂停':'')+' · 躺平鸭';
  }
  function bell() {
    if(!enabled||!context)return;
    // A soft synthesized bell, with no recorded audio or background music.
    for(const [freq,volume] of [[740,.072],[1484,.021],[2172,.008]]){
      const wave=context.createOscillator(),gain=context.createGain(),t=context.currentTime;
      wave.type='sine';wave.frequency.value=freq;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(volume,t+.018);
      gain.gain.exponentialRampToValueAtTime(.00001,t+1.8);
      wave.connect(gain).connect(context.destination);
      wave.start(t);wave.stop(t+1.9);
    }
  }
  function say(message) {
    clearTimeout(speechTimeout);
    id('speech').hidden=false;
    id('speech').textContent=message;
    speechTimeout=setTimeout(()=>id('speech').hidden=true,3200);
  }
  function sparks(x,y) {
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(let n=0;n<9;n++){
      const star=document.createElement('span');
      star.textContent='✦';star.className='spark';
      const angle=n*Math.PI*2/9;
      star.style.left=x+'%';star.style.top=y+'%';
      star.style.setProperty('--dx',Math.cos(angle)*67+'px');
      star.style.setProperty('--dy',(Math.sin(angle)*61-30)+'px');
      id('sparkles').appendChild(star);setTimeout(()=>star.remove(),1000);
    }
  }
  function render(s) {
    const changed=state!==s.state;
    if(changed){
      const old=state;state=s.state;
      document.body.dataset.state=state;
      id('speech').hidden=true;
      const [title,msg,hint]=stateText[state];
      id('go').querySelector('span').textContent=title;
      use('go',state==='running'?'pause':'play');
      id('message').textContent=msg;id('hint').textContent=hint;
      id('dreams').hidden=state!=='running';
      duckArt.set(state);
      clearInterval(interval);
      if(state==='running')interval=setInterval(()=>render(timer.read()),120);
      if(state==='done'&&old==='running'){bell();sparks(47,51)}
    }
    if(remaining!==s.remaining||changed){
      remaining=s.remaining;paintClock(remaining);
      let preset=false;
      document.querySelectorAll('[data-seconds]').forEach(btn=>{
        const selected=Number(btn.dataset.seconds)===s.duration;
        preset ||= selected;
        btn.setAttribute('aria-pressed',String(selected));
        btn.disabled=state==='running';
      });
      id('custom').setAttribute('aria-pressed',String(!preset));
      id('custom').disabled=state==='running';
    }
    id('bar').style.width=(100*s.progress)+'%';
  }
  const toggle=()=>render(state==='running'?timer.pause():timer.start());
  id('go').onclick=toggle;
  id('reset').onclick=()=>{render(timer.reset());id('speech').hidden=true};
  document.querySelectorAll('[data-seconds]').forEach(btn=>{
    btn.onclick=()=>render(timer.select(Number(btn.dataset.seconds)));
  });
  const form=id('timeForm'),minutes=form.elements.minutes,seconds=form.elements.seconds;
  id('custom').onclick=()=>{
    const n=timer.read().duration;
    minutes.value=Math.floor(n/60);seconds.value=n%60;
    seconds.setCustomValidity('');
    id('timeDialog').showModal();minutes.select();
  };
  form.oninput=()=>seconds.setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    const n=Number(minutes.value)*60+Number(seconds.value);
    if(!Number.isInteger(n)||n<1||n>5999){
      seconds.setCustomValidity('请设置 1 秒到 99 分 59 秒的时长。');
      seconds.reportValidity();return;
    }
    render(timer.select(n));id('timeDialog').close();
  };
  id('audio').onclick=async()=>{
    try{
      if(!enabled){
        context ||= new (window.AudioContext||window.webkitAudioContext)();
        await context.resume();
      }
      enabled=!enabled;
      id('audio').setAttribute('aria-pressed',String(enabled));
      label('audio',enabled?'关闭提示音':'开启提示音');use('audio',enabled?'listen':'muted');
      if(enabled)bell();
      say(enabled?'计时结束时，会响一声轻铃。':'提示音已关闭。');
    }catch{say('这个浏览器暂时无法播放提示音。')}
  };
  if(!document.fullscreenEnabled)id('full').hidden=true;
  id('full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{say('浏览器暂不支持切换全屏。')}
  };
  document.addEventListener('fullscreenchange',()=>{
    use('full',document.fullscreenElement?'exit':'enter');
    label('full',document.fullscreenElement?'退出全屏':'进入全屏');
  });
  id('pet').onclick=()=>{duckArt.pet();say(fragments[phrase++%fragments.length]);sparks(50,58)};
  id('dream').onclick=()=>{
    say(dreams[dreamNo++%dreams.length]);sparks(29,52);
    id('dream').classList.add('pop');
    setTimeout(()=>id('dream').classList.remove('pop'),900);
  };
  for(let i=0;i<19;i++){
    const f=document.createElement('i');
    f.className='fly';f.style.left=(17+(i*29%66))+'%';f.style.top=(22+(i*17%57))+'%';
    f.style.width=f.style.height=(2+i%2)+'px';
    f.style.animationDuration=(4+i%7)+'s';f.style.animationDelay=(-i*.79)+'s';
    id('fireflies').appendChild(f);
  }
  const chapters = [
    ['patrol','展柜里的鸭子，下班去哪里？','我从一件鸭形器物出发，保留了长颈、层叠的羽翼和脚下的方座。让鸭子走出展柜时，我把方座挪到了它背上。白天，它背着包在馆里慢慢巡逻。','躺平鸭在展柜前拿着放大镜观察一只瓷瓶。'],
    ['reading','慢一点，才能看见更多。','我给它画了六种姿态。踱步、观察、侧头听，或者读一会儿书。眼睛总有点睁不开的它，对身边的小事倒是格外认真。','戴着睡眠眼罩的躺平鸭坐在窗边读书。'],
    ['pillow','一只背包的第二份工作','闭馆了，取下背包，翻过来正好是枕头。我把这一次起卧做成了计时器。时间到了，它站起来，至于你，可以再休息一会儿。','躺平鸭抱着带海棠纹样的方枕打盹。']
  ];
  let page=0;
  function chapter(i) {
    page=(i+chapters.length)%chapters.length;
    const [name,title,copy,alt]=chapters[page];
    id('photo').src='assets/'+name+'.png';id('photo').alt=alt;
    id('photo').classList.toggle('sample',name==='pillow');
    id('bookTitle').textContent=title;id('copy').textContent=copy;
    id('pageNo').textContent=pad(page+1)+' / '+pad(chapters.length);
  }
  id('story').onclick=()=>{chapter(0);id('notebook').showModal()};
  id('prev').onclick=()=>chapter(page-1);id('next').onclick=()=>chapter(page+1);
  document.querySelectorAll('dialog').forEach(d=>{
    d.querySelector('.close').onclick=()=>d.close();
    d.addEventListener('click',e=>{
      const r=d.getBoundingClientRect();
      if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
    });
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.isComposing)return;
    if(id('notebook').open){
      if(e.key==='ArrowLeft')chapter(page-1);
      if(e.key==='ArrowRight')chapter(page+1);
    }
    if(document.querySelector('dialog[open]'))return;
    if(e.code==='Space' && (!e.target.closest('button')||e.target.closest('#go')||!e.target.matches(':focus-visible'))){
      e.preventDefault();toggle();
    }
    if(e.code==='KeyR')render(timer.reset());
  });
  document.addEventListener('visibilitychange',()=>render(timer.read()));
  window.addEventListener('pageshow',()=>render(timer.read()));
  render(timer.read());
})();
