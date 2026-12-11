'use strict';

const filters = document.querySelector('[data-post-filters]');
const list = document.querySelector('[data-post-list]');
const status = document.querySelector('[data-filter-status]');

if (filters && list && status) {
  const buttons = Array.from(filters.querySelectorAll('button[data-category]'));
  const rows = Array.from(list.querySelectorAll('[data-categories]'));

  function showCategory(category) {
    let visibleCount = 0;

    for (const row of rows) {
      const matches = !category || row.dataset.categories.split(' ').includes(category);
      row.hidden = !matches;
      if (matches) visibleCount += 1;
    }

    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.category === category));
    }

    list.hidden = visibleCount === 0;
    status.textContent = visibleCount ? `${visibleCount} 篇文章` : '这个分类暂无文章。';
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const category = button.dataset.category;
      const url = new URL(location.href);

      if (category) {
        url.searchParams.set('category', category);
      } else {
        url.searchParams.delete('category');
      }

      history.replaceState(null, '', url);
      showCategory(category);
    });
  }

  const requestedCategory = new URL(location.href).searchParams.get('category');
  const knownCategory = buttons.some(button => button.dataset.category === requestedCategory);
  showCategory(knownCategory ? requestedCategory : '');
  filters.hidden = false;
}
