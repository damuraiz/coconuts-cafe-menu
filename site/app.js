const copy = {
  en: {
    place: 'Phuket, Thailand', all: 'All', breakfast: 'Breakfast', thai: 'Thai food', drinks: 'Drinks',
    saved: 'Favourites', empty: 'Tap the heart on a dish to save it here.', close: 'Close',
    demo: 'Sample menu · Photos, dishes and prices are illustrative.'
  },
  ru: {
    place: 'Пхукет, Таиланд', all: 'Всё', breakfast: 'Завтраки', thai: 'Тайское', drinks: 'Напитки',
    saved: 'Избранное', empty: 'Нажми на сердечко рядом с блюдом, чтобы сохранить его здесь.', close: 'Закрыть',
    demo: 'Демоменю · Фотографии, блюда и цены приведены для примера.'
  }
}
const paths = {
  place: 'M20 10Q20 15 12 22Q4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q4 12 12 22Q20 12 12 2',
  heart: 'M12 21 3 12C-2 5 7-1 12 6C17-1 26 5 21 12Z',
  breakfast: 'M2 18h20M6 15a6 6 0 0 1 12 0M12 3v2M3 6l2 2M21 6l-2 2M6 21h12',
  thai: 'M2 11h20q-2 9-10 9T2 11M9 21h6M7 11l12-9M12 11l10-6',
  drinks: 'M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M7 2v2m4-2v2m4-2v2'
}
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`
const find = selector => document.querySelector(selector)
const language = find('#language')
const dialog = find('dialog')
const menu = find('#menu')
const saved = find('#saved')
const groups = ['breakfast', 'thai', 'drinks']
let filter = 'all'
let favourites = new Set()
try {
  language.value = localStorage.getItem('coconuts.lang') === 'ru' ? 'ru' : 'en'
  favourites = new Set(JSON.parse(localStorage.getItem('coconuts.saved')))
} catch { /* Storage is optional in private browsing. */ }

function card(dish, expanded = false) {
  const [name, description] = dish[language.value]
  const content = `<img src="photos/${dish.photo}.jpg" alt="">
    <span class="title"><strong ${expanded ? 'id="dishName"' : ''}>${name}</strong><b>฿${dish.price}</b></span>
    <span class="description">${description}</span>`
  if (expanded) return content
  return `<article>
    <button class="dish" data-id="${dish.id}">${content}</button>
    <button class="heart" data-save="${dish.id}" aria-label="${copy[language.value].saved} · ${name}"
      aria-pressed="${favourites.has(dish.id)}">${icon('heart')}</button>
  </article>`
}

function render() {
  const lang = language.value
  const labels = copy[lang]
  document.documentElement.lang = lang
  find('#place').innerHTML = icon('place') + labels.place
  find('#globe').innerHTML = icon('globe')
  find('#categories').innerHTML = ['all', ...groups].map(group =>
    `<button data-group="${group}" aria-pressed="${group === filter}">${group === 'all' ? '' : icon(group)}${labels[group]}</button>`
  ).join('')
  saved.innerHTML = icon('heart') + '<span>' + labels.saved + '</span>'
  saved.setAttribute('aria-label', labels.saved)
  saved.setAttribute('aria-pressed', filter === 'saved')
  find('#close').setAttribute('aria-label', labels.close)
  find('footer').textContent = labels.demo
  const sections = filter === 'all' ? groups : [filter]
  menu.innerHTML = sections.map(group => {
    const items = dishes.filter(d => group === 'saved' ? favourites.has(d.id) : d.category === group)
    return `<section><h2>${labels[group]}</h2><div class="grid">${items.map(d => card(d)).join('')}</div>
      ${items.length ? '' : '<p>' + labels.empty + '</p>'}</section>`
  }).join('')
}

language.onchange = () => {
  render()
  try { localStorage.setItem('coconuts.lang', language.value) } catch {}
}
find('nav').onclick = event => {
  const button = event.target.closest('button')
  if (!button) return
  filter = button.dataset.group || 'saved'
  render()
  find('nav [aria-pressed="true"]').focus({preventScroll:true})
  window.scrollTo(0, 0)
}
menu.onclick = event => {
  const button = event.target.closest('button')
  if (!button) return
  const {id, save} = button.dataset
  if (save) {
    if (favourites.has(save)) favourites.delete(save)
    else favourites.add(save)
    try { localStorage.setItem('coconuts.saved', JSON.stringify([...favourites])) } catch {}
    button.setAttribute('aria-pressed', favourites.has(save))
    if (filter === 'saved') render()
  } else {
    find('#detail').innerHTML = card(dishes.find(d => d.id === id), true)
    dialog.showModal()
  }
}
find('#close').onclick = () => dialog.close()
dialog.onclick = event => { if (event.target === dialog) dialog.close() }
render()
