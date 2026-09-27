// Behaviour for component pages: tabs, the section rail, format switches, copy buttons,
// source files and token filters.
// Everything works from data attributes, so any component page can use it.
import { copyText } from './clipboard';

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * A panel's section headings. Pictures of components are inert and can hold headings of their
 * own, such as a bottom sheet's title; those are part of the picture, not sections of the page.
 */
const sectionHeadings = (panel: ParentNode) =>
  Array.from(panel.querySelectorAll<HTMLHeadingElement>('h2')).filter((h) => !h.closest('[inert]'));

/** Fills the "On this page" rail with the open tab's headings, and marks the one being read. */
function sectionRail() {
  const rail = document.querySelector<HTMLElement>('[data-section-toc]');
  const list = rail?.querySelector('ul');
  let observer: IntersectionObserver | undefined;
  return (panel: HTMLElement) => {
    if (!rail || !list) return;
    observer?.disconnect();
    const headings = sectionHeadings(panel);
    list.replaceChildren(
      ...headings.map((h) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${h.id}`;
        a.textContent = h.textContent;
        li.append(a);
        return li;
      }),
    );
    rail.hidden = headings.length < 2;
    const links = Array.from(list.querySelectorAll('a'));
    const mark = (id: string) =>
      links.forEach((a) =>
        a.getAttribute('href') === `#${id}`
          ? a.setAttribute('aria-current', 'location')
          : a.removeAttribute('aria-current'),
      );
    if (headings[0]) mark(headings[0].id);
    observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible[0]) mark((visible[0].target as HTMLElement).id);
      },
      { rootMargin: '-140px 0px -60% 0px' },
    );
    headings.forEach((h) => observer!.observe(h));
  };
}

function setupTabs() {
  const tablist = document.querySelector<HTMLElement>('[data-tabs]');
  if (!tablist) return;
  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const ids = tabs.map((t) => t.getAttribute('aria-controls')!);
  // Only this page's sections: other components' folders list the same section names.
  const sidebarLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-nav-section]'),
  ).filter((a) => a.pathname === location.pathname);
  const updateRail = sectionRail();
  // Give every section heading an id up front, so a link such as #anatomy works from the start.
  ids.forEach((panelId) => {
    const panel = document.getElementById(panelId);
    if (!panel) return;
    sectionHeadings(panel).forEach((h) => {
      if (!h.id) h.id = slugify(h.textContent ?? '');
    });
  });

  const show = (id: string, focus = false) => {
    const target = ids.includes(id) ? id : ids[0]!;
    tabs.forEach((tab) => {
      const selected = tab.getAttribute('aria-controls') === target;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    ids.forEach((panelId) => {
      const panel = document.getElementById(panelId);
      if (panel) panel.hidden = panelId !== target;
    });
    sidebarLinks.forEach((a) =>
      a.dataset.navSection === target
        ? a.setAttribute('aria-current', 'true')
        : a.removeAttribute('aria-current'),
    );
    updateRail(document.getElementById(target)!);
  };

  // A hash can name a tab (#code) or anything inside one (#anatomy): open its tab, then go there.
  const go = (hash: string, scroll: boolean) => {
    const el = hash ? document.getElementById(hash) : null;
    const panel = el?.closest<HTMLElement>('[role="tabpanel"]');
    show(panel?.id ?? hash);
    if (scroll && el) el.scrollIntoView({ block: 'start' });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('aria-controls')!;
      show(id);
      history.replaceState(null, '', `#${id}`);
    });
    tab.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length]!;
      show(next.getAttribute('aria-controls')!, true);
    });
  });
  window.addEventListener('hashchange', () => go(location.hash.slice(1), true));
  go(location.hash.slice(1), Boolean(location.hash));
}

function setupFormats() {
  document.querySelectorAll<HTMLElement>('[data-formats]').forEach((group) => {
    const buttons = group.querySelectorAll<HTMLButtonElement>('[data-format-btn]');
    const choose = (format: string) => {
      buttons.forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.formatBtn === format)),
      );
      group.querySelectorAll<HTMLElement>('[data-format]').forEach((el) => {
        el.hidden = el.dataset.format !== format;
      });
    };
    buttons.forEach((b) => b.addEventListener('click', () => choose(b.dataset.formatBtn!)));
    const initial = group.querySelector<HTMLButtonElement>('[data-format-default]') ?? buttons[0];
    if (initial) choose(initial.dataset.formatBtn!);
  });
}

function setupCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
    const label = button.querySelector('span');
    button.addEventListener('click', async () => {
      const scope = button.closest('[data-formats], [data-code-panel]') ?? document;
      const source = Array.from(scope.querySelectorAll<HTMLElement>('[data-copy-source]')).find(
        (el) => !el.closest('[hidden]'),
      );
      if (!source || !label) return;
      const text = source.dataset.copyText ?? source.textContent ?? '';
      const ok = await copyText(text, source);
      button.classList.toggle('is-done', ok);
      label.textContent = ok ? 'Copied' : 'Selected, press ⌘C';
      setTimeout(() => {
        button.classList.remove('is-done');
        label.textContent = 'Copy';
      }, 1800);
    });
  });
}

function setupTokenFilters() {
  document.querySelectorAll<HTMLElement>('[data-token-table]').forEach((table) => {
    const chips = table.querySelectorAll<HTMLButtonElement>('[data-token-filter]');
    chips.forEach((chip) =>
      chip.addEventListener('click', () => {
        const group = chip.dataset.tokenFilter!;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        table.querySelectorAll<HTMLElement>('[data-token-group]').forEach((row) => {
          row.hidden = group !== 'all' && row.dataset.tokenGroup !== group;
        });
      }),
    );
  });
}

function setupFileExpand() {
  document.querySelectorAll<HTMLButtonElement>('[data-file-expand]').forEach((button) => {
    const file = button.closest<HTMLElement>('.file');
    if (!file) return;
    const collapsed = button.textContent!.trim();
    button.addEventListener('click', () => {
      const open = file.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? 'Show less' : collapsed;
      if (!open) file.scrollIntoView({ block: 'nearest' });
    });
  });
}

setupTabs();
setupFormats();
setupFileExpand();
setupCopy();
setupTokenFilters();
