const $ = s => document.querySelector(s)
const icons = {
  expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.3',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  close:'M5 5l14 14M5 19 19 5', plus:'M4 12h16M12 4v16', minus:'M4 12h16',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M9 5h13M9 12h13M9 19h13M2 5h2M2 12h2M2 19h2',
  down:'M6 9l6 6 6-6', right:'M9 5l7 7-7 7',
  tray:'M2 18h20M4 15a8 8 0 0 1 16 0zM12 7V4M10 4h4',
  offline:'M12 2v13M7 10l5 5 5-5M3 16v5h18v-5',
  check:'M4 13l5 5L20 6'
}
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`
const labels = {
  expand:['View full photo','Открыть фото целиком'],
  about:['Café info','О кафе'], all:['All','Всё'], search:['Search menu','Поиск по меню'],
  view:['Change layout','Сменить вид'], sections:['Categories','Разделы'], reset:['Clear selection','Очистить выбор'],
  close:['Close','Закрыть'], from:['from ','от '], ask:['Ask staff','Уточнить цену'],
  add:['Add to selection','Добавить в список'], remove:['Remove one','Убрать одну порцию'],
  tray:['Show waiter','Показать официанту'], back:['Back to menu','Вернуться к меню'],
  total:['Total','Итого'], subtotal:['Known prices only','Без позиций с неуточнённой ценой'],
  show:['Our selection','Наш выбор'], edit:['Change selection','Изменить выбор'],
  clear:['Clear your selection?','Очистить список?'], results:['Search results','Результаты поиска'],
  empty:['No matches. Try another dish.','Совпадений нет. Попробуйте другое название.'],
  hours:['8 am – 5 pm · Closed Wednesdays','8:00 – 17:00 · Среда выходной'],
  use:['Tap + to select dishes. Show your list to the waiter when ready. Nothing is sent.','Добавляйте блюда с помощью «+» и покажите список официанту. Он остаётся на устройстве.'],
  offline:['Save menu offline','Сохранить меню офлайн'], saved:['Menu saved offline','Меню сохранено офлайн'],
  fail:['Download interrupted. Retry','Загрузка прервалась. Повторить'],
  choice:['Choose an option','Выберите вариант'], cancel:['Cancel','Отмена']
}
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('coco.'+key)) ?? fallback } catch {return fallback}
}
function write(key, value) {
  try { localStorage.setItem('coco.'+key, JSON.stringify(value)) } catch {}
}
let lang = read('lang', navigator.language.startsWith('ru') ? 1 : 0)
let compact = read('compact', false)
let category = 'all'
const t = key => (labels[key] || categories[key])[lang]
const dishes = new Map()
for(const [group, items] of Object.entries(menu)){
  for(const [id,en,ru,price] of items) {
    const variants = Array.isArray(price) ? price : [['','',price]]
    dishes.set(id,{id,group,names:[en,ru],variants,search:[en,ru,...variants.flat()].join(' ').toLowerCase().replaceAll('ё','е')})
  }
}
const selection = {}
const previous = read('pick',{})
const lifetime = 3*3600000
let expiry
function scheduleReset(time) {
  clearTimeout(expiry)
  expiry=setTimeout(()=>{
    for(const key in selection) delete selection[key]
    write('pick',{})
    modal.close()
    render()
  }, Math.max(1,time+lifetime-Date.now()))
}
if(Date.now()-previous.time < lifetime){
  scheduleReset(previous.time)
  for(const [key,n] of Object.entries(previous.items || {})){
    const [id,v] = key.split('-').map(Number)
    if(dishes.get(id)?.variants[v] && Number.isInteger(n) && n>0 && n<=99) selection[key]=n
  }
}
const main = $('main'), panel = $('#panel'), modal = $('#details'), query = $('#query')
const priceText = price => price == null ? t('ask') : '฿'+price
const qty = id => dishes.get(id).variants.reduce((n,_,v)=>n+(selection[id+'-'+v]||0),0)
function price(dish) {
  const prices = dish.variants.map(v=>v[2])
  return prices.some(p=>p==null) ? t('ask') :
    (new Set(prices).size>1 ? t('from') : '') + priceText(Math.min(...prices))
}
const photo = id => `<img src="p/${id}.webp" alt="" loading="lazy" decoding="async" width="480" height="360">`
function button(action,label,content,cls='') {
  return `<button class="${cls}" data-action="${action}" aria-label="${label}">${content}</button>`
}
function card(dish) {
  const name = dish.names[lang]
  return `<article id="dish-${dish.id}">
    <button class="dish" data-action="open:${dish.id}">${photo(dish.id)}
      <span><strong>${name}</strong><b>${price(dish)}</b></span>
    </button>
    ${button('pick:'+dish.id,t('add')+' · '+name,qty(dish.id)||icon('plus'),'pick'+(qty(dish.id)?' active':''))}
  </article>`
}
function render() {
  const words=query.value.toLowerCase().replaceAll("ё","е").trim().split(/\s+/)
  const searching=!!words[0]
  let html=''
  for(const group of Object.keys(menu)){
    if(!searching && category!=='all' && category!==group) continue
    const items=menu[group].map(row=>dishes.get(row[0])).filter(d=>words.every(w=>d.search.includes(w)))
    if(!items.length) continue
    html+=`<section><div class="sectionTitle"><h2>${t(group)}</h2><small>${items.length}</small>
      ${html?'':button('layout',t('view'),icon('grid')+icon('list'),'layout')}</div>
      <div class="grid">${items.map(card).join('')}</div></section>`
  }
  main.innerHTML=html||`<p class="empty">${t('empty')}</p>`
  main.classList.toggle('compact',compact)
  main.querySelectorAll('img').forEach((img,i)=>{if(i<4) img.loading='eager'})
  updateTray()
}
function updateTray() {
  const count=Object.values(selection).reduce((s,n)=>s+n,0)
  const tray=$('#tray')
  tray.hidden=!count
  tray.innerHTML=`${icon('tray')} ${t('tray')} <span>${count}</span> ${icon('right')}`
}
function init() {
  document.documentElement.lang=lang?'ru':'en'
  $('select').value=lang
  $('#info').innerHTML=icon('info')+t('about')
  $('#search').innerHTML=icon('search')
  $('#search').ariaLabel=t('search')
  $('#more').innerHTML=icon('list')
  $('#more').ariaLabel=t('sections')
  $('#cancel').innerHTML=icon('close')
  $('#cancel').ariaLabel=t('close')
  query.placeholder=t('search')
  query.ariaLabel=t('search')
  $('#tabs').innerHTML=['all',...Object.keys(menu)].map(k=>
    `<button data-group="${k}" aria-pressed="${category===k}">${t(k)}</button>`).join('')
  render()
}
$('#language').insertAdjacentHTML('afterbegin',icon('globe'))
$('select').onchange=e=>{lang=+e.target.value;write('lang',lang);init()}
function topMenu() { window.scrollTo(0,$('header').offsetHeight) }
function selectCategory(group) {
  modal.close()
  category=group
  for(const b of $('#tabs').children) b.setAttribute('aria-pressed',b.dataset.group===group)
  const current=$('#tabs [aria-pressed=true]')
  $('#tabs').scrollLeft=current.offsetLeft-($('#tabs').clientWidth-current.offsetWidth)/2
  render()
  topMenu()
}
$('#tabs').onclick=e=>{if(e.target.dataset.group) selectCategory(e.target.dataset.group)}
$('#search').onclick=()=>{
  $('#finder').hidden=false
  query.focus()
  topMenu()
}
query.oninput=()=>{render();topMenu()}
$('#cancel').onclick=()=>{
  $('#finder').hidden=true
  query.value=''
  render()
  topMenu()
  $('#search').focus({preventScroll:true})
}
query.onkeydown=e=>{if(e.key==='Escape') $('#cancel').click()}
function show(content,mode) {
  modal.className=mode
  panel.innerHTML=button('close',t('close'),icon('close'),'close')+content
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
}
$('#more').onclick=()=>show(`<h2 id="heading">${t('sections')}</h2>`+['all',...Object.keys(menu)].map(k=>
  button('category:'+k,t(k),t(k)+icon(k===category?'check':'right'),'category')).join(''),'sheet')
function stepper(key) {
  return `<div class="step">${button('less:'+key,t('remove'),icon('minus'))}
    <b>${selection[key]}</b>${button('more:'+key,t('add'),icon('plus'))}</div>`
}
const viewer=$('#viewer')
viewer.onclick=()=>viewer.close()
modal.addEventListener('close',()=>viewer.close())
function viewPhoto(img,name) {
  viewer.setAttribute('aria-label',name)
  const close=viewer.querySelector('button')
  close.innerHTML=icon('close')
  close.setAttribute('aria-label',t('close'))
  viewer.querySelector('img').src=img.src
  viewer.showModal()
}
function detail(id) {
  const d=dishes.get(id)
  show(`<button class="hero" disabled aria-label="${t('expand')}">
      ${photo(id)}<span>${icon('expand')}</span>
    </button>
    <div class="details"><h2 id="heading">${d.names[lang]}</h2>
    ${lang?'<p>'+d.names[0]+'</p>':''}
    ${d.variants.length>1?'<p>'+t('choice')+'</p>':''}
    <div id="options"></div></div>`,'detail')
  options(id)
  const frame=$('.hero')
  frame.querySelector('img').loading='eager'
  // Keep the preview in place until the matching crop is decoded.
  const large=new Image()
  large.className='sharp'
  large.alt=''
  large.style.objectPosition='50% '+(photoY[id] ?? 50)+'%'
  large.src='large/'+id+'.webp'
  large.decode().then(()=>{
    if(!frame.isConnected || !modal.open) return
    frame.append(large)
    frame.onclick=()=>viewPhoto(large,d.names[lang])
    frame.disabled=false
  }).catch(()=>{ /* The preview also works offline without a cached large photo. */ })
}
function options(id) {
  const d=dishes.get(id)
  $('#options').innerHTML=d.variants.map((variant,v)=>{
    const key=id+'-'+v
    return `<div class="option"><div>${variant[lang]}<b>${priceText(variant[2])}</b></div>
      ${selection[key]?stepper(key):button('more:'+key,t('add')+' '+variant[lang],icon('plus')+(variant[lang]?'':t('add')),'add')}</div>`
  }).join('')
}
function list(edit=false) {
  let sum=0,partial=false
  const items=Object.entries(selection).map(([key,n])=>{
    const [id,v]=key.split('-').map(Number)
    const d=dishes.get(id),variant=d.variants[v],p=variant[2]
    if(p==null) partial=true
    else sum+=p*n
    return `<div class="line">${photo(id)}<div><strong>${d.names[0]}</strong>
      ${variant[0]?`<em>${variant[0]}</em>`:''}
      ${lang?`<small>${d.names[1]} ${variant[1]}</small>`:''}
      <b>${priceText(p==null?null:p*n)}</b></div>${edit?stepper(key):'<strong>×'+n+'</strong>'}</div>`
  }).join('')
  if(!items) return modal.close()
  show(`<h2 id="heading">${t('show')}</h2>${items}
    ${sum?`<div class="sum">${t(partial?'subtotal':'total')}<b>฿${sum}</b></div>`:''}
    <div class="actions">
    ${button(edit?'list':'edit',t(edit?'tray':'edit'),t(edit?'tray':'edit'),edit?'primary':'')}
    ${edit?button('clear',t('reset'),t('reset')):button('close',t('back'),t('back'),'primary')}
    </div>` ,edit?'sheet editing':'sheet showing')
}
$('#tray').onclick=()=>list()
function change(key,step) {
  const next=(selection[key]||0)+step
  if(next>99) return
  if(next>0) selection[key]=next
  else delete selection[key]
  write('pick',{time:Date.now(),items:selection})
  scheduleReset(Date.now())
  const id=Number(key.split('-')[0])
  const pick=$('#dish-'+id+' .pick')
  if(pick){
    pick.innerHTML=qty(id)||icon('plus')
    pick.classList.toggle('active',!!qty(id))
  }
  updateTray()
  if(modal.open){
    if(modal.classList.contains('editing')){
      const y=modal.scrollTop
      list(true)
      modal.scrollTop=y
    }else options(id)
  }
}
document.addEventListener('click',e=>{
  if(e.target===modal) return modal.close()
  const control=e.target.closest('[data-action]')
  if(!control) return
  const [action,value]=control.dataset.action.split(':')
  switch(action){
    case 'pick':
      if(!qty(+value) && dishes.get(+value).variants.length===1) change(value+'-0',1)
      else detail(+value)
      break
    case 'open': detail(+value); break
    case 'more': change(value,1); break
    case 'less': change(value,-1); break
    case 'list': list(); break
    case 'edit': list(true); break
    case 'clear':
      if(confirm(t('clear'))){
        for(const key of Object.keys(selection)) delete selection[key]
        write('pick',{});modal.close();render()
      }
      break
    case 'category': selectCategory(value); break
    case 'close': modal.close(); break
    case 'layout':
      compact=e.target.closest('svg') ? !!e.target.closest('svg').previousElementSibling : !compact
      write('compact',compact)
      main.classList.toggle('compact',compact)
      break
  }
})
init()

let worker, saving=false, status=''
if('serviceWorker' in navigator && window.isSecureContext){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready)
    .then(reg=>{worker=reg.active}).catch(()=>{})
}
function cacheVersion() {
  return new Promise(resolve=>{
    const channel=new MessageChannel()
    channel.port1.onmessage=e=>resolve(e.data)
    worker.postMessage('cacheName',[channel.port2])
  })
}
function progress(msg) {
  status=msg
  if($('#save')){
    $('#save').textContent=msg
    $('#save').disabled=saving
  }
}
async function saveMenu(){
  if(saving) return
  saving=true
  const urls=[...dishes.keys()].flatMap(id=>['p/'+id+'.webp','large/'+id+'.webp'])
  let done=0
  try{
    const cache=await caches.open(await cacheVersion())
    const queue=urls.slice()
    let failed=false
    await Promise.all(Array.from({length:4},async()=>{
      while(queue.length && !failed){
        const path=queue.shift()
        try{
          if(!await cache.match(path)){
            const response=await fetch(path)
            if(!response.ok||!response.headers.get('content-type')?.startsWith('image/')) throw Error()
            if(!await cache.match(path)) await cache.put(path,response)
          }
          progress(Math.round(100*++done/urls.length)+'%')
        }catch{failed=true}
      }
    }))
    if(failed) throw Error()
    saving=false
    progress(t('saved'))
  }catch{
    saving=false
    progress(t('fail'))
  }
}
$('#info').onclick=()=>{
  show(`<h2 id="heading">Coconuts Café</h2><b>Phuket, Thailand</b>
    <p>${t('hours')}</p><p>${t('use')}</p>
    ${worker?'<button id="save"></button>':''}`,'sheet')
  if($('#save')){
    $('#save').onclick=saveMenu
    progress(saving?status:t('offline'))
  }
}
