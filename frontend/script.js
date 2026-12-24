const TOTAL = 30;

async function fetchState() {
  try {
    const res = await fetch('/api/state');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return (await res.json()).opened;
  } catch (e) {
    console.warn('Не удалось получить состояние, используем пустое:', e);
    return Array(TOTAL).fill(false);
  }
}

async function openDay(day) {
  try {
    const res = await fetch('/api/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return (await res.json()).opened;
  } catch (e) {
    console.warn('Не удалось сохранить открытие:', e);
    return null;
  }
}

async function closeDay(day) {
  try {
    const res = await fetch('/api/close', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return (await res.json()).opened;
  } catch (e) {
    console.warn('Не удалось сохранить закрытие:', e);
    return null;
  }
}

function makeCell(day, opened) {
  const cell = document.createElement('div');
  cell.className = 'cell' + (opened ? ' opened' : '');
  cell.dataset.day = day;
  cell.innerHTML = `
    <div class="front">${day}</div>
    <div class="back"><img src="images/${day}.webp" alt="День ${day}"></div>
  `;
  cell.addEventListener('click', async () => {
    if (cell.classList.contains('opened')) {
      // Повторный клик — закрываем обратно цифрой
      cell.classList.remove('opened');
      closeModal();
      await closeDay(day);
      return;
    }
    // Первый клик — открываем, сохраняем, показываем фото в центре
    cell.classList.add('opened');
    await openDay(day);
    openModal(day);
  });
  return cell;
}

function render(opened) {
  const walls = document.getElementById('walls');
  walls.innerHTML = '';
  for (let day = 1; day <= TOTAL; day++) {
    walls.appendChild(makeCell(day, opened[day - 1]));
  }
}

async function init() {
  const opened = await fetchState();
  render(opened);
  // Предзагрузка картинок
  for (let day = 1; day <= TOTAL; day++) {
    const img = new Image();
    img.src = `images/${day}.webp`;
  }
  // Показываем сцену, когда всё отрисовано
  document.querySelector('.scene').classList.add('ready');
}

/* --- Модальное окно --- */
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modal-img');
const modalClose = document.getElementById('modal-close');

function openModal(day) {
  modalImg.src = `images/${day}.webp`;
  modalImg.alt = `День ${day}`;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  modalImg.src = '';
}

if (modalClose) modalClose.addEventListener('click', closeModal);
if (modal) modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

init();