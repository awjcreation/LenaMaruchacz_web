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
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !navigation.hidden) {
      setOpen(false);
      button.focus();
    }
  });
})();
