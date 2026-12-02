'use strict';

/* ==========================================================================
   ЧИСТІ ФУНКЦІЇ БІЗНЕС-ЛОГІКИ ТА ВАЛІДАЦІЇ (Для модульного тестування)
   ========================================================================== */
const ALLOWED_SCREEN_STATES = ['content', 'loading', 'empty', 'error'];

/**
 * Перевіряє валідність пошукового запиту (чиста функція без DOM-залежностей).
 */
function validateSearchQuery(value, maxLength = 250) {
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= maxLength;
}

/**
 * Перевіряє, чи є назва стану екрана допустимою.
 */
function isValidScreenState(stateName) {
  return typeof stateName === 'string' && ALLOWED_SCREEN_STATES.includes(stateName);
}

/**
 * Фільтрує масив елементів каталогу за рядком запиту (чиста функція).
 */
function filterCatalogItems(items, rawQuery) {
  if (!Array.isArray(items)) {
    return [];
  }
  if (typeof rawQuery !== 'string' || rawQuery.trim() === '') {
    return [...items];
  }
  const query = rawQuery.trim().toLowerCase();
  return items.filter((item) => {
    return (
      item.title.toLowerCase().includes(query) ||
      item.tag.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query)
    );
  });
}

/* ==========================================================================
   ІНІЦІАЛІЗАЦІЯ ДОДАТКУ
   ========================================================================== */
function initApp() {
  const INITIAL_ITEMS = [
    {
      id: 'MOD-01',
      tag: 'Primitive Tokens',
      title: 'Базова шкала кольорів та відступів',
      description: 'Сирі значення палітри, типографіки та модульної сітки відступів у блоці :root.'
    },
    {
      id: 'MOD-02',
      tag: 'Semantic Tokens',
      title: 'Семантичне відображення ролей',
      description: 'Абстрактні змінні фону, тексту й статусів, що забезпечують перемикання тем.'
    },
    {
      id: 'MOD-03',
      tag: 'Screen States',
      title: 'Життєвий цикл станів екрана',
      description: 'Керування відображенням Loading, Content, Empty та Error без перезавантаження.'
    },
    {
      id: 'MOD-04',
      tag: 'Component Tokens',
      title: 'Ізольовані токени компонентів',
      description: 'Прив’язка кнопок, полів введення та карток до семантичних токенів системи.'
    }
  ];

  let catalogItems = [...INITIAL_ITEMS];
  let loadingTimerId = null;

  /* --------------------------------------------------------------------------
     Перемикач теми (Light / Dark Theme через [data-theme])
     -------------------------------------------------------------------------- */
  const themeToggleBtn = document.getElementById('theme-toggle');

  themeToggleBtn.addEventListener('click', () => {
    const rootElement = document.documentElement;
    const isDark = rootElement.dataset.theme === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';

    rootElement.dataset.theme = nextTheme;
    themeToggleBtn.textContent = nextTheme === 'dark' ? 'Світла тема' : 'Темна тема';
    themeToggleBtn.setAttribute('aria-pressed', String(nextTheme === 'dark'));
  });

  /* --------------------------------------------------------------------------
     SPA-навігація між Каталогом та UI-Kit
     -------------------------------------------------------------------------- */
  const mainNav = document.getElementById('main-nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const appViews = document.querySelectorAll('.app-view');

  mainNav.addEventListener('click', (event) => {
    const link = event.target.closest('.nav-link');
    if (!link) return;

    event.preventDefault();
    const targetViewId = link.dataset.view;

    appViews.forEach((view) => {
      view.classList.toggle('is-hidden', view.id !== targetViewId);
    });

    navLinks.forEach((item) => {
      const isActive = item.dataset.view === targetViewId;
      item.classList.toggle('is-active', isActive);
      if (isActive) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
    });
  });

  /* --------------------------------------------------------------------------
     Керування станами екрана (renderState) та картками
     -------------------------------------------------------------------------- */
  const stateViews = document.querySelectorAll('.state-view');
  const stateButtons = document.querySelectorAll('[data-set-state]');
  const cardsContainer = document.getElementById('cards-container');
  const searchInput = document.getElementById('search-input');
  const emptyStateMessage = document.getElementById('empty-state-message');

  function renderState(stateName) {
    if (!isValidScreenState(stateName)) return;

    stateViews.forEach((block) => {
      block.classList.toggle('is-hidden', block.dataset.state !== stateName);
    });

    stateButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.setState === stateName);
    });
  }

  function renderCards(itemsToRender, currentQuery = '') {
    cardsContainer.replaceChildren();

    if (itemsToRender.length === 0) {
      const trimmedQuery = currentQuery.trim();
      if (trimmedQuery.length > 0) {
        // Безпечний вивід через textContent (захист від XSS-ін'єкцій)
        emptyStateMessage.textContent = `За запитом «${trimmedQuery}» елементів не знайдено. Відновіть початковий набір даних.`;
      } else {
        emptyStateMessage.textContent =
          'Усі елементи каталогу було видалено. Відновіть початковий набір даних.';
      }
      renderState('empty');
      return;
    }

    const fragment = document.createDocumentFragment();

    itemsToRender.forEach((item) => {
      const article = document.createElement('article');
      article.className = 'card';

      const bodyDiv = document.createElement('div');

      const tagSpan = document.createElement('span');
      tagSpan.className = 'card__tag';
      tagSpan.textContent = item.tag;

      const titleH3 = document.createElement('h3');
      titleH3.className = 'card__title';
      titleH3.textContent = item.title;

      const descP = document.createElement('p');
      descP.className = 'card__text';
      descP.textContent = item.description;

      bodyDiv.append(tagSpan, titleH3, descP);

      const footerDiv = document.createElement('div');
      footerDiv.className = 'card__footer';

      const metaSpan = document.createElement('span');
      metaSpan.className = 'card__meta';
      metaSpan.textContent = item.id;

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn--danger';
      deleteBtn.textContent = 'Видалити';
      deleteBtn.dataset.deleteId = item.id;

      footerDiv.append(metaSpan, deleteBtn);
      article.append(bodyDiv, footerDiv);
      fragment.appendChild(article);
    });

    cardsContainer.appendChild(fragment);
    renderState('content');
  }

  function applyFilter() {
    const rawQuery = searchInput.value;
    const filtered = filterCatalogItems(catalogItems, rawQuery);
    renderCards(filtered, rawQuery);
  }

  /* --------------------------------------------------------------------------
     Імітація асинхронного завантаження (setTimeout 1.6 c)
     -------------------------------------------------------------------------- */
  function simulateAsyncLoad() {
    if (loadingTimerId !== null) {
      window.clearTimeout(loadingTimerId);
    }

    renderState('loading');

    loadingTimerId = window.setTimeout(() => {
      if (catalogItems.length === 0) {
        catalogItems = [...INITIAL_ITEMS];
      }
      searchInput.value = '';
      renderCards(catalogItems);
      loadingTimerId = null;
    }, 1600);
  }

  /* --------------------------------------------------------------------------
     Обробники подій
     -------------------------------------------------------------------------- */
  stateButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (loadingTimerId !== null) {
        window.clearTimeout(loadingTimerId);
        loadingTimerId = null;
      }

      const targetState = button.dataset.setState;
      if (targetState === 'content') {
        if (catalogItems.length === 0) {
          catalogItems = [...INITIAL_ITEMS];
        }
        renderCards(catalogItems, searchInput.value);
      } else {
        if (targetState === 'empty') {
          emptyStateMessage.textContent =
            'За вашим запитом немає збігів або всі елементи каталогу було видалено. Відновіть початковий набір даних.';
        }
        renderState(targetState);
      }
    });
  });

  searchInput.addEventListener('input', applyFilter);

  cardsContainer.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('[data-delete-id]');
    if (!deleteBtn) return;

    const idToDelete = deleteBtn.dataset.deleteId;
    catalogItems = catalogItems.filter((item) => item.id !== idToDelete);
    applyFilter();
  });

  document.getElementById('btn-reset-empty').addEventListener('click', () => {
    catalogItems = [...INITIAL_ITEMS];
    searchInput.value = '';
    renderCards(catalogItems);
  });

  document.getElementById('btn-refresh').addEventListener('click', simulateAsyncLoad);
  document.getElementById('btn-retry-error').addEventListener('click', simulateAsyncLoad);

  renderCards(catalogItems);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}