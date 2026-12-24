const locales = document.currentScript.dataset.locales.split(' ');

const pathOf = (tag) => {
  const language = tag.toLowerCase().split('-')[0];
  return { iw: 'he', pt: 'pt-br' }[language] ?? language;
};

const wanted = (navigator.languages ?? []).map(pathOf).find((path) => locales.includes(path));
location.replace(`${wanted ?? 'en'}/`);
