/* ChalkTimes multiplication worksheet generator */
(function(){
'use strict';
var SMARTLINK='https://asiafilm.org/4/a94b6b0340372cd20a1033f086a19c17';
var state={problems:[],seed:Date.now()%100000};

function mulberry(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function $(id){return document.getElementById(id);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}

function readOpts(){
  var diff=$('difficulty').value;
  var lo=parseInt($('tableMin').value,10), hi=parseInt($('tableMax').value,10);
  if(diff==='easy'){lo=2;hi=5;} else if(diff==='medium'){lo=3;hi=9;} else if(diff==='hard'){lo=6;hi=12;}
  lo=clamp(isNaN(lo)?2:lo,0,20); hi=clamp(isNaN(hi)?12:hi,0,20);
  if(hi<lo){var t=lo;lo=hi;hi=t;}
  return {
    lo:lo,hi:hi,
    count:clamp(parseInt($('qCount').value,10)||30,5,100),
    format:$('format').value, /* horizontal | vertical | missing */
    answerKey:$('answerKey').checked,
    noDup:$('noDup').checked,
    shuffle:$('shuffle').checked,
    title:($('wsTitle').value||'Multiplication Practice').slice(0,60),
    paper:$('paper').value
  };
}

function generate(opts,seed){
  var rnd=mulberry(seed||state.seed), out=[], pool=[];
  for(var a=opts.lo;a<=opts.hi;a++)for(var b=opts.lo;b<=opts.hi;b++)pool.push({a:a,b:b,ans:a*b});
  function shuffled(arr){
    var c=arr.slice();
    for(var i=c.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1));var t=c[i];c[i]=c[j];c[j]=t;}
    return c;
  }
  if(opts.noDup){
    /* Unique questions first; if more are requested than unique facts exist
       (e.g. 30 questions from tables 2-5 = 16 facts), repeat only after
       every fact has appeared once. */
    while(out.length<opts.count){
      var cycle=opts.shuffle?shuffled(pool):pool;
      for(var k=0;k<cycle.length&&out.length<opts.count;k++)out.push(cycle[k]);
    }
  } else {
    while(out.length<opts.count){
      var x=opts.lo+Math.floor(rnd()*(opts.hi-opts.lo+1));
      var y=opts.lo+Math.floor(rnd()*(opts.hi-opts.lo+1));
      out.push({a:x,b:y,ans:x*y});
    }
  }
  if(!opts.shuffle) out.sort(function(p,q){return p.a-q.a||p.b-q.b;});
  return out;
}

function problemText(p,format,withAnswer){
  if(format==='missing') return p.a+' × ___ = '+(withAnswer?p.ans:p.ans);
  if(format==='vertical') return p.a+'\n× '+p.b+'\n———\n'+(withAnswer?p.ans:'');
  return p.a+' × '+p.b+' = '+(withAnswer?p.ans:'____');
}

function pageDims(paper){return paper==='a4'?{w:794,h:1123,label:'A4'}:{w:816,h:1056,label:'US Letter'};}

function drawPage(ctx,opts,problems,isKey,pageNo,totalPages){
  var d=pageDims(opts.paper), W=d.w,H=d.h;
  ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#123f3c';ctx.fillRect(0,0,W,86);
  ctx.fillStyle='#f7c948';ctx.fillRect(0,86,W,6);
  ctx.fillStyle='#fffdf6';ctx.font='bold 30px Georgia,serif';ctx.textAlign='left';
  ctx.fillText(isKey?'Answer Key':opts.title,48,52);
  ctx.font='15px Verdana,sans-serif';ctx.fillStyle='#cfe8e2';
  ctx.fillText('Tables '+opts.lo+'–'+opts.hi+'  •  '+problems.length+' questions'+(isKey?'  •  for teacher / parent':''),48,76);
  ctx.fillStyle='#243b3a';ctx.font='16px Verdana,sans-serif';
  if(!isKey){
    ctx.fillText('Name: ______________________',48,128);
    ctx.fillText('Date: ____________',W-250,128);
    ctx.fillText('Score: ______ / '+problems.length,W-250,156);
  } else {
    ctx.fillText('Check each answer. Great work!',48,128);
  }
  var cols=problems.length>60?5:(problems.length>36?4:3);
  var rows=Math.ceil(problems.length/cols);
  var x0=48,y0=isKey?160:190,x1=W-48,y1=H-70;
  var cw=(x1-x0)/cols, ch=(y1-y0)/Math.max(rows,1);
  var fs=clamp(Math.min(cw/6.2,ch*0.42),13,26);
  ctx.font='bold '+fs+'px Verdana,sans-serif';
  problems.forEach(function(p,i){
    var col=Math.floor(i/rows), row=i%rows;
    var x=x0+col*cw+8, y=y0+row*ch+ch*0.62;
    ctx.fillStyle='#8a6d1f';ctx.font='13px Verdana,sans-serif';
    ctx.fillText((i+1)+'.',x,y);
    ctx.fillStyle=isKey?'#0b6e4f':'#243b3a';
    ctx.font='bold '+fs+'px Verdana,sans-serif';
    var txt;
    if(opts.format==='missing') txt=p.a+' × '+(isKey?p.b:'___')+' = '+p.ans;
    else if(opts.format==='vertical') txt=p.a+' × '+p.b+' = '+(isKey?p.ans:'___');
    else txt=p.a+' × '+p.b+' = '+(isKey?p.ans:'____');
    ctx.fillText(txt,x+34,y);
  });
  ctx.fillStyle='#6b7c7a';ctx.font='12px Verdana,sans-serif';ctx.textAlign='center';
  ctx.fillText('ChalkTimes • Free multiplication worksheets • Page '+pageNo+' of '+totalPages,W/2,H-32);
  ctx.textAlign='left';
}

function render(){
  var opts=readOpts();
  state.problems=generate(opts,state.seed);
  state.opts=opts;
  var d=pageDims(opts.paper);
  var total=opts.answerKey?2:1;
  var wrap=$('previewWrap');wrap.innerHTML='';
  for(var pg=0;pg<total;pg++){
    var c=document.createElement('canvas');
    c.width=d.w;c.height=d.h;c.className='sheet';c.setAttribute('aria-label',pg?'Answer key preview':'Worksheet preview');
    drawPage(c.getContext('2d'),opts,state.problems,pg===1,pg+1,total);
    wrap.appendChild(c);
  }
  $('status').textContent=state.problems.length+' questions ready • Tables '+opts.lo+'–'+opts.hi+' • '+d.label+(opts.answerKey?' • Answer key on page 2':'');
}

function canvasList(){return Array.prototype.slice.call(document.querySelectorAll('#previewWrap canvas'));}

function doPrint(){
  var imgs=canvasList().map(function(c){return '<img src="'+c.toDataURL('image/png')+'" style="width:100%;page-break-after:always">';}).join('');
  var w=window.open('','_blank');
  if(!w){alert('Please allow pop-ups to print.');return;}
  w.document.write('<html><head><title>Multiplication Worksheet</title><style>@page{margin:10mm}body{margin:0}</style></head><body>'+imgs+'</body></html>');
  w.document.close();w.focus();setTimeout(function(){w.print();},350);
}

function downloadPNG(){
  canvasList().forEach(function(c,i){
    var a=document.createElement('a');
    a.href=c.toDataURL('image/png');
    a.download='multiplication-worksheet'+(i?'-answer-key':'')+'.png';
    document.body.appendChild(a);a.click();a.remove();
  });
}
function downloadPDF(){
  if(!window.jspdf){alert('PDF library is still loading. Try again in a moment, or use Print.');return;}
  var opts=state.opts||readOpts();
  var doc=new window.jspdf.jsPDF({unit:'pt',format:opts.paper==='a4'?'a4':'letter'});
  canvasList().forEach(function(c,i){
    if(i>0)doc.addPage(opts.paper==='a4'?'a4':'letter');
    doc.addImage(c.toDataURL('image/jpeg',0.92),'JPEG',0,0,doc.internal.pageSize.getWidth(),doc.internal.pageSize.getHeight());
  });
  doc.save('multiplication-worksheet.pdf');
}

var pendingDownload=null;
function loadGateAd(){var el=document.getElementById('gateAdSlot');if(!el)return;el.innerHTML='<div class="ad-label">Advertisement</div>';window.atOptions={key:'be7ffe4332e1e87ba5976d1004d75a06',format:'iframe',height:250,width:300,params:{}};var s=document.createElement('script');s.src='https://www.highperformanceformat.com/be7ffe4332e1e87ba5976d1004d75a06/invoke.js';el.appendChild(s);}
function gateDownload(kind){
  pendingDownload=kind;loadGateAd();
  var m=$('gateModal');m.hidden=false;
  var s2=$('gateStep2');s2.disabled=true;s2.classList.add('disabled');
  $('gateStep1').focus();
}
function doDownload(){
  $('gateModal').hidden=true;
  if(pendingDownload==='pdf')downloadPDF();else downloadPNG();
  pendingDownload=null;
}

function applyPreset(name){
  var p={grade3:{d:'easy',n:30,f:'horizontal'},grade4:{d:'hard',n:40,f:'horizontal'},timed:{d:'medium',n:60,f:'horizontal'},missing:{d:'custom',n:24,f:'missing'}}[name];
  if(!p)return;
  $('difficulty').value=p.d;$('qCount').value=p.n;$('format').value=p.f;
  if(name==='missing'){$('tableMin').value=2;$('tableMax').value=12;}
  state.seed=Math.floor(Math.random()*100000);render();
}

function init(){
  if(!$('previewWrap'))return;
  ['difficulty','tableMin','tableMax','qCount','format','answerKey','noDup','shuffle','wsTitle','paper'].forEach(function(id){
    $(id).addEventListener('change',render);$(id).addEventListener('input',render);
  });
  $('regenBtn').addEventListener('click',function(){state.seed=Math.floor(Math.random()*100000);render();});
  $('printBtn').addEventListener('click',doPrint);
  $('pngBtn').addEventListener('click',function(){gateDownload('png');});
  $('pdfBtn').addEventListener('click',function(){gateDownload('pdf');});
  $('gateStep1').addEventListener('click',function(){
    window.open(SMARTLINK,'_blank','noopener');
    var s=$('gateStep2');s.disabled=false;s.classList.remove('disabled');});
  $('gateStep2').addEventListener('click',doDownload);
  $('gateClose').addEventListener('click',function(){$('gateModal').hidden=true;pendingDownload=null;});
  document.querySelectorAll('[data-preset]').forEach(function(b){
    b.addEventListener('click',function(){applyPreset(b.getAttribute('data-preset'));});
  });
  var q=new URLSearchParams(location.search).get('preset');
  if(!q){var p=location.pathname;if(p.indexOf('grade-3')>-1)q='grade3';else if(p.indexOf('grade-4')>-1)q='grade4';else if(p.indexOf('timed-test')>-1)q='timed';}
  if(q)applyPreset(q);else render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

/* exposed for QC tests */
window.ChalkTimes={generate:generate,problemText:problemText,pageDims:pageDims};
})();
