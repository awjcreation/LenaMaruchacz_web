(function () {
  'use strict';
  var button = document.querySelector('.menu-toggle');
  var navigation = document.getElementById('navigation');
  if (!button || !navigation) return;

  function setOpen(open) {
    if (open) {
      var groups = navigation.querySelectorAll('details');
      for (var i = 0; i < groups.length; i++) groups[i].open = true;
    }
    navigation.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }

  button.hidden = false;
  setOpen(false);
  button.addEventListener('click', function () { setOpen(navigation.hidden); });
  navigation.addEventListener('click', function (event) {
    var link = event.target.closest('a');
    if (!link) return;
    var href = link.getAttribute('href');
    setOpen(false);
    if (href && href.charAt(0) === '#') {
      var target = document.getElementById(href.slice(1));
      if (!target) return;
      event.preventDefault();
      history.pushState(null, '', href);
      requestAnimationFrame(function () { target.scrollIntoView({block:'start',behavior:'auto'}); });
    }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !navigation.hidden) {
      setOpen(false);
      button.focus();
    }
  });
})();
