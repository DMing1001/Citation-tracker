/* ============================================================
   横纵项目台账 · app.js
   纯前端 / localStorage / JSON 备份 — 无外链、无云同步、无网络请求
   真实数据只存于本机浏览器，源码仅含打星演示数据
   ============================================================ */
'use strict';

/* ---------------- 常量：类型 / 状态流水线 / 表单字段 ---------------- */

const LS_KEY = 'project-ledger.v1';
const DEMO_SEED_REV = 1;

const ROLE_V = ['主持', '副主持', '课题负责人', '子课题负责人', '任务负责人', '骨干', '参与'];
const ROLE_H = ['项目负责人', '技术负责', '骨干', '参与'];

const V_CATS = ['国家重点研发计划', '国家自然科学基金', '国家社会科学基金', '省重点研发计划',
                '省部级基金', '厅局级项目', '校级项目', '人才项目', '其他纵向'];
const H_CATS = ['委托开发', '技术咨询', '防洪评价', '生产项目', '技术服务', '科技合作', '其他横向'];

const ROWCOLS = {
  milestones: [
    {k:'name',   l:'节点',   w:'36%'},
    {k:'date',   l:'日期',   w:'24%', t:'date'},
    {k:'status', l:'状态',   w:'30%', t:'select', opts:['未开始','准备中','已完成','延期']},
    {k:'note',   l:'备注',   w:'10%'}
  ],
  deliverables: [
    {k:'name',       l:'交付物', w:'30%'},
    {k:'kind',       l:'类型',   w:'14%', t:'select', opts:['报告','评价书','图纸','软件','模型','数据','其他']},
    {k:'planDate',   l:'计划日', w:'16%', t:'date'},
    {k:'actualDate', l:'实交日', w:'16%', t:'date'},
    {k:'status',     l:'状态',   w:'16%', t:'select', opts:['未开始','准备中','已完成','延期']}
  ],
  flows: [
    {k:'date',   l:'日期',   w:'18%', t:'date'},
    {k:'kind',   l:'类型',   w:'16%', t:'select', opts:['拨款','到账','支出','外委','其他']},
    {k:'amount', l:'金额（万元）', w:'20%', t:'number'},
    {k:'note',   l:'摘要 / 备注', w:'38%'}
  ],
  materials: [
    {k:'name', l:'资料名称',    w:'36%'},
    {k:'url',  l:'链接 / 路径', w:'52%'}
  ]
};

/* 成果登记（独立于 Research Hub，手动维护） */
const OUTPUT_KINDS = {
  '论文': ['构思','写作中','已投稿','录用','见刊'],
  '专利': ['交底书','撰写中','已提交','已授权'],
  '软著': ['开发中','材料准备','已登记'],
  '报告': ['编写中','已提交','已验收'],
  '获奖': ['申报中','已获奖'],
  '其他': ['进行中','已完成']
};
const OUTPUT_DONE = {'论文':['见刊'],'专利':['已授权'],'软著':['已登记'],'报告':['已验收'],'获奖':['已获奖'],'其他':['已完成']};

const TYPES = {
  vertical: {
    label:'纵向项目', en:'VERTICAL', unit:'项', idx:'02',
    statuses:[
      {k:'drafting',  n:'申报准备'},
      {k:'submitted', n:'已申报'},
      {k:'awarded',   n:'已立项'},
      {k:'running',   n:'执行中'},
      {k:'accepting', n:'结题验收'},
      {k:'archived',  n:'已归档', done:true}
    ],
    fields:[
      {k:'title',        l:'项目名称',        t:'text', req:1, full:1, sec:'base'},
      {k:'shortName',    l:'简称',            t:'text', sec:'base'},
      {k:'category',     l:'类别',            t:'select', opts:V_CATS, sec:'base'},
      {k:'tags',         l:'研究方向标签',     t:'text', full:1, hint:'逗号分隔，例：水沙调控, 淤地坝优化', sec:'base'},
      {k:'planName',     l:'所属计划 / 专项',  t:'text', full:1, sec:'base'},
      {k:'grantNo',      l:'批准号 / 项目编号', t:'text', sec:'base'},
      {k:'taskLevel',    l:'层级',            t:'select', opts:['项目','课题','子课题','任务'], sec:'base'},
      {k:'fundingSource',l:'资助来源 / 立项单位', t:'text', full:1, sec:'base'},
      {k:'role',         l:'本人角色',        t:'select', opts:ROLE_V, sec:'base'},
      {k:'leader',       l:'项目负责人',       t:'text', sec:'base'},
      {k:'members',      l:'参与人',          t:'text', full:1, sec:'base'},
      {k:'org',          l:'承担单位',        t:'text', full:1, sec:'base'},
      {k:'startDate',    l:'开始日期',        t:'date', sec:'time'},
      {k:'endDate',      l:'结束日期',        t:'date', sec:'time'},
      {k:'progress',     l:'进度 %',          t:'number', sec:'time'},
      {k:'nextAction',   l:'下一步',          t:'text', full:1, hint:'例：补齐中期报告 / 联系财务拨款', sec:'time'},
      {k:'planDate',     l:'计划完成日',       t:'date', sec:'time'},
      {k:'totalBudget',  l:'批文经费（万元）', t:'number', step:'0.01', sec:'budget'},
      {k:'arrived',      l:'已拨款（万元）',   t:'number', step:'0.01', sec:'budget'},
      {k:'spent',        l:'已支出（万元）',   t:'number', step:'0.01', sec:'budget'},
      {k:'flows',        l:'收支流水',        t:'rows', full:1, hint:'逐笔记录拨款 / 到账 / 支出，汇总数字以上方三个字段为准', sec:'budget'},
      {k:'milestones',   l:'关键节点',        t:'rows', full:1, sec:'extra'},
      {k:'deliverables', l:'交付物',          t:'rows', full:1, sec:'extra'},
      {k:'materials',    l:'相关资料（批文 / 任务书 / 报告）', t:'rows', full:1, sec:'extra'},
      {k:'note',         l:'备注',            t:'textarea', full:1, sec:'extra'}
    ]
  },

  horizontal: {
    label:'横向项目', en:'HORIZONTAL', unit:'项', idx:'03',
    statuses:[
      {k:'lead',       n:'线索洽谈'},
      {k:'quoted',     n:'已报价'},
      {k:'signed',     n:'已签约'},
      {k:'running',    n:'执行中'},
      {k:'delivering', n:'待验收'},
      {k:'settled',    n:'已结项', done:true}
    ],
    fields:[
      {k:'title',        l:'项目名称',        t:'text', req:1, full:1, sec:'base'},
      {k:'shortName',    l:'简称',            t:'text', sec:'base'},
      {k:'category',     l:'类别',            t:'select', opts:H_CATS, sec:'base'},
      {k:'tags',         l:'研究方向标签',     t:'text', full:1, hint:'逗号分隔，例：防洪评价, 桥梁水文', sec:'base'},
      {k:'contractNo',   l:'合同号',          t:'text', sec:'base'},
      {k:'client',       l:'委托单位',        t:'text', full:1, sec:'base'},
      {k:'clientType',   l:'甲方类型',        t:'select', opts:['政府部门','设计院','企业','高校院所','其他'], sec:'base'},
      {k:'invoiceStatus',l:'开票状态',        t:'select', opts:['未开票','部分开票','已开票'], sec:'base'},
      {k:'role',         l:'本人角色',        t:'select', opts:ROLE_H, sec:'base'},
      {k:'leader',       l:'项目负责人',       t:'text', sec:'base'},
      {k:'members',      l:'参与人',          t:'text', full:1, sec:'base'},
      {k:'org',          l:'承担单位',        t:'text', full:1, sec:'base'},
      {k:'signDate',     l:'签约日期',        t:'date', sec:'time'},
      {k:'startDate',    l:'开始日期',        t:'date', sec:'time'},
      {k:'endDate',      l:'结束日期',        t:'date', sec:'time'},
      {k:'acceptDate',   l:'验收日期',        t:'date', sec:'time'},
      {k:'progress',     l:'进度 %',          t:'number', sec:'time'},
      {k:'nextAction',   l:'下一步',          t:'text', full:1, hint:'例：提交报告初稿 / 约评审会 / 催尾款', sec:'time'},
      {k:'planDate',     l:'计划完成日',       t:'date', sec:'time'},
      {k:'totalBudget',  l:'合同额（万元）',   t:'number', step:'0.01', sec:'budget'},
      {k:'arrived',      l:'已到账（万元）',   t:'number', step:'0.01', sec:'budget'},
      {k:'spent',        l:'已支出 / 成本（万元）', t:'number', step:'0.01', sec:'budget'},
      {k:'flows',        l:'收支流水',        t:'rows', full:1, hint:'逐笔记录到账 / 支出，汇总数字以上方三个字段为准', sec:'budget'},
      {k:'milestones',   l:'关键节点',        t:'rows', full:1, sec:'extra'},
      {k:'deliverables', l:'交付物',          t:'rows', full:1, sec:'extra'},
      {k:'materials',    l:'相关资料（合同 / 报告 / 发票）', t:'rows', full:1, sec:'extra'},
      {k:'note',         l:'备注',            t:'textarea', full:1, sec:'extra'}
    ]
  }
};

const DONE_KEYS = { vertical:['archived'], horizontal:['settled'] };

const SEC_TITLES = { base:'基本信息', time:'时间与进度', budget:'经费 · 收支流水', extra:'节点 · 交付物 · 资料 · 备注' };

/* ---------------- 数据层 ---------------- */

let DB = null;

function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function today(){ return new Date().toISOString().slice(0,10); }
function dayOffset(n){
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0,10);
}

function blank(){
  return { version:1, items:[], outputs:[], deadlines:[], activity:[], seedDone:false, seedRev:DEMO_SEED_REV };
}

function loadDB(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(raw){ DB = JSON.parse(raw); }
  }catch(e){ console.warn('读取本地数据失败', e); }
  if(!DB || typeof DB !== 'object') DB = blank();
  DB.items     = Array.isArray(DB.items)     ? DB.items     : [];
  DB.outputs   = Array.isArray(DB.outputs)   ? DB.outputs   : [];
  DB.deadlines = Array.isArray(DB.deadlines) ? DB.deadlines : [];
  DB.activity  = Array.isArray(DB.activity)  ? DB.activity  : [];
  if(!DB.seedDone){ seed(); DB.seedDone = true; DB.seedRev = DEMO_SEED_REV; }
  save();
}

function save(){
  try{ localStorage.setItem(LS_KEY, JSON.stringify(DB)); }
  catch(e){ toast('保存失败：' + e.message, 'warn'); }
}

function logAct(text){
  DB.activity = DB.activity || [];
  DB.activity.unshift({ date: today(), text: text });
  if(DB.activity.length > 200) DB.activity.length = 200;
}

/* 演示种子：全部虚构打星，绝不含真实项目名称 / 合同号 / 金额 / 单位 */
function seed(){
  const base = { timeline:[], createdAt:today(), updatedAt:today() };
  const demo = [
    {
      id: uid(), type:'vertical', status:'running',
      title:'[演示] ****国家重点研发计划课题',
      fields:{
        title:'[演示] ****国家重点研发计划课题',
        shortName:'****课题（演示）',
        category:'国家重点研发计划',
        tags:'水沙调控, 淤地坝优化',
        planName:'****重点专项（演示）',
        grantNo:'202*****YFB*****', taskLevel:'课题',
        fundingSource:'*演示资助单位',
        role:'课题负责人', leader:'*甲', members:'*甲，*乙，*丙', org:'*演示大学',
        startDate:dayOffset(-700), endDate:dayOffset(365),
        progress:45, nextAction:'准备中期检查材料', planDate:dayOffset(90),
        totalBudget:50, arrived:30, spent:18,
        milestones:[
          {name:'开题',     date:dayOffset(-640), status:'已完成'},
          {name:'中期检查', date:dayOffset(90),  status:'未开始'},
          {name:'结题验收', date:dayOffset(365), status:'未开始'}
        ],
        flows:[
          {date:dayOffset(-680), kind:'拨款', amount:20, note:'首笔拨款（演示）'},
          {date:dayOffset(-300), kind:'拨款', amount:10, note:'第二笔拨款（演示）'},
          {date:dayOffset(-200), kind:'支出', amount:6,  note:'设备与测试费（演示）'}
        ],
        materials:[{name:'任务书（演示）.pdf', url:'demo/task-demo.pdf'}],
        note:'公开演示数据（打星脱敏）。真实项目请在本机录入，不会写入网页源码。'
      },
      timeline:[{date:'2024-03-15', text:'演示条目 · 状态「执行中」'}]
    },
    {
      id: uid(), type:'vertical', status:'accepting',
      title:'[演示] ****省自然科学基金项目',
      fields:{
        title:'[演示] ****省自然科学基金项目',
        category:'省部级基金', grantNo:'202*****A0**', taskLevel:'项目',
        tags:'水沙调控',
        fundingSource:'*演示省科技厅',
        role:'主持', leader:'*甲', members:'*甲，*乙', org:'*演示大学',
        startDate:dayOffset(-1000), endDate:dayOffset(-30),
        progress:90, nextAction:'提交结题报告', planDate:dayOffset(60),
        totalBudget:10, arrived:10, spent:8.5,
        milestones:[{name:'结题报告', date:dayOffset(60), status:'准备中'}],
        materials:[],
        note:'公开演示数据（打星脱敏）。'
      },
      timeline:[{date:today(), text:'演示条目 · 状态「结题验收」'}]
    },
    {
      id: uid(), type:'horizontal', status:'running',
      title:'[演示] ****市河道防洪评价',
      fields:{
        title:'[演示] ****市河道防洪评价',
        shortName:'****防洪评价（演示）',
        category:'防洪评价', contractNo:'HT-****-001',
        tags:'防洪评价',
        client:'*演示市水利局', clientType:'政府部门', invoiceStatus:'部分开票',
        role:'项目负责人', leader:'*甲', members:'*甲，*乙，*丙', org:'*演示大学',
        signDate:dayOffset(-180), startDate:dayOffset(-170), endDate:dayOffset(60),
        progress:60, nextAction:'完成水面线计算并出报告初稿', planDate:dayOffset(30),
        totalBudget:25, arrived:12.5, spent:6,
        milestones:[
          {name:'合同签订', date:dayOffset(-180), status:'已完成'},
          {name:'报告初稿', date:dayOffset(30),  status:'准备中'},
          {name:'评审会',   date:dayOffset(60),  status:'未开始'}
        ],
        deliverables:[
          {name:'防洪评价报告', kind:'报告', planDate:dayOffset(30), actualDate:'', status:'准备中'}
        ],
        flows:[
          {date:dayOffset(-150), kind:'到账', amount:12.5, note:'首款 50%（演示）'},
          {date:dayOffset(-120), kind:'支出', amount:4,    note:'测量与计算成本（演示）'}
        ],
        materials:[{name:'合同（演示）.pdf', url:'demo/contract-demo.pdf'}],
        note:'公开演示数据（打星脱敏）。'
      },
      timeline:[{date:today(), text:'演示条目 · 状态「执行中」'}]
    },
    {
      id: uid(), type:'horizontal', status:'settled',
      title:'[演示] ****设计院桥梁水文计算',
      fields:{
        title:'[演示] ****设计院桥梁水文计算',
        category:'技术服务', contractNo:'HT-****-002',
        tags:'桥梁水文',
        client:'*演示设计院', clientType:'设计院', invoiceStatus:'已开票',
        role:'技术负责', leader:'*甲', members:'*甲，*乙', org:'*演示大学',
        signDate:dayOffset(-430), startDate:dayOffset(-420), endDate:dayOffset(-280), acceptDate:dayOffset(-260),
        progress:100, nextAction:'', planDate:'',
        totalBudget:8, arrived:8, spent:3,
        milestones:[{name:'成果验收', date:dayOffset(-260), status:'已完成'}],
        materials:[],
        note:'公开演示数据（打星脱敏）。'
      },
      timeline:[{date:dayOffset(-260), text:'演示条目 · 状态「已结项」'}]
    }
  ];
  demo.forEach(function(o){ DB.items.push(Object.assign({}, base, o)); });

  DB.deadlines.push({
    id: uid(), title:'[演示] ****中期检查材料提交', date:dayOffset(90),
    note:'演示节点', itemId: DB.items[0] ? DB.items[0].id : '', done:false
  });
  DB.deadlines.push({
    id: uid(), title:'[演示] ****防洪评价报告初稿', date:dayOffset(30),
    note:'演示节点', itemId: DB.items[2] ? DB.items[2].id : '', done:false
  });

  /* 演示成果（打星虚构，关联演示项目） */
  const vId = DB.items[0] ? DB.items[0].id : '';
  const hId = DB.items[2] ? DB.items[2].id : '';
  DB.outputs = [
    { id:uid(), kind:'论文', title:'[演示] 基于****的流域多目标优化方法', status:'已投稿',
      date:dayOffset(-60), projectIds: vId ? [vId] : [], tags:'水沙调控', note:'公开演示数据（打星脱敏）',
      createdAt:today(), updatedAt:today() },
    { id:uid(), kind:'专利', title:'[演示] 一种****分级规划方法', status:'已授权',
      date:dayOffset(-200), projectIds: vId ? [vId] : [], tags:'水沙调控', note:'公开演示数据（打星脱敏）',
      createdAt:today(), updatedAt:today() },
    { id:uid(), kind:'报告', title:'[演示] ****河道防洪评价报告', status:'已提交',
      date:dayOffset(-10), projectIds: hId ? [hId] : [], tags:'防洪评价', note:'公开演示数据（打星脱敏）',
      createdAt:today(), updatedAt:today() }
  ];

  logAct('已加载公开演示数据（虚构打星，不含真实项目信息）');
}

/* ---------------- 工具函数 ---------------- */

const $  = function(s,r){ return (r||document).querySelector(s); };
const $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

function esc(v){
  return String(v==null?'':v).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function nl(v){ return esc(v).replace(/\n/g,'<br>'); }

const TOAST_ICON = {
  check: '<svg class="ti" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 8l4 4 8-9"/></svg>',
  help:  '<svg class="ti" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="6"/><path d="M6.3 6.2A1.8 1.8 0 0 1 9.7 7c0 1.2-1.7 1.4-1.7 2.5M8 12h.01"/></svg>',
  back:  '<svg class="ti" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 8a5 5 0 1 0 2-4M3 2v3h3"/></svg>',
  warn:  '<svg class="ti" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 2l6 11H2L8 2zM8 6v4M8 12h.01"/></svg>'
};

function toast(msg, icon){
  const t = $('#toast');
  t.innerHTML = (TOAST_ICON[icon] || TOAST_ICON.check) + '<span>' + esc(msg) + '</span>';
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(function(){ t.classList.remove('show'); }, 2200);
}

function copyText(txt){
  if(navigator.clipboard && window.isSecureContext){
    navigator.clipboard.writeText(txt).then(function(){ toast('已复制到剪贴板', 'check'); },
                                            function(){ legacyCopy(txt); });
  } else legacyCopy(txt);
}
function legacyCopy(txt){
  const ta = document.createElement('textarea');
  ta.value = txt; ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); toast('已复制到剪贴板', 'check'); }
  catch(e){ toast('复制失败，请手动选择', 'warn'); }
  document.body.removeChild(ta);
}
function downloadFile(name, content, mime){
  const blob = new Blob([content], {type: mime || 'text/plain;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
}

function stDef(type, key){
  const arr = TYPES[type].statuses;
  for(let i=0;i<arr.length;i++) if(arr[i].k===key) return {def:arr[i], i:i, n:arr.length};
  return {def:{k:key,n:key||'未设置'}, i:0, n:arr.length};
}
function isDone(type, key){ return (DONE_KEYS[type]||[]).indexOf(key) >= 0; }
function progressPct(type, key){
  const s = stDef(type, key);
  return Math.round((s.i + 1) / s.n * 100);
}
function daysBetween(a, b){
  return Math.round((new Date(b+'T00:00:00') - new Date(a+'T00:00:00')) / 86400000);
}
function fmtWan(v){
  if(v===null || v===undefined || v==='') return '—';
  const n = Number(v);
  if(isNaN(n)) return '—';
  return (Math.round(n*100)/100).toLocaleString('zh-CN') + ' 万';
}

/* 研究方向标签 / 经费执行率 */
function splitTags(v){
  return String(v||'').split(/[,，、;；]/).map(function(s){ return s.trim(); }).filter(Boolean);
}
function tagsHTML(v){
  const arr = splitTags(v);
  if(!arr.length) return '';
  return arr.map(function(t){ return '<span class="tag mute" style="margin-right:4px">' + esc(t) + '</span>'; }).join('');
}
function budgetRate(it){
  const f = it.fields || {};
  const total = Number(f.totalBudget) || 0;
  const spent = Number(f.spent) || 0;
  return total > 0 ? spent / total : null;
}
const LEAD_ROLES = ['主持','项目负责人','课题负责人','子课题负责人','任务负责人','技术负责'];
function isLeadRole(role){ return LEAD_ROLES.indexOf(role) >= 0; }

function trackHTML(type, statusKey){
  const arr = TYPES[type].statuses;
  const cur = stDef(type, statusKey);
  const chain = arr.map(function(s){ return s.n; }).join(' → ');
  let segs = '';
  arr.forEach(function(s, i){
    let cls = '';
    if(i < cur.i) cls = s.done ? ' past done-final' : ' past';
    else if(i === cur.i) cls = ' cur' + (s.done ? ' done-final' : '');
    segs += '<i class="' + cls.trim() + '"></i>';
  });
  return '<div class="pstep" title="' + esc(chain) + '">' +
         '<div class="pseg" aria-label="阶段进度">' + segs + '</div>' +
         '<div class="pcap"><b>' + esc(cur.def.n) + '</b><span>' + (cur.i+1) + '/' + cur.n + '</span></div>' +
         '</div>';
}

function itemDueInfo(it){
  const list = (DB.deadlines || []).filter(function(d){ return d.itemId === it.id && !d.done; });
  if(!list.length) return null;
  list.sort(function(a,b){ return a.date < b.date ? -1 : 1; });
  const d = list[0];
  const left = daysBetween(today(), d.date);
  return { d: d, left: left, near: left >= 0 && left <= 14 };
}

/* ---------------- 视图切换 ---------------- */

function renderHeroBg(){
  const unit = 'LEDGER · ';
  let txt = ''; for(let i=0;i<18;i++) txt += unit;
  let h = '';
  for(let i=0;i<2;i++){
    h += '<div class="mq"><span>' + txt + txt + '</span></div>';
  }
  $('#heroBg').innerHTML = h;
}

const VIEW_TITLES = {
  dash:'总览', vertical:'纵向项目', horizontal:'横向项目',
  nodes:'节点日历', finance:'经费台账', outputs:'成果关联', report:'汇报导出'
};

function showView(name){
  const views = ['dash','vertical','horizontal','nodes','finance','outputs','report'];
  if(views.indexOf(name) < 0) name = 'dash';
  $$('.view').forEach(function(v){ v.classList.toggle('on', v.getAttribute('data-view') === name); });
  $$('.view-hero').forEach(function(v){ v.classList.toggle('on', v.getAttribute('data-view') === name); });
  $$('.nav-links a').forEach(function(a){
    a.classList.toggle('on', a.getAttribute('data-view') === name);
  });
  $('#drawer').classList.remove('open');
  if(history.replaceState) history.replaceState(null, '', '#' + name);
  updatePrintHead(name);
  window.scrollTo(0, 0);
}

function updatePrintHead(viewName){
  const el = $('#printHead');
  if(!el) return;
  el.textContent = '横纵项目台账 · ' + (VIEW_TITLES[viewName]||'') + ' · ' + today() + ' · 本地数据打印，仅供个人使用';
}

function jumpTo(view){ showView(view); }

/* ---------------- 渲染：总览 ---------------- */

function renderStats(){
  const vArr = DB.items.filter(function(x){ return x.type==='vertical'; });
  const hArr = DB.items.filter(function(x){ return x.type==='horizontal'; });
  const active = DB.items.filter(function(x){ return !isDone(x.type, x.status); });
  const done   = DB.items.filter(function(x){ return isDone(x.type, x.status); });
  const sum = function(arr, k){
    return arr.reduce(function(s,x){ const n = Number((x.fields||{})[k]); return s + (isNaN(n)?0:n); }, 0);
  };
  const totalAll = sum(DB.items, 'totalBudget');
  const arrivedAll = sum(DB.items, 'arrived');

  const cards = [
    {n: vArr.length, unit:'项', l:'纵向项目', p:'在研 ' + vArr.filter(function(x){return !isDone('vertical',x.status);}).length, view:'vertical'},
    {n: hArr.length, unit:'项', l:'横向项目', p:'在研 ' + hArr.filter(function(x){return !isDone('horizontal',x.status);}).length, view:'horizontal'},
    {n: active.length, unit:'项', l:'在研合计', p:'已结项 ' + done.length, view:'dash'},
    {n: DB.deadlines.filter(function(d){ return !d.done; }).length, unit:'个', l:'待办节点', p:'含项目内节点', view:'nodes'},
    {n: (Math.round(totalAll*100)/100).toLocaleString('zh-CN'), unit:'万元', l:'合同 / 批文总额', p:'已到账 ' + fmtWan(arrivedAll), view:'finance'},
    {n: totalAll > 0 ? Math.round(arrivedAll/totalAll*100) : '—', unit: totalAll > 0 ? '%' : '', l:'到账率', p:'按全部项目计', view:'finance'}
  ];
  $('#stats').innerHTML = cards.map(function(c){
    return '<div class="stat" data-act="jump" data-view="' + c.view + '" role="button" tabindex="0">' +
           '<div class="n">' + esc(c.n) + (c.unit ? '<small>' + c.unit + '</small>' : '') + '</div>' +
           '<div class="l">' + c.l + '</div><div class="p">' + c.p + '</div></div>';
  }).join('');
}

function renderWipList(){
  const arr = DB.items.filter(function(x){ return !isDone(x.type, x.status); })
    .sort(function(a,b){
      const da = (a.fields||{}).planDate || '9999-12-31';
      const db = (b.fields||{}).planDate || '9999-12-31';
      return da < db ? -1 : (da > db ? 1 : 0);
    });
  const box = $('#wipList');
  if(!arr.length){
    box.innerHTML = '<div class="empty"><b>暂无在办项目</b>用上方「快速录入」或进纵向 / 横向页新建' +
      '<div><button class="btn btn-primary btn-sm" data-act="edit-new" data-type="horizontal">＋ 新建横向项目</button></div></div>';
    return;
  }
  box.innerHTML = arr.slice(0, 8).map(function(it){
    const f = it.fields || {};
    const due = itemDueInfo(it);
    const s = stDef(it.type, it.status);
    const rate = budgetRate(it);
    const rateLow = rate !== null && rate < 0.6;
    return '<div class="wip-card' + (due && due.left < 0 ? ' overdue' : '') + '">' +
      '<div class="top"><span class="kind">' + TYPES[it.type].label + '</span>' +
      '<span class="nm">' + esc(it.title) + '</span>' + statusTag(it) + '</div>' +
      (f.nextAction ? '<div class="next"><b>下一步</b>' + esc(f.nextAction) + '</div>' : '') +
      '<div class="meta">' +
        (f.planDate ? '<span>计划完成 ' + esc(f.planDate) + '</span>' : '') +
        (due ? '<span class="' + (due.near ? 'due-near' : '') + '">节点 ' + esc(due.d.date) +
               (due.left < 0 ? ' · 已过期' : (due.left <= 14 ? ' · 还有 ' + due.left + ' 天' : '')) + '</span>' : '') +
        '<span>进度 ' + (f.progress===undefined||f.progress==='' ? '—' : esc(f.progress) + '%') + '</span>' +
        (rate !== null ? '<span class="' + (rateLow ? 'due-near' : '') + '">经费执行率 ' + Math.round(rate*100) + '%' + (rateLow ? ' · 偏低' : '') + '</span>' : '') +
      '</div>' +
      trackHTML(it.type, it.status) +
      '<div class="acts">' +
        '<button class="btn btn-ghost btn-sm" data-act="edit" data-type="' + it.type + '" data-id="' + it.id + '">编辑</button>' +
        (s.i < s.n-1 ? '<button class="btn btn-primary btn-sm" data-act="advance" data-id="' + it.id + '">推进 → ' + esc(TYPES[it.type].statuses[s.i+1].n) + '</button>' : '') +
      '</div></div>';
  }).join('');
}

function renderDeadlines(){
  const list = (DB.deadlines||[]).filter(function(d){ return !d.done; })
    .sort(function(a,b){ return a.date < b.date ? -1 : 1; })
    .slice(0, 6);
  const box = $('#deadlines');
  if(!list.length){
    box.innerHTML = '<div class="empty" style="border:none;padding:24px 0"><b>暂无待办节点</b>添加截稿日、检查会、回款日等</div>';
    return;
  }
  box.innerHTML = list.map(function(d){
    const left = daysBetween(today(), d.date);
    const cls = left < 0 ? 'over' : (left <= 7 ? 'urgent' : '');
    return '<div class="dl ' + cls + '">' +
      '<div class="d">' + (left < 0 ? '过期' : left) + (left >= 0 ? '<small>天</small>' : '') + '</div>' +
      '<div class="info"><b>' + esc(d.title) + '</b><span>' + esc(d.date) + (d.note ? ' · ' + esc(d.note) : '') + '</span></div>' +
      '<div class="acts">' +
        '<button class="btn btn-ghost btn-sm" data-act="deadline-edit" data-id="' + d.id + '">编辑</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="deadline-done" data-id="' + d.id + '">完成</button>' +
      '</div></div>';
  }).join('');
}

function renderActivity(){
  const list = (DB.activity||[]).slice(0, 8);
  const box = $('#activity');
  if(!list.length){
    box.innerHTML = '<div class="empty" style="border:none;padding:24px 0"><b>暂无动态</b>推进状态、编辑条目后会记录在这里</div>';
    return;
  }
  box.innerHTML = '<ul class="tl">' + list.map(function(t){
    return '<li><time>' + esc(t.date) + '</time>' + esc(t.text) + '</li>';
  }).join('') + '</ul>';
}

function renderAlert(){
  const soon = (DB.deadlines||[]).filter(function(d){
    if(d.done) return false;
    const left = daysBetween(today(), d.date);
    return left >= 0 && left <= 7;
  });
  const over = (DB.deadlines||[]).filter(function(d){
    return !d.done && daysBetween(today(), d.date) < 0;
  });
  const lowRate = DB.items.filter(function(it){
    if(isDone(it.type, it.status)) return false;
    const r = budgetRate(it);
    return r !== null && r < 0.6;
  });
  const bar = $('#alertBar');
  if(!soon.length && !over.length && !lowRate.length){ bar.style.display = 'none'; return; }
  const parts = [];
  if(soon.length) parts.push('<b>' + soon.length + '</b> 个节点 7 天内到期');
  if(over.length) parts.push('<b>' + over.length + '</b> 个节点已过期');
  if(lowRate.length) parts.push('<b>' + lowRate.length + '</b> 个项目经费执行率低于 60%');
  $('#alertText').innerHTML = '提醒 · ' + parts.join('，');
  bar.style.display = 'block';

  if(!window._notified && 'Notification' in window && Notification.permission === 'granted'){
    window._notified = true;
    try{
      new Notification('横纵项目台账', {
        body: parts.join('；') + '（打开页面查看）'
      });
    }catch(e){ /* 忽略通知失败 */ }
  }
}

function askNotify(){
  if(!('Notification' in window)){ toast('当前浏览器不支持桌面提醒', 'help'); return; }
  Notification.requestPermission().then(function(p){
    toast(p==='granted' ? '桌面提醒已开启' : '未获得提醒权限', p==='granted' ? 'check' : 'warn');
    if(p==='granted'){ window._notified = false; renderAlert(); }
  });
}
function dismissAlert(){ $('#alertBar').style.display='none'; }

/* ---------------- 渲染：列表 ---------------- */

function summaryOf(it){
  const f = it.fields || {};
  const p = [];
  const tags = splitTags(f.tags);
  if(tags.length) p.push('[' + tags.join(' · ') + ']');
  if(it.type === 'vertical'){
    if(f.category) p.push(f.category);
    if(f.grantNo) p.push('批准号 ' + f.grantNo);
    if(f.role) p.push(f.role);
    if(f.totalBudget) p.push('经费 ' + fmtWan(f.totalBudget));
  } else {
    if(f.category) p.push(f.category);
    if(f.contractNo) p.push('合同 ' + f.contractNo);
    if(f.client) p.push(f.client);
    if(f.role) p.push(f.role);
    if(f.totalBudget) p.push('合同额 ' + fmtWan(f.totalBudget));
  }
  if(f.startDate || f.endDate) p.push((f.startDate||'…') + ' ~ ' + (f.endDate||'…'));
  const ms = (f.milestones||[]);
  const doneMs = ms.filter(function(m){ return m.status === '已完成'; }).length;
  if(ms.length) p.push('节点 ' + doneMs + '/' + ms.length + ' 完成');
  const dels = (f.deliverables||[]);
  const doneDels = dels.filter(function(d){ return d.status === '已完成'; }).length;
  if(dels.length) p.push('交付物 ' + doneDels + '/' + dels.length);
  const outN = (DB.outputs||[]).filter(function(o){ return (o.projectIds||[]).indexOf(it.id) >= 0; }).length;
  if(outN) p.push('成果 ' + outN + ' 项');
  return p.filter(Boolean).join(' · ');
}

function statusTag(it){
  const s = stDef(it.type, it.status);
  const cls = s.def.done ? 'done' : (s.def.warn ? 'warn' : (it.status ? 'solid' : 'mute'));
  return '<span class="tag ' + cls + '">' + esc(s.def.n) + '</span>';
}

function renderList(type){
  let arr = DB.items.filter(function(x){ return x.type===type; })
                    .sort(function(a,b){ return (b.updatedAt||'') < (a.updatedAt||'') ? -1 : 1; });
  const box = document.getElementById('list-' + type);
  if(!arr.length){
    box.innerHTML = '<div class="empty"><b>暂无' + TYPES[type].label + '条目</b>' +
      '开始记录你的第一条' + TYPES[type].label +
      '<div><button class="btn btn-primary btn-sm" data-act="edit-new" data-type="' + type + '">＋ 新建' + TYPES[type].label + '</button></div></div>';
    return;
  }
  let h = '';
  arr.forEach(function(it, i){
    const s = stDef(it.type, it.status);
    const open = window._open === it.id;
    const due = itemDueInfo(it);
    h += '<div class="row' + (open ? ' detail-open' : '') + '" data-id="' + it.id + '">' +
      '<div class="no">' + String(i+1).padStart(2,'0') + '</div>' +
      '<div class="main">' +
        '<div class="title row-open" data-act="toggle" data-id="' + it.id + '">' + esc(it.title) + '</div>' +
        (summaryOf(it) ? '<div class="desc">' + esc(summaryOf(it)) + '</div>' : '') +
        (due ? '<div class="due-chip' + (due.near ? ' near' : '') + '">节点 ' + esc(due.d.date) +
               (due.left < 0 ? ' · 已过期' : (due.near ? ' · 还有 ' + due.left + ' 天' : '')) + '</div>' : '') +
        trackHTML(it.type, it.status) +
        '<div class="acts">' +
          '<button class="btn btn-ghost btn-sm" data-act="toggle" data-id="' + it.id + '">' + (open ? '收起' : '详情') + '</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="edit" data-type="' + type + '" data-id="' + it.id + '">编辑</button>' +
          (s.i > 0 ? '<button class="btn btn-ghost btn-sm" data-act="back" data-id="' + it.id + '">← ' + esc(TYPES[type].statuses[s.i-1].n) + '</button>' : '') +
          (s.i < s.n-1 ? '<button class="btn btn-primary btn-sm" data-act="advance" data-id="' + it.id + '">推进 → ' + esc(TYPES[type].statuses[s.i+1].n) + '</button>' : '') +
          '<button class="btn btn-danger btn-sm" data-act="del" data-id="' + it.id + '">删除</button>' +
        '</div>' +
      '</div>' +
      '<div class="side">' + statusTag(it) +
        '<div class="stg">' + (s.i+1) + ' / ' + s.n + '</div>' +
      '</div></div>';
    if(open) h += detailHTML(it);
  });
  box.innerHTML = h;
}

function detailHTML(it){
  const f = it.fields || {};
  let kv = '';
  (TYPES[it.type].fields).forEach(function(fd){
    if(fd.t==='rows') return;
    const v = f[fd.k];
    if(v===undefined || v===null || v==='') return;
    let shown = (fd.t==='textarea') ? nl(v) : esc(v);
    if(fd.k==='totalBudget' || fd.k==='arrived' || fd.k==='spent') shown = esc(fmtWan(v));
    kv += '<div><b>' + esc(fd.l) + '</b>' + shown + '</div>';
  });

  let tables = '';
  const TBL_LABELS = { milestones:'关键节点', deliverables:'交付物', flows:'收支流水', materials:'相关资料' };
  ['milestones','deliverables','flows','materials'].forEach(function(k){
    const rows = f[k]; const cols = ROWCOLS[k];
    if(!rows || !rows.length) return;
    tables += '<h4>' + TBL_LABELS[k] + '</h4>';
    tables += '<table class="mini"><tr>' + cols.map(function(c){ return '<th>'+esc(c.l)+'</th>'; }).join('') + '</tr>';
    rows.forEach(function(r){
      tables += '<tr>' + cols.map(function(c){
        const v = r[c.k];
        if(k==='materials' && c.k==='url' && v){
          const safe = String(v).replace(/"/g,'&quot;');
          const isHttp = /^https?:/i.test(String(v));
          return '<td>' + (isHttp
            ? '<a href="' + safe + '" target="_blank" rel="noopener noreferrer">' + esc(v) + '</a>'
            : esc(v)) + '</td>';
        }
        return '<td>' + esc(v||'—') + '</td>';
      }).join('') + '</tr>';
    });
    tables += '</table>';
  });

  /* 关联成果 */
  const linked = (DB.outputs||[]).filter(function(o){ return (o.projectIds||[]).indexOf(it.id) >= 0; });
  if(linked.length){
    tables += '<h4>关联成果</h4><table class="mini"><tr><th>类型</th><th>名称</th><th>状态</th><th>日期</th></tr>';
    linked.forEach(function(o){
      tables += '<tr><td>' + esc(o.kind||'—') + '</td><td>' + esc(o.title||'—') + '</td><td>' + esc(o.status||'—') + '</td><td>' + esc(o.date||'—') + '</td></tr>';
    });
    tables += '</table>';
  }

  const tl = (it.timeline||[]).slice().reverse().map(function(t){
    return '<li><time>' + esc(t.date) + '</time>' + esc(t.text) + '</li>';
  }).join('');

  return '<div class="detail">' +
    (kv ? '<h4>基本信息</h4><div class="kv">' + kv + '</div>' : '') +
    tables +
    (tl ? '<h4>时间线</h4><ul class="tl">' + tl + '</ul>' : '') +
  '</div>';
}

function toggleOpen(id){ window._open = (window._open===id ? null : id); renderAll(); }

function advance(id){
  const it = DB.items.filter(function(x){ return x.id===id; })[0];
  if(!it) return;
  const s = stDef(it.type, it.status);
  if(s.i >= s.n-1){ toast('已是最终阶段', 'help'); return; }
  const next = TYPES[it.type].statuses[s.i+1];
  setStatus(it, next);
  logAct(it.title + ' — 推进到「' + next.n + '」');
  save(); renderAll(); toast('已推进到「' + next.n + '」', 'check');
}

function backOff(id){
  const it = DB.items.filter(function(x){ return x.id===id; })[0];
  if(!it) return;
  const s = stDef(it.type, it.status);
  if(s.i <= 0){ toast('已经在起始阶段', 'help'); return; }
  const prev = TYPES[it.type].statuses[s.i-1];
  setStatus(it, prev);
  logAct(it.title + ' — 撤回到「' + prev.n + '」');
  save(); renderAll(); toast('已撤回到「' + prev.n + '」', 'back');
}

function setStatus(it, stDefObj){
  const old = stDef(it.type, it.status).def.n;
  it.status = stDefObj.k;
  it.updatedAt = today();
  it.timeline = it.timeline || [];
  if(it.timeline.length > 80) it.timeline = it.timeline.slice(-80);
  it.timeline.push({date:today(), text:'状态「' + old + '」→「' + stDefObj.n + '」'});
  syncDeadlines(it);
}

function syncDeadlines(it){
  if(!isDone(it.type, it.status)) return;
  DB.deadlines.forEach(function(d){ if(d.itemId === it.id) d.done = true; });
}

function delItem(id){
  const it = DB.items.filter(function(x){ return x.id===id; })[0];
  if(!it) return;
  if(!confirm('确定删除「' + it.title + '」？此操作不可撤销。')) return;
  DB.items = DB.items.filter(function(x){ return x.id!==id; });
  DB.deadlines = DB.deadlines.filter(function(d){ return d.itemId!==id; });
  logAct('删除条目《' + it.title + '》');
  save(); renderAll(); toast('已删除', 'check');
}

/* ---------------- 渲染：节点日历 ---------------- */

function allNodes(){
  const out = [];
  DB.items.forEach(function(it){
    ((it.fields||{}).milestones||[]).forEach(function(m){
      if(!m.date && !m.name) return;
      out.push({
        date: m.date || '', title: m.name || '（未命名节点）',
        status: m.status || '未开始', itemId: it.id, itemTitle: it.title,
        kind: 'ms', done: m.status === '已完成'
      });
    });
  });
  (DB.deadlines||[]).forEach(function(d){
    const it = DB.items.filter(function(x){ return x.id === d.itemId; })[0];
    out.push({
      date: d.date || '', title: d.title || '（未命名节点）',
      status: d.done ? '已完成' : '未开始', itemId: d.itemId || '',
      itemTitle: it ? it.title : '', kind: 'dl', id: d.id, done: !!d.done, note: d.note
    });
  });
  out.sort(function(a,b){ return (a.date||'9999') < (b.date||'9999') ? -1 : 1; });
  return out;
}

function renderNodes(){
  const mode = window._nodeFilter || 'all';
  let arr = allNodes();
  if(mode === 'open')  arr = arr.filter(function(n){ return !n.done; });
  if(mode === 'soon')  arr = arr.filter(function(n){ const l = daysBetween(today(), n.date); return !n.done && l >= 0 && l <= 14; });
  if(mode === 'over')  arr = arr.filter(function(n){ return !n.done && daysBetween(today(), n.date) < 0; });

  const box = $('#nodeList');
  if(!arr.length){
    box.innerHTML = '<div class="empty"><b>没有符合条件的节点</b>可切换筛选，或在项目里添加关键节点</div>';
    return;
  }
  box.innerHTML = arr.map(function(n){
    const left = n.date ? daysBetween(today(), n.date) : null;
    const cls = n.done ? 'over' : (left !== null && left < 0 ? 'over' : (left !== null && left <= 7 ? 'urgent' : ''));
    const dTxt = (left === null) ? '—' : (n.done ? '完成' : (left < 0 ? '过期' : left));
    return '<div class="dl ' + cls + '">' +
      '<div class="d">' + dTxt + (left !== null && left >= 0 && !n.done ? '<small>天</small>' : '') + '</div>' +
      '<div class="info"><b>' + esc(n.title) + '</b><span>' + esc(n.date || '未定日期') +
        ' · ' + esc(n.status) +
        (n.itemTitle ? ' · ' + esc(TYPES[DB.items.filter(function(x){return x.id===n.itemId;})[0] ? DB.items.filter(function(x){return x.id===n.itemId;})[0].type : 'vertical'].label) + ' / ' + esc(n.itemTitle) : '') +
        (n.note ? ' · ' + esc(n.note) : '') +
      '</span></div>' +
      '<div class="acts">' +
        (n.kind === 'dl'
          ? '<button class="btn btn-ghost btn-sm" data-act="deadline-edit" data-id="' + n.id + '">编辑</button>' +
            '<button class="btn btn-ghost btn-sm" data-act="deadline-done" data-id="' + n.id + '">' + (n.done ? '取消完成' : '完成') + '</button>'
          : '<button class="btn btn-ghost btn-sm" data-act="edit" data-type="' +
            (DB.items.filter(function(x){return x.id===n.itemId;})[0]||{}).type +
            '" data-id="' + n.itemId + '">打开项目</button>') +
      '</div></div>';
  }).join('');
}

/* ---------------- 渲染：经费台账 ---------------- */

function renderFinance(){
  const mode = window._finFilter || 'all';
  const view = window._finView || 'sum';
  let arr = DB.items.slice();
  if(mode === 'vertical')   arr = arr.filter(function(x){ return x.type==='vertical'; });
  if(mode === 'horizontal') arr = arr.filter(function(x){ return x.type==='horizontal'; });
  if(mode === 'active')     arr = arr.filter(function(x){ return !isDone(x.type, x.status); });

  const n = function(v){ const x = Number(v); return isNaN(x) ? 0 : x; };
  const tbl = $('#finTbl');
  if(!tbl) return;

  /* ---------- 流水视图 ---------- */
  if(view === 'flow'){
    const flows = [];
    arr.forEach(function(it){
      ((it.fields||{}).flows||[]).forEach(function(fl){
        flows.push({ date: fl.date||'', kind: fl.kind||'', amount: n(fl.amount), note: fl.note||'', item: it });
      });
    });
    flows.sort(function(a,b){ return (a.date||'9999') < (b.date||'9999') ? 1 : -1; });
    const sumKind = function(k){ return flows.filter(function(f){ return f.kind===k; }).reduce(function(s,f){ return s+f.amount; }, 0); };

    const rows = flows.map(function(f){
      return '<tr data-act="edit" data-type="' + f.item.type + '" data-id="' + f.item.id + '" style="cursor:pointer">' +
        '<td style="white-space:nowrap">' + esc(f.date||'—') + '</td>' +
        '<td><b style="color:var(--t-1)">' + esc(f.item.title) + '</b><br>' +
          '<span style="font-size:12px;color:var(--t-5)">' + esc(TYPES[f.item.type].label) + '</span></td>' +
        '<td>' + esc(f.kind||'—') + '</td>' +
        '<td>' + esc(f.note||'—') + '</td>' +
        '<td class="num">' + fmtWan(f.amount) + '</td>' +
      '</tr>';
    }).join('');

    tbl.innerHTML =
      '<thead><tr><th>日期</th><th>项目</th><th>类型</th><th>摘要 / 备注</th><th class="num">金额</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="5" style="color:var(--t-5);padding:32px 0">暂无流水，可在项目编辑里「经费 · 收支流水」添加</td></tr>') + '</tbody>' +
      '<tfoot><tr><td colspan="4">流水合计 · 拨款 ' + fmtWan(sumKind('拨款')) + ' · 到账 ' + fmtWan(sumKind('到账')) +
        ' · 支出 ' + fmtWan(sumKind('支出')) + ' · 外委 ' + fmtWan(sumKind('外委')) + ' · 其他 ' + fmtWan(sumKind('其他')) + '</td>' +
        '<td class="num">' + fmtWan(flows.reduce(function(s,f){ return s+f.amount; }, 0)) + '</td></tr></tfoot>';
    return;
  }

  /* ---------- 汇总视图（默认） ---------- */
  arr.sort(function(a,b){
    return Number((b.fields||{}).totalBudget||0) - Number((a.fields||{}).totalBudget||0);
  });

  let tTotal = 0, tArr = 0, tSpent = 0;
  const rows = arr.map(function(it){
    const f = it.fields || {};
    const total = n(f.totalBudget), arrived = n(f.arrived), spent = n(f.spent);
    tTotal += total; tArr += arrived; tSpent += spent;
    const rest = total - spent;
    const rate = total > 0 ? Math.min(100, Math.round(arrived / total * 100)) : 0;
    const exec = total > 0 ? Math.round(spent / total * 100) : null;
    const execLow = exec !== null && exec < 60 && !isDone(it.type, it.status);
    const flowN = (f.flows||[]).length;
    return '<tr data-act="edit" data-type="' + it.type + '" data-id="' + it.id + '" style="cursor:pointer"' +
        (execLow ? ' class="fin-warn"' : '') + '>' +
      '<td><b style="color:var(--t-1)">' + esc(it.title) + '</b><br>' +
        '<span style="font-size:12px;color:var(--t-5)">' + esc(TYPES[it.type].label) + ' · ' + esc(stDef(it.type, it.status).def.n) +
        (f.grantNo ? ' · ' + esc(f.grantNo) : '') + (f.contractNo ? ' · ' + esc(f.contractNo) : '') +
        (flowN ? ' · 流水 ' + flowN + ' 笔' : '') + '</span></td>' +
      '<td class="num">' + fmtWan(total) + '</td>' +
      '<td class="num">' + fmtWan(arrived) + '</td>' +
      '<td class="num">' + fmtWan(spent) + '</td>' +
      '<td class="num">' + fmtWan(rest) + '</td>' +
      '<td class="num" style="min-width:110px">' + rate + '%' +
        '<div class="bar"><i class="' + (rate >= 100 ? 'done' : '') + '" style="width:' + rate + '%"></i></div></td>' +
      '<td class="num" style="min-width:90px' + (execLow ? ';color:var(--warn);font-weight:600' : '') + '">' +
        (exec === null ? '—' : exec + '%' + (execLow ? ' ↓' : '')) + '</td>' +
    '</tr>';
  }).join('');

  const tRest = tTotal - tSpent;
  const tRate = tTotal > 0 ? Math.round(tArr / tTotal * 100) : 0;
  const tExec = tTotal > 0 ? Math.round(tSpent / tTotal * 100) : 0;

  tbl.innerHTML =
    '<thead><tr><th>项目</th><th class="num">合同额 / 批文</th><th class="num">已到账 / 已拨</th>' +
    '<th class="num">已支出</th><th class="num">结余</th><th class="num">到账率</th><th class="num">执行率</th></tr></thead>' +
    '<tbody>' + (rows || '<tr><td colspan="7" style="color:var(--t-5);padding:32px 0">暂无项目</td></tr>') + '</tbody>' +
    '<tfoot><tr><td>合计（' + arr.length + ' 项）</td>' +
      '<td class="num">' + fmtWan(tTotal) + '</td>' +
      '<td class="num">' + fmtWan(tArr) + '</td>' +
      '<td class="num">' + fmtWan(tSpent) + '</td>' +
      '<td class="num">' + fmtWan(tRest) + '</td>' +
      '<td class="num">' + tRate + '%</td>' +
      '<td class="num">' + tExec + '%</td></tr></tfoot>';
}

/* ---------------- 弹窗：条目编辑 ---------------- */

function rowsFieldHTML(f, val){
  const cols = ROWCOLS[f.k];
  let h = '<div class="field f-full"><label>' + esc(f.l) + '</label>' +
          '<table class="rows-tbl"><thead><tr>';
  cols.forEach(function(c){ h += '<th style="width:' + (c.w||'auto') + '">' + esc(c.l) + '</th>'; });
  h += '<th style="width:28px"></th></tr></thead><tbody data-rows="' + f.k + '">';
  (val||[]).forEach(function(r){ h += rowHTML(f.k, r); });
  h += '</tbody></table>' +
       '<button type="button" class="btn btn-ghost btn-sm" style="margin-top:8px" data-act="add-row" data-key="' + f.k + '">＋ 添加行</button>' +
       (f.hint ? '<div class="hint">' + esc(f.hint) + '</div>' : '') + '</div>';
  return h;
}

function rowHTML(key, r){
  const cols = ROWCOLS[key];
  let h = '<tr>';
  cols.forEach(function(c){
    const v = (r && r[c.k]) || '';
    if(c.t === 'select'){
      h += '<td><select data-c="' + c.k + '">' +
           ['<option value=""></option>'].concat(c.opts.map(function(o){
             return '<option' + (o===v?' selected':'') + '>' + esc(o) + '</option>';
           })).join('') + '</select></td>';
    } else {
      h += '<td><input data-c="' + c.k + '" type="' + (c.t||'text') + '" value="' + esc(v) + '"></td>';
    }
  });
  h += '<td><button type="button" class="x" data-act="rm-row">×</button></td></tr>';
  return h;
}

function addRow(btn, key){
  const tb = document.querySelector('[data-rows="' + key + '"]');
  tb.insertAdjacentHTML('beforeend', rowHTML(key, {}));
}

function fieldHTML(fd, v){
  if(fd.t === 'rows') return rowsFieldHTML(fd, v);
  const cls = 'field' + (fd.full ? ' f-full' : '');
  const req = fd.req ? ' <em>*</em>' : '';
  let ctrl;
  if(fd.t === 'textarea'){
    ctrl = '<textarea data-k="' + fd.k + '" rows="3">' + esc(v||'') + '</textarea>';
  } else if(fd.t === 'select'){
    ctrl = '<select data-k="' + fd.k + '">' +
      ['<option value=""></option>'].concat((fd.opts||[]).map(function(o){
        return '<option' + (o===v?' selected':'') + '>' + esc(o) + '</option>';
      })).join('') + '</select>';
  } else {
    ctrl = '<input data-k="' + fd.k + '" type="' + (fd.t||'text') + '"' +
           (fd.step ? ' step="' + fd.step + '"' : '') +
           ' value="' + esc(v==null?'':v) + '">';
  }
  return '<div class="' + cls + '"><label>' + esc(fd.l) + req + '</label>' + ctrl +
         (fd.hint ? '<div class="hint">' + esc(fd.hint) + '</div>' : '') + '</div>';
}

function closeModal(){
  $('#mask').classList.remove('open');
  document.body.style.overflow = '';
}

function readRows(key){
  const tb = document.querySelector('[data-rows="' + key + '"]');
  if(!tb) return [];
  return $$('tr', tb).map(function(tr){
    const o = {};
    $$('[data-c]', tr).forEach(function(inp){ o[inp.getAttribute('data-c')] = inp.value.trim(); });
    return o;
  }).filter(function(o){ return Object.keys(o).some(function(k){ return o[k]; }); });
}

function saveItem(type, id){
  const T = TYPES[type];
  const f = {};
  let statusVal = '', createdVal = today();

  $$('#modal [data-k]').forEach(function(inp){
    const k = inp.getAttribute('data-k');
    const v = (inp.value||'').trim();
    if(k === '__status'){ statusVal = v; return; }
    if(k === '__createdAt'){ createdVal = v || today(); return; }
    if(inp.type === 'number') f[k] = v === '' ? '' : Number(v);
    else f[k] = v;
  });
  T.fields.forEach(function(fd){ if(fd.t === 'rows') f[fd.k] = readRows(fd.k); });

  if(!f.title){ toast('请填写项目名称', 'warn'); return; }

  let it = id ? DB.items.filter(function(x){ return x.id===id; })[0] : null;
  const isNew = !it;
  if(isNew){
    it = { id:uid(), type:type, status:statusVal, fields:{}, timeline:[], createdAt:createdVal, updatedAt:today() };
    it.timeline.push({date:today(), text:'建立条目 · 状态「' + stDef(type, statusVal).def.n + '」'});
    DB.items.push(it);
  } else {
    const oldStatus = it.status;
    it.createdAt = createdVal;
    it.timeline = it.timeline || [];
    if(oldStatus !== statusVal){
      it.timeline.push({date:today(), text:'状态「' + stDef(type, oldStatus).def.n + '」→「' + stDef(type, statusVal).def.n + '」'});
    } else {
      it.timeline.push({date:today(), text:'更新条目信息'});
    }
    it.status = statusVal;
    it.updatedAt = today();
  }
  it.fields = f;
  it.title = f.title;
  it.updatedAt = today();
  syncDeadlines(it);
  logAct((isNew ? '新建' : '更新') + '条目《' + f.title + '》');

  save(); closeModal(); renderAll();
  showView(type);
  toast(isNew ? '已新建「' + f.title + '」' : '已保存', 'check');
}

function openEditor(type, id){
  const it = id ? DB.items.filter(function(x){ return x.id===id; })[0] : null;
  const T = TYPES[type];
  const f = it ? (it.fields||{}) : {};
  let h = '<div class="mh"><h3>' + (it ? '编辑' : '新建') + T.label + '</h3>' +
          '<span class="en">' + T.en + '</span>' +
          '<button data-act="close-modal" aria-label="关闭">×</button></div>';

  h += '<div class="mbody"><div class="grid2">';
  h += '<div class="form-sec">状态</div>';
  h += '<div class="field"><label>当前状态</label><select data-k="__status">' +
       T.statuses.map(function(s){
         return '<option value="' + s.k + '"' + (s.k === (it?it.status:'') ? ' selected' : '') + '>' + esc(s.n) + '</option>';
       }).join('') + '</select></div>';
  h += '<div class="field"><label>记录创建</label><input data-k="__createdAt" type="date" value="' + esc(it ? (it.createdAt||today()) : today()) + '"></div>';

  ['base','time','budget','extra'].forEach(function(sec){
    h += '<div class="form-sec">' + SEC_TITLES[sec] + '</div>';
    T.fields.forEach(function(fd){
      if(fd.sec !== sec) return;
      h += fieldHTML(fd, f[fd.k]);
    });
  });

  h += '</div></div><div class="mf">' +
       '<button class="btn btn-primary" data-act="save-item" data-type="' + type + '"' + (id ? ' data-id="' + id + '"' : '') + '>保存</button>' +
       '<button class="btn btn-ghost" data-act="close-modal">取消</button></div>';

  $('#modal').innerHTML = h;
  $('#mask').classList.add('open');
  document.body.style.overflow = 'hidden';
  const first = $('#modal input[data-k="title"]');
  if(first) setTimeout(function(){ first.focus(); }, 60);
}

/* ---------------- 弹窗：时间节点 ---------------- */

const DL_TEMPLATES = [
  { label:'中期检查 90 天', title:'中期检查', days:90 },
  { label:'年度报告 30 天', title:'年度报告提交', days:30 },
  { label:'结题 180 天',    title:'结题验收', days:180 },
  { label:'回款 30 天',     title:'尾款催收', days:30 },
  { label:'报告初稿 14 天', title:'报告初稿', days:14 }
];

function openDeadlineEditor(id){
  const d = id ? DB.deadlines.filter(function(x){ return x.id===id; })[0] : null;
  const linkOpts = ['<option value="">不关联项目</option>'].concat(DB.items.map(function(x){
    return '<option value="' + x.id + '"' + (d && d.itemId === x.id ? ' selected' : '') + '>' +
           esc(TYPES[x.type].label + ' · ' + x.title) + '</option>';
  })).join('');
  const tpls = DL_TEMPLATES.map(function(t){
    return '<button type="button" data-act="dl-tpl" data-title="' + esc(t.title) + '" data-days="' + t.days + '">' +
           esc(t.label) + '</button>';
  }).join('');
  let h = '<div class="mh"><h3>' + (d ? '编辑节点' : '添加节点') + '</h3>' +
          '<span class="en">DEADLINE</span>' +
          '<button data-act="close-modal" aria-label="关闭">×</button></div>' +
          '<div class="mbody">' +
          (d ? '' : '<div class="tpl-row">' + tpls + '<button type="button" data-act="dl-tpl" data-title="自定义节点" data-days="7">自定义 7 天</button></div>') +
          '<div class="grid2">' +
          '<div class="field f-full"><label>名称 <em>*</em></label><input data-d="title" value="' + esc(d?d.title:'') + '" placeholder="例：中期检查 / 结题验收 / 尾款催收"></div>' +
          '<div class="field"><label>日期 <em>*</em></label><input data-d="date" type="date" value="' + esc(d?d.date:'') + '"></div>' +
          '<div class="field"><label>已完成</label><select data-d="done"><option value="0"' + (d&&d.done?'':' selected') + '>否</option><option value="1"' + (d&&d.done?' selected':'') + '>是</option></select></div>' +
          '<div class="field f-full"><label>关联项目</label><select data-d="itemId">' + linkOpts + '</select>' +
          '<div class="hint">关联后，项目到达已结项 / 已归档状态会自动勾掉这个节点</div></div>' +
          '<div class="field f-full"><label>备注</label><input data-d="note" value="' + esc(d?d.note||'':'') + '"></div>' +
          '</div></div><div class="mf">' +
          '<button class="btn btn-primary" data-act="save-deadline"' + (id ? ' data-id="' + id + '"' : '') + '>保存</button>' +
          '<button class="btn btn-ghost" data-act="close-modal">取消</button></div>';
  $('#modal').innerHTML = h;
  $('#mask').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function applyDeadlineTemplate(btn){
  const title = btn.getAttribute('data-title') || '';
  const days = parseInt(btn.getAttribute('data-days'), 10) || 7;
  const date = new Date();
  date.setDate(date.getDate() + days);
  const ds = date.toISOString().slice(0,10);
  const ti = $('#modal [data-d="title"]');
  const di = $('#modal [data-d="date"]');
  if(ti) ti.value = title;
  if(di) di.value = ds;
  if(ti) ti.focus();
}

function saveDeadline(id){
  const o = {};
  $$('#modal [data-d]').forEach(function(i){ o[i.getAttribute('data-d')] = (i.value||'').trim(); });
  if(!o.title || !o.date){ toast('请填写名称和日期', 'warn'); return; }
  let d = id ? DB.deadlines.filter(function(x){ return x.id===id; })[0] : null;
  if(!d){ d = {id:uid()}; DB.deadlines.push(d); }
  d.title = o.title; d.date = o.date; d.note = o.note; d.itemId = o.itemId || '';
  d.done = (o.done === '1');
  logAct('保存节点「' + o.title + '」');
  save(); closeModal(); renderAll(); toast('节点已保存', 'check');
}

function delDeadline(id){
  if(!confirm('删除这个时间节点？')) return;
  DB.deadlines = DB.deadlines.filter(function(x){ return x.id!==id; });
  logAct('删除时间节点');
  save(); renderAll();
}

function toggleDeadlineDone(id){
  const d = DB.deadlines.filter(function(x){ return x.id===id; })[0];
  if(!d) return;
  d.done = !d.done;
  logAct((d.done ? '完成' : '重新打开') + '节点「' + d.title + '」');
  save(); renderAll();
}

/* ---------------- 快速录入 ---------------- */

function quickAdd(){
  const type = $('#qcType').value;
  const title = ($('#qcTitle').value || '').trim();
  const due = $('#qcDue').value || '';
  if(!title){ $('#qcTitle').focus(); toast('先写上项目名称', 'help'); return; }
  const st = TYPES[type].statuses[0];
  const it = {
    id: uid(), type: type, status: st.k, fields: { title: title },
    title: title, timeline: [{date:today(), text:'建立条目 · 状态「' + st.n + '」'}],
    createdAt: today(), updatedAt: today()
  };
  DB.items.push(it);
  if(due){
    DB.deadlines.push({ id: uid(), title: title + ' · 截止', date: due, note:'快速录入关联', itemId: it.id, done:false });
  }
  logAct('快速录入《' + title + '》');
  $('#qcTitle').value = ''; $('#qcDue').value = '';
  save(); renderAll();
  toast('已录入「' + title + '」', 'check');
}

/* ---------------- 数据导入导出（仅本机文件，无上传） ---------------- */

function exportJSON(){
  const name = 'project-ledger-' + today() + '.json';
  downloadFile(name, JSON.stringify(DB, null, 2), 'application/json');
  logAct('导出备份 ' + name);
  save();
  toast('已导出 ' + name, 'check');
}

function importJSON(input){
  const file = input.files && input.files[0];
  input.value = '';
  if(!file) return;
  const reader = new FileReader();
  reader.onload = function(){
    try{
      const obj = JSON.parse(reader.result);
      if(!obj || !Array.isArray(obj.items)) throw new Error('格式不正确');
      if(!confirm('导入将覆盖当前全部数据（' + DB.items.length + ' 条 → ' + obj.items.length + ' 条），确定继续？')) return;
      DB = Object.assign(blank(), obj);
      DB.seedDone = true;
      DB.seedRev = DEMO_SEED_REV;
      logAct('导入备份成功');
      save(); renderAll(); toast('导入成功', 'check');
    }catch(e){ toast('导入失败：' + e.message, 'warn'); }
  };
  reader.readAsText(file, 'utf-8');
}

/* ---------------- 06 成果关联 ---------------- */

function outputsFiltered(){
  const mode = window._outFilter || 'all';
  let arr = (DB.outputs||[]).slice();
  if(mode !== 'all') arr = arr.filter(function(o){ return o.kind === mode; });
  arr.sort(function(a,b){ return (b.date||'') < (a.date||'') ? -1 : 1; });
  return arr;
}

function outputProjectNames(o){
  return (o.projectIds||[]).map(function(pid){
    const it = DB.items.filter(function(x){ return x.id === pid; })[0];
    return it ? it.title : '';
  }).filter(Boolean);
}

function renderOutputs(){
  const arr = outputsFiltered();
  const all = DB.outputs || [];
  const cnt = function(k){ return all.filter(function(o){ return o.kind === k; }).length; };
  const stat = $('#outStat');
  if(stat) stat.textContent = '论文 ' + cnt('论文') + ' · 专利 ' + cnt('专利') + ' · 软著 ' + cnt('软著') + ' · 报告 ' + cnt('报告') + ' · 其他 ' + (cnt('其他')+cnt('获奖'));

  const box = $('#outList');
  if(!arr.length){
    box.innerHTML = '<div class="empty"><b>暂无成果记录</b>登记论文 / 专利 / 软著 / 报告，并挂到项目上' +
      '<div><button class="btn btn-primary btn-sm" data-act="output-new">＋ 登记成果</button></div></div>';
    return;
  }
  box.innerHTML = arr.map(function(o, i){
    const pnames = outputProjectNames(o);
    const doneList = OUTPUT_DONE[o.kind] || [];
    const isDone = doneList.indexOf(o.status) >= 0;
    const tagStr = splitTags(o.tags).join(' · ');
    return '<div class="row" data-id="' + o.id + '">' +
      '<div class="no">' + String(i+1).padStart(2,'0') + '</div>' +
      '<div class="main">' +
        '<div class="title">' + esc(o.title) + '</div>' +
        '<div class="desc">' + esc([o.kind, o.status, o.date, tagStr ? '[' + tagStr + ']' : '', pnames.length ? '挂接 ' + pnames.join(' / ') : '未挂接项目'].filter(Boolean).join(' · ')) + '</div>' +
        '<div class="acts">' +
          '<button class="btn btn-ghost btn-sm" data-act="output-edit" data-id="' + o.id + '">编辑</button>' +
          '<button class="btn btn-danger btn-sm" data-act="output-del" data-id="' + o.id + '">删除</button>' +
        '</div>' +
      '</div>' +
      '<div class="side"><span class="tag ' + (isDone ? 'done' : (o.status ? 'solid' : 'mute')) + '">' + esc(o.status||'未设置') + '</span></div>' +
    '</div>';
  }).join('');
}

function openOutputEditor(id){
  const o = id ? (DB.outputs||[]).filter(function(x){ return x.id===id; })[0] : null;
  const kind = o ? (o.kind||'论文') : '论文';
  const statusOpts = OUTPUT_KINDS[kind] || OUTPUT_KINDS['其他'];
  const projChecks = DB.items.map(function(it){
    const on = o && (o.projectIds||[]).indexOf(it.id) >= 0;
    return '<label style="display:flex;align-items:center;gap:8px;font-size:14px;padding:4px 0;cursor:pointer">' +
      '<input type="checkbox" data-outproj value="' + it.id + '"' + (on ? ' checked' : '') + ' style="width:auto">' +
      '<span>' + esc(TYPES[it.type].label + ' · ' + it.title) + '</span></label>';
  }).join('') || '<div style="color:var(--t-5);font-size:13px">暂无项目，可先不挂接</div>';

  let h = '<div class="mh"><h3>' + (o ? '编辑成果' : '登记成果') + '</h3>' +
          '<span class="en">OUTPUT</span>' +
          '<button data-act="close-modal" aria-label="关闭">×</button></div>' +
          '<div class="mbody"><div class="grid2">' +
          '<div class="field"><label>类型</label><select data-o="kind" id="outKind">' +
            Object.keys(OUTPUT_KINDS).map(function(k){
              return '<option' + (k===kind?' selected':'') + '>' + esc(k) + '</option>';
            }).join('') + '</select></div>' +
          '<div class="field"><label>状态</label><select data-o="status" id="outStatus">' +
            statusOpts.map(function(s){
              return '<option' + (o && o.status===s ? ' selected' : '') + '>' + esc(s) + '</option>';
            }).join('') + '</select></div>' +
          '<div class="field f-full"><label>名称 <em>*</em></label><input data-o="title" value="' + esc(o?o.title:'') + '" placeholder="例：基于****的优化方法 / ****防洪评价报告"></div>' +
          '<div class="field"><label>日期</label><input data-o="date" type="date" value="' + esc(o?o.date||'':'') + '"></div>' +
          '<div class="field f-full"><label>研究方向标签</label><input data-o="tags" value="' + esc(o?o.tags||'':'') + '" placeholder="逗号分隔，例：水沙调控, 防洪评价"></div>' +
          '<div class="field f-full"><label>关联项目（可多选）</label>' +
            '<div style="max-height:180px;overflow:auto;border:1px solid var(--line-2);padding:8px 12px">' + projChecks + '</div>' +
            '<div class="hint">关联后，项目详情里会显示这条成果，汇报导出也会带上</div></div>' +
          '<div class="field f-full"><label>备注</label><textarea data-o="note" rows="2">' + esc(o?o.note||'':'') + '</textarea></div>' +
          '</div></div><div class="mf">' +
          '<button class="btn btn-primary" data-act="output-save"' + (id ? ' data-id="' + id + '"' : '') + '>保存</button>' +
          '<button class="btn btn-ghost" data-act="close-modal">取消</button></div>';

  $('#modal').innerHTML = h;
  $('#mask').classList.add('open');
  document.body.style.overflow = 'hidden';

  const kindSel = $('#outKind');
  if(kindSel){
    kindSel.addEventListener('change', function(){
      const opts = OUTPUT_KINDS[this.value] || OUTPUT_KINDS['其他'];
      $('#outStatus').innerHTML = opts.map(function(s){ return '<option>' + esc(s) + '</option>'; }).join('');
    });
  }
}

function saveOutput(id){
  const get = function(k){
    const el = $('#modal [data-o="' + k + '"]');
    return el ? (el.value||'').trim() : '';
  };
  const title = get('title');
  if(!title){ toast('请填写成果名称', 'warn'); return; }
  const projectIds = $$('#modal [data-outproj]').filter(function(c){ return c.checked; })
    .map(function(c){ return c.value; });

  let o = id ? (DB.outputs||[]).filter(function(x){ return x.id===id; })[0] : null;
  const isNew = !o;
  if(isNew){
    o = { id:uid(), createdAt:today() };
    DB.outputs = DB.outputs || [];
    DB.outputs.push(o);
  }
  o.kind = get('kind') || '其他';
  o.status = get('status');
  o.title = title;
  o.date = get('date');
  o.note = get('note');
  o.tags = get('tags');
  o.projectIds = projectIds;
  o.updatedAt = today();

  logAct((isNew ? '登记' : '更新') + '成果《' + title + '》');
  save(); closeModal(); renderAll();
  showView('outputs');
  toast(isNew ? '已登记「' + title + '」' : '已保存', 'check');
}

function delOutput(id){
  const o = (DB.outputs||[]).filter(function(x){ return x.id===id; })[0];
  if(!o) return;
  if(!confirm('确定删除成果「' + o.title + '」？此操作不可撤销。')) return;
  DB.outputs = DB.outputs.filter(function(x){ return x.id!==id; });
  logAct('删除成果《' + o.title + '》');
  save(); renderAll(); toast('已删除', 'check');
}

/* ---------------- 07 汇报导出 ---------------- */

function reportItems(){
  const scope = window._repScope || 'all';
  const pid = ($('#reportProject')||{}).value || '';
  let arr = DB.items.slice();
  if(scope === 'active') arr = arr.filter(function(x){ return !isDone(x.type, x.status); });
  if(scope === 'done')   arr = arr.filter(function(x){ return isDone(x.type, x.status); });
  if(pid) arr = arr.filter(function(x){ return x.id === pid; });
  arr.sort(function(a,b){
    if(a.type !== b.type) return a.type === 'vertical' ? -1 : 1;
    return (b.updatedAt||'') < (a.updatedAt||'') ? -1 : 1;
  });
  return arr;
}

function itemOutputs(it){
  return (DB.outputs||[]).filter(function(o){ return (o.projectIds||[]).indexOf(it.id) >= 0; });
}

function fmtBudgetLine(it){
  const f = it.fields || {};
  return '经费：' + (it.type==='vertical' ? '批文 ' : '合同额 ') + fmtWan(f.totalBudget) +
         ' · ' + (it.type==='vertical' ? '已拨 ' : '已到账 ') + fmtWan(f.arrived) +
         ' · 已支出 ' + fmtWan(f.spent);
}

function yearRange(){
  const mode = window._repYear || 'this';
  const now = new Date();
  const y = now.getFullYear();
  if(mode === 'this') return { start: y + '-01-01', end: y + '-12-31', label: y + '年度' };
  if(mode === '5y'){
    const d = new Date(now.getTime());
    d.setFullYear(d.getFullYear() - 5);
    return { start: d.toISOString().slice(0,10), end: today(), label: '近五年' };
  }
  return { start: '0000-01-01', end: '9999-12-31', label: '全部年份' };
}

function buildReportText(){
  const fmt = window._repFmt || 'brief';
  const items = reportItems();
  const L = [];
  const line = function(s){ L.push(s||''); };
  const rule = function(){ L.push('────────────────────────────'); };

  if(fmt === 'brief'){
    line('横纵项目台账 · 项目简报');
    line('生成日期：' + today());
    rule();
    ['vertical','horizontal'].forEach(function(tp){
      const arr = items.filter(function(x){ return x.type === tp; });
      line('【' + TYPES[tp].label + '】' + arr.length + ' 项');
      line('');
      arr.forEach(function(it, i){
        const f = it.fields || {};
        const s = stDef(it.type, it.status);
        line(String(i+1).padStart(2,'0') + '. ' + it.title);
        line('状态：' + s.def.n + '（' + (s.i+1) + '/' + s.n + '）｜类别：' + (f.category||'—') + '｜角色：' + (f.role||'—'));
        if(tp==='vertical') line('批准号：' + (f.grantNo||'—') + '｜层级：' + (f.taskLevel||'—') + '｜资助：' + (f.fundingSource||'—'));
        else line('合同号：' + (f.contractNo||'—') + '｜委托单位：' + (f.client||'—') + '｜开票：' + (f.invoiceStatus||'—'));
        line('执行期：' + (f.startDate||'…') + ' ~ ' + (f.endDate||'…') + '｜进度：' + (f.progress===''||f.progress==null ? '—' : f.progress + '%'));
        line(fmtBudgetLine(it));
        if(f.nextAction) line('下一步：' + f.nextAction + (f.planDate ? '（计划 ' + f.planDate + '）' : ''));
        const outs = itemOutputs(it);
        if(outs.length) line('关联成果：' + outs.map(function(o){ return '[' + o.kind + '] ' + o.title + '（' + o.status + '）'; }).join('；'));
        line('');
      });
    });
    line('合计：' + items.length + ' 项 · 在研 ' + items.filter(function(x){ return !isDone(x.type,x.status); }).length + ' 项');
  }

  if(fmt === 'checklist'){
    line('横纵项目台账 · 结题材料清单');
    line('生成日期：' + today());
    rule();
    if(!items.length){ line('（当前范围内没有项目）'); }
    items.forEach(function(it, i){
      const f = it.fields || {};
      line((i+1) + '. ' + it.title);
      line('状态：' + stDef(it.type, it.status).def.n + '｜' + fmtBudgetLine(it));
      line('');
      line('一、关键节点');
      const ms = (f.milestones||[]);
      if(!ms.length) line('（无）');
      ms.forEach(function(m){
        line((m.status==='已完成' ? '[✓] ' : '[ ] ') + (m.name||'—') + '  ' + (m.date||'') + '  ' + (m.status||''));
      });
      line('二、交付物');
      const dels = (f.deliverables||[]);
      if(!dels.length) line('（无）');
      dels.forEach(function(d){
        line((d.status==='已完成' ? '[✓] ' : '[ ] ') + (d.name||'—') + '  [' + (d.kind||'') + ']  计划 ' + (d.planDate||'—') + '  实交 ' + (d.actualDate||'—'));
      });
      line('三、相关资料');
      const mats = (f.materials||[]);
      if(!mats.length) line('（无）');
      mats.forEach(function(m){
        line('[ ] ' + (m.name||'—') + (m.url ? '  ' + m.url : ''));
      });
      line('四、关联成果');
      const outs = itemOutputs(it);
      if(!outs.length) line('（无）');
      outs.forEach(function(o){
        line('[ ] [' + o.kind + '] ' + o.title + '  ' + o.status + (o.date ? '  ' + o.date : ''));
      });
      line('五、收支流水');
      const fls = (f.flows||[]);
      if(!fls.length) line('（无）');
      fls.forEach(function(fl){
        line('[ ] ' + (fl.date||'') + '  [' + (fl.kind||'') + ']  ' + fmtWan(fl.amount) + (fl.note ? '  ' + fl.note : ''));
      });
      line('');
      rule();
    });
  }

  if(fmt === 'monthly'){
    line('横纵项目台账 · 月报素材');
    line('生成月份：' + today().slice(0,7) + '｜生成日期：' + today());
    rule();
    line('一、在研项目进展');
    const act = items.filter(function(x){ return !isDone(x.type, x.status); });
    if(!act.length) line('（无在研项目）');
    act.forEach(function(it){
      const f = it.fields || {};
      line('· ' + it.title + '（' + stDef(it.type, it.status).def.n + ' · 进度 ' + (f.progress===''||f.progress==null?'—':f.progress+'%') + '）');
      if(f.nextAction) line('  下一步：' + f.nextAction + (f.planDate ? '（' + f.planDate + '）' : ''));
    });
    line('');
    line('二、近期动态（' + Math.min(20,(DB.activity||[]).length) + ' 条）');
    (DB.activity||[]).slice(0, 20).forEach(function(a){
      line('· ' + a.date + '  ' + a.text);
    });
    line('');
    line('三、未来 60 天节点');
    const soon = (DB.deadlines||[]).filter(function(d){
      if(d.done) return false;
      const l = daysBetween(today(), d.date);
      return l >= 0 && l <= 60;
    }).sort(function(a,b){ return a.date < b.date ? -1 : 1; });
    if(!soon.length) line('（无）');
    soon.forEach(function(d){
      const it = DB.items.filter(function(x){ return x.id === d.itemId; })[0];
      line('· ' + d.date + '  ' + d.title + (it ? '（' + it.title + '）' : '') + (d.note ? '  ' + d.note : ''));
    });
    line('');
    line('四、经费概况');
    const sum = function(k){ return items.reduce(function(s,x){ const n = Number((x.fields||{})[k]); return s + (isNaN(n)?0:n); }, 0); };
    line('合同/批文总额 ' + fmtWan(sum('totalBudget')) + ' · 到账 ' + fmtWan(sum('arrived')) + ' · 支出 ' + fmtWan(sum('spent')));
    line('');
    line('五、成果动态');
    const outs = DB.outputs || [];
    if(!outs.length) line('（无）');
    outs.slice(0, 15).forEach(function(o){
      line('· [' + o.kind + '] ' + o.title + '  ' + o.status + (o.date ? '  ' + o.date : ''));
    });
  }

  if(fmt === 'cv'){
    const withOut = window._repOutDetail !== false;
    line('项目履历 · PROJECT EXPERIENCE');
    line(today().slice(0,4) + ' · 横纵项目台账');
    rule();
    ['vertical','horizontal'].forEach(function(tp){
      const arr = items.filter(function(x){ return x.type === tp; });
      if(!arr.length) return;
      line('【' + (tp==='vertical' ? '纵向项目 / Funded Research' : '横向项目 / Contract Research') + '】');
      line('');
      arr.forEach(function(it){
        const f = it.fields || {};
        const s = stDef(it.type, it.status);
        const bits = [
          f.role || '参与',
          it.title,
          '(' + [f.category, s.def.n].filter(Boolean).join(' · ') + ')'
        ];
        line('· ' + bits.join('  '));
        line('  ' + (f.startDate||'…') + ' – ' + (f.endDate||'至今') +
             ' ｜ ' + (it.type==='vertical' ? '经费 ' : '合同额 ') + fmtWan(f.totalBudget) +
             (f.grantNo ? ' ｜ ' + f.grantNo : '') + (f.contractNo ? ' ｜ ' + f.contractNo : ''));
        const contrib = [f.nextAction, f.note].filter(Boolean).join(' / ');
        if(contrib) line('  ' + contrib);
        const outs = itemOutputs(it);
        if(outs.length){
          if(withOut){
            outs.forEach(function(o){
              line('  · [' + o.kind + '] ' + o.title + '（' + o.status + (o.date ? ' · ' + o.date : '') + '）');
            });
          } else {
            line('  成果：' + outs.map(function(o){ return o.kind; }).join(' / ') + ' 共 ' + outs.length + ' 项');
          }
        }
        line('');
      });
    });
    const allOuts = items.reduce(function(acc, it){ return acc.concat(itemOutputs(it)); }, []);
    rule();
    line('统计：项目 ' + items.length + ' 项 ｜ 关联成果 ' + allOuts.length + ' 项 ｜ ' +
         '合同/批文合计 ' + fmtWan(items.reduce(function(s,x){ return s + (Number((x.fields||{}).totalBudget)||0); }, 0)));
  }

  if(fmt === 'workload'){
    const yr = yearRange();
    const inRange = function(it){
      const f = it.fields || {};
      const s = f.startDate || '0000-01-01';
      const e = f.endDate   || '9999-12-31';
      return s <= yr.end && e >= yr.start;
    };
    const scoped = items.filter(inRange);
    const leads = scoped.filter(function(x){ return isLeadRole((x.fields||{}).role); });
    const joins = scoped.filter(function(x){ return !isLeadRole((x.fields||{}).role); });
    const flows = [];
    items.forEach(function(it){
      ((it.fields||{}).flows||[]).forEach(function(fl){
        if(fl.date && fl.date >= yr.start && fl.date <= yr.end) flows.push({ fl: fl, item: it });
      });
    });
    const sumKind = function(k){ return flows.filter(function(x){ return x.fl.kind===k; }).reduce(function(s,x){ return s + (Number(x.fl.amount)||0); }, 0); };
    const netFlow = sumKind('拨款') + sumKind('到账') - sumKind('支出') - sumKind('外委');
    const sumField = function(arr, k){ return arr.reduce(function(s,x){ return s + (Number((x.fields||{})[k])||0); }, 0); };
    const outs = (DB.outputs||[]).filter(function(o){ return o.date && o.date >= yr.start && o.date <= yr.end; });

    line('年度工作量 · ' + yr.label);
    line('统计区间：' + yr.start + ' ~ ' + yr.end + '（执行期与区间有交集的项目；流水按发生日期）');
    rule();
    line('一、主持项目（' + leads.length + ' 项）');
    if(!leads.length) line('（无）');
    leads.forEach(function(it, i){
      const f = it.fields || {};
      const r = budgetRate(it);
      line((i+1) + '. [' + TYPES[it.type].label + '] ' + it.title);
      line('   ' + [f.category, stDef(it.type, it.status).def.n, f.role].filter(Boolean).join(' · ') +
           (f.grantNo ? ' ｜ ' + f.grantNo : '') + (f.contractNo ? ' ｜ ' + f.contractNo : ''));
      line('   经费 ' + fmtWan(f.totalBudget) + ' ｜ 执行率 ' + (r===null ? '—' : Math.round(r*100) + '%') +
           ' ｜ ' + (f.startDate||'…') + ' ~ ' + (f.endDate||'…'));
    });
    line('');
    line('二、参与项目（' + joins.length + ' 项）');
    if(!joins.length) line('（无）');
    joins.forEach(function(it, i){
      const f = it.fields || {};
      line((i+1) + '. [' + TYPES[it.type].label + '] ' + it.title +
           ' ｜ ' + (f.role||'参与') + ' ｜ ' + (f.category||'—') + ' ｜ ' + stDef(it.type, it.status).def.n);
    });
    line('');
    line('三、区间内收支流水（' + flows.length + ' 笔）');
    if(!flows.length) line('（无）');
    flows.slice().sort(function(a,b){ return a.fl.date < b.fl.date ? -1 : 1; }).forEach(function(x){
      line('· ' + x.fl.date + '  [' + (x.fl.kind||'') + ']  ' + fmtWan(x.fl.amount) + '  ' + (x.fl.note||'') + '  （' + x.item.title + '）');
    });
    line('');
    line('四、合计');
    const leadV = leads.filter(function(x){ return x.type==='vertical'; }).length;
    const leadH = leads.filter(function(x){ return x.type==='horizontal'; }).length;
    line('主持 ' + leads.length + ' 项（纵向 ' + leadV + ' / 横向 ' + leadH + '）· 参与 ' + joins.length + ' 项');
    line('合同/批文合计 ' + fmtWan(sumField(scoped,'totalBudget')) +
         ' · 累计到账 ' + fmtWan(sumField(scoped,'arrived')) +
         ' · 累计支出 ' + fmtWan(sumField(scoped,'spent')));
    line('区间流水：拨款 ' + fmtWan(sumKind('拨款')) + ' · 到账 ' + fmtWan(sumKind('到账')) +
         ' · 支出 ' + fmtWan(sumKind('支出')) + ' · 净额 ' + fmtWan(netFlow));
    line('');
    line('五、区间内成果（' + outs.length + ' 项）');
    if(!outs.length) line('（无）');
    outs.forEach(function(o){
      line('· [' + o.kind + '] ' + o.title + '  ' + o.status + (o.date ? '  ' + o.date : ''));
    });
  }

  if(fmt === 'lines'){
    const groups = {};
    const keyOf = function(v){ const t = splitTags(v); return t.length ? t : ['未分类']; };
    items.forEach(function(it){
      keyOf((it.fields||{}).tags).forEach(function(k){
        groups[k] = groups[k] || { items: [], outs: [] };
        groups[k].items.push(it);
        itemOutputs(it).forEach(function(o){ groups[k].outs.push(o); });
      });
    });
    (DB.outputs||[]).forEach(function(o){
      const linked = (o.projectIds||[]).some(function(pid){
        return items.some(function(x){ return x.id === pid; });
      });
      if(linked) return;
      keyOf(o.tags).forEach(function(k){
        groups[k] = groups[k] || { items: [], outs: [] };
        groups[k].outs.push(o);
      });
    });
    const keys = Object.keys(groups).sort(function(a,b){
      if(a === '未分类') return 1;
      if(b === '未分类') return -1;
      return groups[b].items.length + groups[b].outs.length - (groups[a].items.length + groups[a].outs.length);
    });
    line('研究主线 · RESEARCH LINES');
    line(today() + ' · 按方向标签聚类');
    rule();
    if(!keys.length){ line('（暂无项目，可在项目编辑里填「研究方向标签」）'); }
    keys.forEach(function(k){
      const g = groups[k];
      line('【' + k + '】项目 ' + g.items.length + ' · 成果 ' + g.outs.length);
      if(g.items.length){
        line('项目：');
        g.items.forEach(function(it){
          const f = it.fields || {};
          line('· [' + TYPES[it.type].label + '] ' + it.title + '（' + (f.role||'—') + ' · ' + stDef(it.type, it.status).def.n +
               ' · ' + (f.startDate||'…') + '~' + (f.endDate||'…') + '）');
        });
      }
      if(g.outs.length){
        line('成果：');
        g.outs.forEach(function(o){
          line('· [' + o.kind + '] ' + o.title + '（' + o.status + (o.date ? ' · ' + o.date : '') + '）');
        });
      }
      line('');
    });
  }

  return L.join('\n');
}

function renderReport(){
  const sel = $('#reportProject');
  if(sel){
    const cur = sel.value;
    sel.innerHTML = '<option value="">全部项目</option>' + DB.items.map(function(it){
      return '<option value="' + it.id + '"' + (cur===it.id?' selected':'') + '>' + esc(TYPES[it.type].label + ' · ' + it.title) + '</option>';
    }).join('');
  }
  const out = $('#reportOut');
  if(out) out.textContent = buildReportText();
}

function copyReport(){ copyText(buildReportText()); }
function downloadReport(){
  const fmt = window._repFmt || 'brief';
  const nameMap = { brief:'项目简报', checklist:'结题材料清单', monthly:'月报素材', cv:'项目履历',
                    workload:'年度工作量', lines:'研究主线' };
  downloadFile(nameMap[fmt] + '-' + today() + '.txt', buildReportText());
  toast('已下载 ' + nameMap[fmt] + '-' + today() + '.txt', 'check');
}

/* ---------------- 总渲染 ---------------- */

function renderAll(){
  renderStats();
  renderWipList();
  renderDeadlines();
  renderActivity();
  renderAlert();
  renderList('vertical');
  renderList('horizontal');
  renderNodes();
  renderFinance();
  renderOutputs();
  renderReport();
}

/* ---------------- 事件委托 ---------------- */

function bindEvents(){
  document.addEventListener('click', function(e){
    const row = e.target.closest('.row');
    if(row && row.getAttribute('data-id')){
      const interactive = e.target.closest('button, a, input, select, textarea, [data-act]');
      if(!interactive){
        toggleOpen(row.getAttribute('data-id'));
        return;
      }
    }
    const t = e.target.closest('[data-act]');
    if(!t) return;
    const act = t.getAttribute('data-act');
    const id = t.getAttribute('data-id');
    const type = t.getAttribute('data-type');

    if(act === 'export') return exportJSON();
    if(act === 'import'){ $('#fileIn').click(); return; }
    if(act === 'import-file') return importJSON(t);
    if(act === 'burger'){ $('#drawer').classList.toggle('open'); return; }
    if(act === 'view'){ e.preventDefault(); return showView(t.getAttribute('data-view')); }
    if(act === 'dismiss-alert') return dismissAlert();
    if(act === 'jump') return jumpTo(t.getAttribute('data-view'));
    if(act === 'toggle') return toggleOpen(id);
    if(act === 'advance') return advance(id);
    if(act === 'back') return backOff(id);
    if(act === 'del') return delItem(id);
    if(act === 'edit') return openEditor(type, id);
    if(act === 'edit-new') return openEditor(type, null);
    if(act === 'close-modal') return closeModal();
    if(act === 'save-item') return saveItem(type, id || null);
    if(act === 'deadline-new') return openDeadlineEditor(null);
    if(act === 'deadline-edit') return openDeadlineEditor(id);
    if(act === 'deadline-del') return delDeadline(id);
    if(act === 'deadline-done') return toggleDeadlineDone(id);
    if(act === 'save-deadline') return saveDeadline(id || null);
    if(act === 'notify') return askNotify();
    if(act === 'quick-add') return quickAdd();
    if(act === 'print') return window.print();
    if(act === 'add-row') return addRow(t, t.getAttribute('data-key'));
    if(act === 'rm-row'){ const tr = t.closest('tr'); if(tr) tr.remove(); return; }
    if(act === 'dl-tpl') return applyDeadlineTemplate(t);
    if(act === 'output-new') return openOutputEditor(null);
    if(act === 'output-edit') return openOutputEditor(id);
    if(act === 'output-del') return delOutput(id);
    if(act === 'output-save') return saveOutput(id || null);
    if(act === 'copy-report') return copyReport();
    if(act === 'download-report') return downloadReport();
  });

  document.addEventListener('keydown', function(e){
    if(e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target.closest('[data-act][tabindex]');
    if(!t) return;
    if(t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'INPUT') return;
    e.preventDefault();
    t.click();
  });

  $('#qcTitle').addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); quickAdd(); }
  });
  $('#fileIn').addEventListener('change', function(){ importJSON(this); });

  const bar = document.getElementById('scrollProg');
  if(bar){
    const onScroll = function(){
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? (window.scrollY / h) : 0;
      bar.style.width = Math.min(100, Math.max(0, p * 100)) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const segNodes = $('#segNodes');
  if(segNodes){
    segNodes.addEventListener('click', function(e){
      const b = e.target.closest('[data-nf]');
      if(!b) return;
      $$('#segNodes button').forEach(function(x){ x.classList.toggle('on', x===b); });
      window._nodeFilter = b.getAttribute('data-nf');
      renderNodes();
    });
  }

  const segFin = $('#segFin');
  if(segFin){
    segFin.addEventListener('click', function(e){
      const b = e.target.closest('[data-ff]');
      if(!b) return;
      $$('#segFin button').forEach(function(x){ x.classList.toggle('on', x===b); });
      window._finFilter = b.getAttribute('data-ff');
      renderFinance();
    });
  }

  const segFinView = $('#segFinView');
  if(segFinView){
    segFinView.addEventListener('click', function(e){
      const b = e.target.closest('[data-fv]');
      if(!b) return;
      $$('#segFinView button').forEach(function(x){ x.classList.toggle('on', x===b); });
      window._finView = b.getAttribute('data-fv');
      renderFinance();
    });
  }

  const segOut = $('#segOut');
  if(segOut){
    segOut.addEventListener('click', function(e){
      const b = e.target.closest('[data-of]');
      if(!b) return;
      $$('#segOut button').forEach(function(x){ x.classList.toggle('on', x===b); });
      window._outFilter = b.getAttribute('data-of');
      renderOutputs();
    });
  }

  const segFmt = $('#segFmt');
  if(segFmt){
    segFmt.addEventListener('click', function(e){
      const b = e.target.closest('[data-rf]');
      if(!b) return;
      $$('#segFmt button').forEach(function(x){ x.classList.toggle('on', x===b); });
      window._repFmt = b.getAttribute('data-rf');
      renderReport();
    });
  }

  const segScope = $('#segScope');
  if(segScope){
    segScope.addEventListener('click', function(e){
      const b = e.target.closest('[data-rs]');
      if(!b) return;
      $$('#segScope button').forEach(function(x){ x.classList.toggle('on', x===b); });
      window._repScope = b.getAttribute('data-rs');
      renderReport();
    });
  }

  const segYear = $('#segYear');
  if(segYear){
    segYear.addEventListener('click', function(e){
      const b = e.target.closest('[data-ry]');
      if(!b) return;
      $$('#segYear button').forEach(function(x){ x.classList.toggle('on', x===b); });
      window._repYear = b.getAttribute('data-ry');
      renderReport();
    });
  }

  const repProj = $('#reportProject');
  if(repProj){
    repProj.addEventListener('change', function(){ renderReport(); });
  }

  const repOut = $('#repOutDetail');
  if(repOut){
    repOut.addEventListener('change', function(){
      window._repOutDetail = this.checked;
      renderReport();
    });
    window._repOutDetail = repOut.checked;
  }
}

/* ---------------- 启动 ---------------- */

document.addEventListener('DOMContentLoaded', function(){
  loadDB();
  renderHeroBg();
  bindEvents();
  renderAll();
  showView((location.hash || '').replace('#','') || 'dash');

  $('#mask').addEventListener('click', function(e){ if(e.target === this) closeModal(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeModal(); });
});
