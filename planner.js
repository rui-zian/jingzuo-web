'use strict';
const $=id=>document.getElementById(id);
const repoKey = 'jingzuo-cloud-repository';
let repo = '';
try {
  repo = normalizeRepo(localStorage.getItem(repoKey) || '');
} catch {}

function normalizeRepo(input) {
  const match = input.trim().match(/^(?:https:\/\/github\.com\/)?([a-zA-Z0-9-]+\/[a-zA-Z0-9_.-]+)\/?$/);
  return match && !match[1].split('/').some(part => part === '.' || part === '..')
    ? 'https://github.com/' + match[1]
    : '';
}

function displayConnection() {
  $('repoAddress').value = repo;
  $('connectionStatus').textContent = repo
    ? '仓库地址已设置。打开云端管理页面时，请使用有权限的 GitHub 账号。'
    : '设置一次仓库地址即可管理云端计划。地址保存在当前浏览器。';
  document.querySelectorAll('[data-repo-path]').forEach(link => {
    link.href = repo ? repo + link.dataset.repoPath : '#connection';
    link.target = repo ? '_blank' : '_self';
  });
  renderDrafts();
}

function connect(input) {
  const address = normalizeRepo(input);
  if (!address) return false;
  repo = address;
  try { localStorage.setItem(repoKey, repo); } catch {}
  displayConnection();
  return true;
}
const compatible=()=>SPACE_CATALOG.filter(x=>/^低音研讨室C0[3-6]$/.test(x.devName)&&x.minUser===2&&x.maxUser===2);
let lastParty='1';
const storageKey='gzhu-cloud-plans-v1';
let preferred=[],pending=null;
let drafts=[];try{const x=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(x))drafts=x.filter(p=>p&&/^[a-zA-Z0-9_-]+$/.test(p.id));}catch{}
function shanghaiDay(date=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}
function dayPlus(day,n){return new Date(Date.parse(day+'T12:00:00+08:00')+n*86400000).toLocaleDateString('en-CA',{timeZone:'Asia/Shanghai'});}
function displayName(id){return SPACE_CATALOG.find(x=>x.devId===Number(id))?.devName||'未知位置';}
function saveLocal(){localStorage.setItem(storageKey,JSON.stringify(drafts));}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),3500);}
function newPlanUrl(p){return repo+'/new/main?'+new URLSearchParams({filename:'plans/'+p.id+'.json',value:JSON.stringify(p,null,2)+'\n'});}
function download(p){const url=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=p.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function selectionText(p){return p.selection==='any'?'不限座位 · 全部符合条件的位置':p.device_ids.map(displayName).join(' → ');}
function modeText(p){return p.mode==='once'?p.date:'每天重复（使用日：'+p.weekdays.map(x=>'一二三四五六日'[x]).join('、')+'）';}
function validation(){if(!$('subject').value.trim())return'请填写实际讨论主题。';const start=$('start').value,end=$('end').value;const n=t=>Number(t.slice(0,2))*60+Number(t.slice(3));const len=n(end)-n(start);if(!start||!end||len<60||len>240)return'使用时长需要在 1–4 小时之间，结束时间须晚于开始时间。';if(!((n(start)>=510&&n(end)<=720)||(n(start)>=810&&n(end)<=1290)))return'请选择同一个开放时段内的时间：08:30–12:00 或 13:30–21:30。';if($('mode').value==='once'&&(!$('date').value||$('date').value<dayPlus(shanghaiDay(),3)))return'请至少提前 3 天建立云端预约计划。';if($('mode').value==='daily'&&!document.querySelectorAll('#weekdays input:checked').length)return'请至少选择一个使用日。';if($('selection').value==='fixed'&&!compatible().some(x=>x.devId===Number($('fixed').value)))return'请选择符合使用人数的位置。';if($('selection').value==='preferred'&&!preferred.length)return'请至少选择一个备选位置。';return'';}
function readPlan(){return{version:2,subject:$('subject').value.trim(),party_size:Number($('party').value),id:'plan_'+crypto.randomUUID().replaceAll('-','').slice(0,16),timezone:'Asia/Shanghai',space_lab_id:101497594,advance_days:3,enabled:$('enabled').checked,mode:$('mode').value,date:$('mode').value==='once'?$('date').value:null,start:$('start').value,end:$('end').value,weekdays:$('mode').value==='daily'?Array.from(document.querySelectorAll('#weekdays input:checked'),x=>Number(x.value)):[0,1,2,3,4,5,6],selection:$('selection').value,device_ids:$('selection').value==='any'?[]:$('selection').value==='fixed'?[Number($('fixed').value)]:[...preferred]};}
function update(){const party=$('party').value;if(party!==lastParty){preferred=[];lastParty=party;const choices=compatible();$('fixed').value=String(choices[0].devId);}Array.from($('fixed').options).forEach(o=>{o.disabled=!compatible().some(x=>x.devId===Number(o.value));});$('companionHint').hidden=party!=='2';const recurring=$('mode').value==='daily',sel=$('selection').value;$('dateLabel').hidden=recurring;$('date').required=!recurring;$('repeatHint').hidden=!recurring;$('weekdays').hidden=!recurring;$('fixedLabel').hidden=sel!=='fixed';$('preferredBox').hidden=sel!=='preferred';$('summarySeat').replaceChildren();const label=document.createTextNode(sel==='any'?'不限座位':sel==='fixed'?displayName($('fixed').value):'多个备选');const small=document.createElement('small');small.textContent=sel==='any'?'从所选区域符合 '+party+' 人条件的空闲位置中任选 1 个':sel==='fixed'?'只有这个位置符合条件时才预约':preferred.map(displayName).join(' → ')||'请选择备选位置';$('summarySeat').append(label,small);$('summaryDate').textContent=recurring?'每天预约 3 天后的使用时段':$('date').value||'请选择日期';$('summaryTime').textContent=$('start').value+'–'+$('end').value;$('preferredOrder').textContent=preferred.length?'优先顺序：'+preferred.map(displayName).join(' → '):'';$('error').textContent=validation();renderCatalog();renderChips();}
function renderCatalog(){$('catalog').replaceChildren();compatible().forEach(x=>{const b=document.createElement('button');b.type='button';const group=!compatible().some(c=>c.devId===x.devId);b.className='space'+(group?' group':'')+($('selection').value==='fixed'&&Number($('fixed').value)===x.devId?' selected':'');const title=document.createElement('strong');title.textContent=x.devName;const info=document.createElement('small');info.textContent=x.minUser===x.maxUser?x.minUser+' 人使用':x.minUser+'–'+x.maxUser+' 人使用';b.append(title,info);b.setAttribute('aria-label',x.devName+'，'+info.textContent);b.onclick=()=>{if(group){toast('此空间不符合当前使用人数，请先切换使用人数。');return;}if($('selection').value==='preferred'){togglePreferred(x.devId);}else{$('selection').value='fixed';$('fixed').value=String(x.devId);update();}};$('catalog').append(b);});}
function togglePreferred(id){preferred=preferred.includes(id)?preferred.filter(x=>x!==id):[...preferred,id];update();}
function renderChips(){$('preferredChoices').replaceChildren();compatible().forEach(x=>{const b=document.createElement('button');b.type='button';b.className='chip'+(preferred.includes(x.devId)?' selected':'');b.textContent=(preferred.includes(x.devId)?(preferred.indexOf(x.devId)+1)+'. ':'')+x.devName;b.onclick=()=>togglePreferred(x.devId);$('preferredChoices').append(b);});}
function renderDrafts(){$('draftList').replaceChildren();if(!drafts.length){const e=document.createElement('div');e.className='empty';e.textContent='还没有计划。先选择时间和位置，生成你的第一个计划。';$('draftList').append(e);return;}drafts.forEach(p=>{const c=document.createElement('article');c.className='card draft';const info=document.createElement('div');const title=document.createElement('h3');title.textContent=selectionText(p);const detail=document.createElement('p');detail.textContent=(p.party_size||1)+' 人 · '+modeText(p)+' · '+p.start+'–'+p.end;const tag=document.createElement('span');tag.className='tag';tag.textContent=p.enabled?'计划设为启用 · 云端保存状态请到 GitHub 确认':'停用的草稿 · 不提交预约';info.append(title,detail,tag);const actions=document.createElement('div');actions.className='draft-actions';const a=document.createElement('a');a.className='primary';a.href=repo?newPlanUrl(p):'#connection';a.target=repo?'_blank':'_self';a.rel='noopener';a.textContent=repo?'打开 GitHub 保存':'先设置仓库地址';const d=document.createElement('button');d.className='secondary';d.textContent='下载计划';d.onclick=()=>download(p);const manage=document.createElement('a');manage.className='secondary';manage.href=repo+'/blob/main/plans/'+p.id+'.json';manage.target='_blank';manage.rel='noopener';manage.textContent='查看云端文件';const remove=document.createElement('button');remove.className='secondary';remove.textContent='删除本机草稿';remove.onclick=()=>{if(confirm('这只删除本机草稿，不会停用 GitHub 中的计划。继续删除草稿？')){drafts=drafts.filter(x=>x.id!==p.id);saveLocal();renderDrafts();}};if(p.version===2){actions.append(a);if(repo)actions.append(manage);}else tag.textContent='旧版草稿 · 请重新生成云端计划';actions.append(d,remove);c.append(info,actions);$('draftList').append(c);});}
compatible().forEach(x=>{const o=document.createElement('option');o.value=String(x.devId);o.textContent=x.devName+'（'+(x.minUser===x.maxUser?x.minUser:x.minUser+'–'+x.maxUser)+' 人）';o.disabled=!compatible().some(c=>c.devId===x.devId);$('fixed').append(o);});$('fixed').value=String(compatible()[0].devId);
if($('date').value<=shanghaiDay())$('date').value=dayPlus(shanghaiDay(),3);$('date').min=dayPlus(shanghaiDay(),3);
$('planForm').addEventListener('input',update);$('planForm').addEventListener('change',update);
$('planForm').onsubmit=e=>{e.preventDefault();const error=validation();if(error){$('error').textContent=error;return;}pending=readPlan();$('reviewText').textContent='使用人数：'+pending.party_size+' 人\n区域：大学城校区 · 一楼学习共享空间\n位置：'+selectionText(pending)+'\n使用日期：'+modeText(pending)+'\n使用时段：'+pending.start+'–'+pending.end+'\n模式：'+(pending.enabled?'启用真实预约计划':'停用草稿')+'\n讨论主题：'+pending.subject+'\n计划执行：北京时间 07:12（实际启动可能延迟）';$('reviewWarning').textContent=pending.enabled?'保存到 GitHub 后，这个计划将授权云端在开放后提交一个真实预约；仓库总开关还需开启。不会保证抢到空位，请按学校要求到馆签到。':'这个草稿不会提交预约。你可以先保存并运行云端模拟检查。';$('confirmDialog').showModal();};
$('confirmDialog').addEventListener('close',()=>{if($('confirmDialog').returnValue!=='confirm'||!pending)return;drafts.unshift(pending);saveLocal();renderDrafts();$('drafts').scrollIntoView({behavior:'smooth'});toast('已保存本机草稿。请点击“打开 GitHub 保存”完成云端保存。');pending=null;});renderDrafts();update();

$('connectionForm').addEventListener('submit', event => {
  event.preventDefault();
  if (!connect($('repoAddress').value)) {
    $('connectionStatus').textContent = '请输入 GitHub 仓库的网址，例如 https://github.com/用户名/仓库名。';
  }
});
const initialRepo = new URLSearchParams(location.hash.slice(1)).get('repo');
if (initialRepo && connect(initialRepo)) {
  history.replaceState(null, '', location.pathname + location.search);
} else {
  displayConnection();
}
