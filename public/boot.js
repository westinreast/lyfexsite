// Runs before the page paints. One built file also answers addresses it was not built for (#/plan, /app/claim):
// hide its text until the app has drawn the right page. The rule is src/route.ts.
;(function () {
  var d = document.documentElement
  var page = d.getAttribute('data-page')
  if (!page) return
  var h = location.hash
  var names = ['pricing', 'plan', 'support', 'delete-account', 'unsubscribe', 'macro-calculator']
  var route = 'home'
  var i
  if (h.indexOf('#/') === 0) {
    for (i = 0; i < names.length; i++) if (h.indexOf('#/' + names[i]) === 0) { route = names[i]; break }
  } else if (/\/app\/claim\/?$/.test(location.pathname)) {
    route = 'claim'
  } else {
    var last = location.pathname.replace(/\/+$/, '').split('/').pop() || ''
    if (['pricing', 'support', 'delete-account', 'macro-calculator'].indexOf(last) >= 0) route = last
  }
  if (route !== page) d.classList.add('boot-other')
  // A returning calculator visitor: hold the example numbers back until their own are in.
  else if (page === 'macro-calculator') try { if (localStorage.getItem('lyfex.calc.v1')) d.classList.add('boot-saved') } catch (e) { /* no storage */ }
})()
