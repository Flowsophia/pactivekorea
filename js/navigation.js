/* Pactive navigation: desktop hover + accessible mobile drawer. No jQuery dependency. */
(function () {
  'use strict';
  if (document.documentElement.classList.contains('nav-enhanced')) return;
  document.documentElement.classList.add('nav-enhanced');

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.getElementById('header');
    var gnb = header && header.querySelector('.gnb');
    if (!gnb) return;

    var mobileQuery = window.matchMedia('(max-width: 1199px)');
    var english = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
    var copy = english ? {
      menu: 'MENU', open: 'Open menu', close: 'Close menu',
      expand: 'Show submenu', nav: 'Main navigation'
    } : {
      menu: '메뉴', open: '메뉴 열기', close: '메뉴 닫기',
      expand: '하위 메뉴 열기', nav: '주요 메뉴'
    };
    var parents = [];
    var closeTimer = null;

    function directSubmenu(item) {
      for (var i = 0; i < item.children.length; i++) {
        if (item.children[i].classList.contains('gsub')) return item.children[i];
      }
      return null;
    }
    function directLink(item) {
      for (var i = 0; i < item.children.length; i++) {
        if (item.children[i].tagName === 'A') return item.children[i];
      }
      return null;
    }
    function closeDesktop() {
      clearTimeout(closeTimer);
      parents.forEach(function (item) {
        item.classList.remove('nav-open');
        var link = directLink(item);
        if (link) link.setAttribute('aria-expanded', 'false');
      });
    }
    function openDesktop(item) {
      clearTimeout(closeTimer);
      parents.forEach(function (other) {
        var active = other === item;
        other.classList.toggle('nav-open', active);
        var link = directLink(other);
        if (link) link.setAttribute('aria-expanded', active ? 'true' : 'false');
      });
    }

    var topItems = gnb.children;
    var index = 0;
    for (var i = 0; i < topItems.length; i++) {
      var item = topItems[i];
      var submenu = directSubmenu(item);
      var link = directLink(item);
      if (!submenu || !link) continue;
      index++;
      if (!submenu.id) submenu.id = 'main-submenu-' + index;
      item.classList.add('nav-parent');
      link.setAttribute('aria-haspopup', 'true');
      link.setAttribute('aria-expanded', 'false');
      link.setAttribute('aria-controls', submenu.id);
      parents.push(item);

      /* Only this item's own submenu can be opened. */
      item.addEventListener('mouseenter', function () {
        if (!mobileQuery.matches) openDesktop(this);
      });
      item.addEventListener('mouseleave', function () {
        if (!mobileQuery.matches) {
          clearTimeout(closeTimer);
          closeTimer = setTimeout(closeDesktop, 160);
        }
      });
      item.addEventListener('focusin', function () {
        if (!mobileQuery.matches) openDesktop(this);
      });
      item.addEventListener('focusout', function (event) {
        if (!mobileQuery.matches && !this.contains(event.relatedTarget)) closeDesktop();
      });
      item.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' || event.keyCode === 27) {
          closeDesktop();
          directLink(this).focus();
        }
      });
    }

    /* Build the mobile navigation from the existing menu, preserving all links. */
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'nav-toggle';
    toggle.setAttribute('aria-controls', 'navigation-drawer');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', copy.open);
    toggle.innerHTML = '<span></span><span></span><span></span>';
    header.appendChild(toggle);

    var backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    backdrop.hidden = true;
    var drawer = document.createElement('div');
    drawer.id = 'navigation-drawer';
    drawer.className = 'nav-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', copy.nav);
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = '<div class="nav-drawer-head"><span class="nav-drawer-title">' + copy.menu + '</span><button type="button" class="nav-drawer-close" aria-label="' + copy.close + '">&times;</button></div>';
    var closeButton = drawer.querySelector('.nav-drawer-close');
    var nav = document.createElement('nav');
    nav.className = 'nav-drawer-nav';
    nav.setAttribute('aria-label', copy.nav);
    var menu = gnb.cloneNode(true);
    menu.id = 'mobile-menu-list';
    menu.removeAttribute('aria-label');
    var descendants = menu.querySelectorAll('[id]');
    for (var j = 0; j < descendants.length; j++) descendants[j].removeAttribute('id');
    var mobileItems = menu.children;
    for (var k = 0; k < mobileItems.length; k++) {
      var mobileItem = mobileItems[k];
      var sub = directSubmenu(mobileItem);
      var mainLink = directLink(mobileItem);
      if (!mainLink) continue;
      mainLink.removeAttribute('aria-controls');
      mainLink.removeAttribute('aria-expanded');
      mainLink.removeAttribute('aria-haspopup');
      if (!sub) continue;
      mobileItem.classList.add('nav-mobile-parent');
      var expand = document.createElement('button');
      expand.type = 'button';
      expand.className = 'nav-submenu-toggle';
      expand.setAttribute('aria-label', copy.expand + ': ' + mainLink.textContent.trim());
      expand.setAttribute('aria-expanded', 'false');
      expand.innerHTML = '<span></span>';
      mobileItem.appendChild(expand);
      expand.addEventListener('click', function () {
        var parentItem = this.parentNode;
        var opened = parentItem.classList.toggle('nav-mobile-open');
        this.setAttribute('aria-expanded', opened ? 'true' : 'false');
      });
    }
    nav.appendChild(menu);
    var localeLinks = header.querySelectorAll('.tm a');
    if (localeLinks.length) {
      var locales = document.createElement('div');
      locales.className = 'nav-mobile-languages';
      for (var l = 0; l < localeLinks.length; l++) locales.appendChild(localeLinks[l].cloneNode(true));
      nav.appendChild(locales);
    }
    drawer.appendChild(nav);
    header.parentNode.insertBefore(backdrop, header.nextSibling);
    backdrop.parentNode.insertBefore(drawer, backdrop.nextSibling);
    var container = document.getElementById('container');
    var subContainer = document.getElementById('sub_container');
    var footer = document.getElementById('footer');
    var previousFocus = null;

    function setDrawer(opened) {
      drawer.classList.toggle('is-open', opened);
      toggle.classList.toggle('is-open', opened);
      toggle.setAttribute('aria-expanded', opened ? 'true' : 'false');
      toggle.setAttribute('aria-label', opened ? copy.close : copy.open);
      drawer.setAttribute('aria-hidden', opened ? 'false' : 'true');
      backdrop.hidden = !opened;
      document.body.classList.toggle('nav-drawer-open', opened);
      document.documentElement.classList.toggle('nav-drawer-open', opened);
      [container, subContainer, footer].forEach(function (node) {
        if (node) node.inert = opened;
      });
      if (opened) {
        previousFocus = document.activeElement;
        setTimeout(function () { closeButton.focus(); }, 20);
      } else if (previousFocus && previousFocus.focus) {
        previousFocus.focus();
      }
    }
    toggle.addEventListener('click', function () { setDrawer(!drawer.classList.contains('is-open')); });
    closeButton.addEventListener('click', function () { setDrawer(false); });
    backdrop.addEventListener('click', function () { setDrawer(false); });
    drawer.addEventListener('click', function (event) {
      var target = event.target;
      while (target && target !== drawer && target.tagName !== 'A') target = target.parentNode;
      if (target && target !== drawer) {
        var href = target.getAttribute('href') || '';
        if (href.charAt(0) === '#') setDrawer(false);
      }
    });
    document.addEventListener('keydown', function (event) {
      if (!drawer.classList.contains('is-open')) return;
      if (event.key === 'Escape' || event.keyCode === 27) {
        event.preventDefault();
        setDrawer(false);
        return;
      }
      if (event.key === 'Tab' || event.keyCode === 9) {
        var focusable = drawer.querySelectorAll('a[href], button:not([disabled])');
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    });
    function layoutChanged() {
      closeDesktop();
      if (!mobileQuery.matches && drawer.classList.contains('is-open')) setDrawer(false);
    }
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', layoutChanged);
    else mobileQuery.addListener(layoutChanged);
  });
})();
