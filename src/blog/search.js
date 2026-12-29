// The blog listing's search box, the only script on a blog page. Each card carries its own words in data-find.
(function () {
  var box = document.getElementById('blog-search')
  var none = document.getElementById('blog-none')
  var head = document.getElementById('blog-list-head')
  var cards = document.querySelectorAll('[data-find]')
  if (!box || !none || !head) return
  function run() {
    var words = box.value.toLowerCase().split(/\s+/).filter(Boolean)
    var shown = 0
    cards.forEach(function (c) {
      var hit = words.every(function (w) { return c.getAttribute('data-find').indexOf(w) >= 0 })
      c.hidden = !hit
      if (hit) shown++
    })
    head.textContent = words.length ? shown + (shown === 1 ? ' article' : ' articles') : 'Recent articles'
    none.hidden = shown > 0
  }
  box.addEventListener('input', run)
  box.parentNode.hidden = false
  run() // the browser may put back what was typed before
})()
