// Behaviour for component pages: tabs, format switches, copy buttons, source files and token filters.
// Everything works from data attributes, so any component page can use it.
import { copyText } from './clipboard';

function setupTabs() {
  const tablist = document.querySelector<HTMLElement>('[data-tabs]');
  if (!tablist) return;
  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const ids = tabs.map((t) => t.getAttribute('aria-controls')!);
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
  show(location.hash.slice(1));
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
    if (buttons[0]) choose(buttons[0].dataset.formatBtn!);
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
