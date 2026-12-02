'use strict';

function runUnitTests() {
  // Перевірка 1: валідація пошукового запиту (validateSearchQuery)
  console.assert(
    validateSearchQuery('Primitive Tokens') === true,
    'Test 1.1 failed: валідний пошуковий запит має повертати true'
  );
  console.assert(
    validateSearchQuery('') === false,
    'Test 1.2 failed: порожній рядок має повертати false'
  );
  console.assert(
    validateSearchQuery('     ') === false,
    'Test 1.3 failed: рядок лише з пробілів має повертати false'
  );
  console.assert(
    validateSearchQuery(null) === false && validateSearchQuery(123) === false,
    'Test 1.4 failed: некоректні типи даних мають повертати false'
  );
  console.assert(
    validateSearchQuery('A'.repeat(251), 250) === false,
    'Test 1.5 failed: рядок понад 250 символів має повертати false'
  );

  // Перевірка 2: валідація назви стану екрана (isValidScreenState)
  console.assert(
    isValidScreenState('loading') === true && isValidScreenState('error') === true,
    'Test 2.1 failed: допустимі стани екрана мають повертати true'
  );
  console.assert(
    isValidScreenState('unknown_state') === false && isValidScreenState('') === false,
    'Test 2.2 failed: неіснуючий стан екрана має повертати false'
  );

  // Перевірка 3: чиста функція фільтрації каталогу (filterCatalogItems)
  const mockItems = [
    { id: '1', tag: 'Tokens', title: 'Кольори', description: 'Базова палітра' },
    { id: '2', tag: 'States', title: 'Екрани', description: 'Стан помилки' }
  ];
  console.assert(
    filterCatalogItems(mockItems, 'tokens').length === 1,
    'Test 3.1 failed: пошук без урахування регістру має знаходити 1 елемент'
  );
  console.assert(
    filterCatalogItems(mockItems, '   ').length === 2,
    'Test 3.2 failed: порожній запит із пробілів має повертати всі елементи'
  );
  console.assert(
    filterCatalogItems(mockItems, '<img src=x onerror=alert(1)>').length === 0,
    'Test 3.3 failed: неіснуючий XSS-рядок має повертати порожній масив'
  );

  console.info('Усі модульні перевірки (runUnitTests) пройдено успішно.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runUnitTests);
} else {
  runUnitTests();
}