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

  // Keep a selected section aligned while the mobile browser toolbar settles.
  var pinned = null, pinUntil = 0, resizeFrame = 0;
  function pin(target) {
    pinned = target;
    pinUntil = performance.now() + 1200;
  }
  function realign() {
    if (!pinned || performance.now() > pinUntil) return;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(function () {
      if (pinned && performance.now() <= pinUntil)
        pinned.scrollIntoView({block:'start',behavior:'auto'});
    });
  }
  window.addEventListener('resize', realign);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', realign);
  ['touchstart','wheel','pointerdown','keydown'].forEach(function (name) {
    window.addEventListener(name, function () { pinned = null; }, {passive:true});
  });
  document.addEventListener('click', function (event) {
    var a = event.target.closest('a[href^="#"]');
    if (!a) return;
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (target) pin(target);
  });
  if (location.hash) {
    var initial = document.getElementById(location.hash.slice(1));
    if (initial) pin(initial);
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
