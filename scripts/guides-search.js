const search = document.querySelector('#guide-search')
const category = document.querySelector('#guide-category')
const cards = [...document.querySelectorAll('[data-guide]')]
function filterGuides() {
  const query = search.value.trim().toLowerCase()
  let count = 0
  for (const card of cards) {
    const visible = card.dataset.search.includes(query) && (!category.value || card.dataset.category === category.value)
    card.hidden = !visible
    if (visible) count += 1
  }
  document.querySelector('#no-results').hidden = count > 0
}
search?.addEventListener('input', filterGuides)
category?.addEventListener('change', filterGuides)
