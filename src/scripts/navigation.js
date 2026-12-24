const tileOf = (url) => document.querySelector(`.grid a[href="${new URL(url).pathname}"] img`);

const shareTile = async (transition, url, phase) => {
  transition?.ready.catch(() => {});
  const tile = transition && url && tileOf(url);
  if (!tile) return;
  tile.style.viewTransitionName = 'wallpaper';
  await transition[phase].catch(() => {});
  tile.style.viewTransitionName = '';
};

addEventListener('pageswap', (event) =>
  shareTile(event.viewTransition, event.activation?.entry.url, 'finished'),
);

addEventListener('pagereveal', (event) =>
  shareTile(event.viewTransition, window.navigation?.activation?.from?.url, 'ready'),
);

addEventListener('click', (event) => {
  const back = event.target.closest?.('[data-back]');
  if (!back || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const history = window.navigation;
  const previous = history?.entries()[history.currentEntry.index - 1];
  if (previous?.url !== back.href) return;
  event.preventDefault();
  history.back();
});

addEventListener('change', (event) => {
  const count = event.target.dataset?.count;
  if (count) document.getElementById('count').textContent = count;
});
