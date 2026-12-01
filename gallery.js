const data = window.GALLERY_DATA;
const byId = id => document.getElementById(id);
const gallery = byId('gallery');
const dialog = byId('detail');
const detailImages = byId('detailImages');
const revisedOnly = byId('revisedOnly');
let tab = 'dialogue';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const imageFigure = (image, lazy = false) => `<figure>
  <img src="${escape(image.file)}" alt="${escape(image.label)}" ${lazy ? 'loading="lazy"' : ''}>
  <figcaption>${escape(image.label)}</figcaption>
</figure>`;

byId('stats').innerHTML = `<span><strong>${data.people}</strong>名角色</span>
  <span><strong>${data.dialogue.length}</strong>组对话</span>
  <span><strong>${data.dialogue.reduce((count, item) => count + item.images.length, 0)}</strong>张表情</span>
  <span><strong>${data.armed.length}</strong>张持械／持物</span>`;

function showDetail(item) {
  byId('detailTitle').textContent = [item.name, item.variant].filter(Boolean).join(' · ');
  detailImages.className = 'detail-grid ' + (item.images.length === 1 ? 'single-image' : 'two-images');
  detailImages.innerHTML = item.images.map(image => `<div class="stage">${imageFigure(image)}</div>`).join('');
  dialog.showModal();
}

function renderCard(item, index) {
  const label = [item.name, item.variant].filter(Boolean).join(' ');
  return `<article class="card">
    <div class="card-head"><h2>${escape(item.name)}</h2>${item.revised ? '<span class="badge">已返修</span>' : ''}</div>
    ${item.variant ? `<p class="variant">${escape(item.variant)}</p>` : ''}
    <div class="stage" data-index="${index}" tabindex="0" role="button" aria-label="放大 ${escape(label)}">
      ${item.images.map(image => imageFigure(image, true)).join('')}
    </div>
  </article>`;
}

function render() {
  const needle = byId('search').value.trim().toLowerCase();
  const isArmed = tab === 'armed';
  const revisions = !isArmed && revisedOnly.getAttribute('aria-pressed') === 'true';
  revisedOnly.disabled = isArmed;
  const items = data[tab].filter(item =>
    (!revisions || item.revised) &&
    [item.name, item.id, item.variant].join(' ').toLowerCase().includes(needle));
  byId('result').textContent = isArmed ? `显示 ${items.length} 张持械／持物立绘` : `显示 ${items.length} 组对话立绘`;
  gallery.className = isArmed ? 'grid armed' : 'grid';
  gallery.innerHTML = items.map(renderCard).join('') || '<p class="empty">没有匹配的立绘。</p>';
  for (const stage of gallery.querySelectorAll('[data-index]')) {
    const open = () => showDetail(items[Number(stage.dataset.index)]);
    stage.onclick = open;
    stage.onkeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    };
  }
}

function changeTab(kind) {
  tab = kind;
  byId('dialogueTab').setAttribute('aria-pressed', String(kind === 'dialogue'));
  byId('armedTab').setAttribute('aria-pressed', String(kind === 'armed'));
  render();
}

byId('dialogueTab').onclick = () => changeTab('dialogue');
byId('armedTab').onclick = () => changeTab('armed');
byId('search').oninput = render;
revisedOnly.onclick = () => {
  revisedOnly.setAttribute('aria-pressed', String(revisedOnly.getAttribute('aria-pressed') !== 'true'));
  render();
};
byId('background').onchange = event => {
  document.body.classList.remove('solid', 'light', 'dark');
  if (event.target.value !== 'checker') document.body.classList.add('solid', event.target.value);
};
byId('closeDetail').onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  const {left, right, top, bottom} = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)) {
    dialog.close();
  }
});
render();
