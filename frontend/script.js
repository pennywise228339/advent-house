const TOTAL = 31;
const WALL_DAYS = 30;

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

function makeCell(day, opened) {
  const cell = document.createElement('div');
  cell.className = 'cell' + (opened ? ' opened' : '');
  cell.dataset.day = day;
  cell.innerHTML = `
    <div class="front">${day}</div>
    <div class="back"><img src="images/${day}.png" alt="День ${day}"></div>
  `;
  cell.addEventListener('click', async () => {
    if (cell.classList.contains('opened')) return;
    cell.classList.add('opened');
    await openDay(day);
  });
  return cell;
}

function render(opened) {
  const walls = document.getElementById('walls');
  walls.innerHTML = '';
  for (let day = 1; day <= WALL_DAYS; day++) {
    walls.appendChild(makeCell(day, opened[day - 1]));
  }
  const attic = document.querySelector('.attic-window');
  if (attic) {
    if (opened[30]) attic.classList.add('opened');
    attic.addEventListener('click', async () => {
      if (attic.classList.contains('opened')) return;
      attic.classList.add('opened');
      await openDay(31);
    });
  }
}

async function init() {
  const opened = await fetchState();
  render(opened);
}

document.getElementById('reset')?.addEventListener('click', async () => {
  if (!confirm('Сбросить прогресс? Все окна закроются.')) return;
  await fetch('/api/reset', { method: 'POST' });
  location.reload();
});

init();