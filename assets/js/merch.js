'use strict';
// Approved composite mockups downloaded from “Hablar de merchandising”.
// CSS frames show each existing shirt without recolouring or altering its design.
const merchImages = {
  'good-groove': 'assets/img/merch/good-groove-approved.png',
  originality: 'assets/img/merch/originality-approved.png'
};
const merchFrames = {
  black: [0, 0, .5, .64],
  cream: [0, .64, .25, .36],
  navy: [.25, .64, .25, .36],
  burgundy: [.5, .64, .25, .36],
  olive: [.75, .64, .25, .36],
  back: [.5, 0, .5, .64]
};
const merchColours = [
  {id:'black', name:'Negre', hex:'#171717'},
  {id:'cream', name:'Crema', hex:'#eee3cd'},
  {id:'navy', name:'Blau marí', hex:'#202e46'},
  {id:'burgundy', name:'Bordeus', hex:'#742d3c'},
  {id:'olive', name:'Verd oliva', hex:'#68704a'}
];
const zoomDialog = document.createElement('dialog');
zoomDialog.className = 'image-zoom';
zoomDialog.setAttribute('aria-labelledby', 'zoom-title');
zoomDialog.innerHTML = '<header class="zoom-header"><h2 id="zoom-title">Detall de la imatge</h2><button type="button" class="zoom-close" aria-label="Tanca la imatge ampliada">Tanca ✕</button></header><p id="zoom-help">Amplia i desplaça la imatge per veure’n els detalls.</p><div class="zoom-controls"><button type="button" data-zoom-out aria-label="Redueix la imatge">−</button><label for="image-zoom-level">Zoom <output id="zoom-value" for="image-zoom-level">100%</output></label><input id="image-zoom-level" type="range" min="1" max="3" step="0.25" value="1"><button type="button" data-zoom-in aria-label="Amplia la imatge">+</button></div><div class="zoom-viewport" tabindex="0" role="region" aria-label="Imatge ampliada; desplaça per explorar" aria-describedby="zoom-help"><div class="zoom-content"></div></div>';
document.body.append(zoomDialog);
const zoomRange = zoomDialog.querySelector('input');
const zoomContent = zoomDialog.querySelector('.zoom-content');
let zoomOpener;
function setZoom(value) {
  const level = Math.max(1, Math.min(3, Number(value)));
  zoomRange.value = String(level);
  zoomContent.style.width = `${level * 100}%`;
  zoomDialog.querySelector('output').textContent = `${Math.round(level * 100)}%`;
  zoomDialog.querySelector('[data-zoom-out]').disabled = level === 1;
  zoomDialog.querySelector('[data-zoom-in]').disabled = level === 3;
}
zoomRange.addEventListener('input', () => setZoom(zoomRange.value));
zoomDialog.querySelector('[data-zoom-out]').addEventListener('click', () => setZoom(Number(zoomRange.value) - .25));
zoomDialog.querySelector('[data-zoom-in]').addEventListener('click', () => setZoom(Number(zoomRange.value) + .25));
zoomDialog.querySelector('.zoom-close').addEventListener('click', () => zoomDialog.close());
zoomDialog.addEventListener('click', event => {
  if (event.target !== zoomDialog) return;
  const rect = zoomDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) zoomDialog.close();
});
zoomDialog.addEventListener('close', () => {
  document.body.classList.remove('zoom-open');
  zoomContent.replaceChildren();
  if (zoomOpener?.isConnected) zoomOpener.focus({preventScroll:true});
});
function addMagnifier(imageElement, description) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'magnify-image';
  button.setAttribute('aria-label', `Amplia la imatge: ${description}`);
  button.setAttribute('aria-haspopup', 'dialog');
  imageElement.before(button);
  button.append(imageElement);
  const badge = document.createElement('span');
  badge.className = 'magnify-badge';
  badge.setAttribute('aria-hidden', 'true');
  badge.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 6v8M6 10h8"/></svg> Amplia';
  button.append(badge);
  button.addEventListener('click', () => {
    zoomOpener = button;
    zoomDialog.querySelector('h2').textContent = description;
    zoomContent.replaceChildren(imageElement.cloneNode(true));
    setZoom(1);
    document.body.classList.add('zoom-open');
    zoomDialog.showModal();
    zoomDialog.querySelector('.zoom-viewport').scrollTo(0,0);
  });
}

document.querySelectorAll('.approved-art > img, .approved-art .mockup-crop').forEach(image => addMagnifier(image, image.matches('img') ? image.alt : image.querySelector('img').alt));
document.querySelectorAll('[data-product]').forEach(section => {
  const product = section.dataset.product;
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'colour-picker';
  const legend = document.createElement('legend');
  legend.textContent = 'Colors previstos';
  fieldset.append(legend);
  const options = document.createElement('div');
  options.className = 'colour-options';
  merchColours.forEach((colour, index) => {
    const label = document.createElement('label');
    label.className = 'colour-option';
    const input = document.createElement('input');
    input.type = 'radio'; input.name = `${product}-colour`;
    input.value = colour.id; input.checked = index === 0;
    const swatch = document.createElement('span');
    swatch.className = 'swatch'; swatch.setAttribute('aria-hidden','true');
    swatch.style.setProperty('--swatch', colour.hex);
    label.append(input, swatch, document.createTextNode(colour.name));
    options.append(label);
  });
  fieldset.append(options);
  section.querySelector('[data-colour-picker]').append(fieldset);
  function update() {
    const colourId = fieldset.querySelector('input:checked').value;
    const colour = merchColours.find(item => item.id === colourId);
    const viewId = section.querySelector('.view-picker input:checked').value;
    const view = viewId === 'front' ? 'Davant' : 'Darrere';
    const area = section.querySelector('[data-image-area]');
    area.replaceChildren();
    const pending = () => {
      const message = document.createElement('p');
      message.textContent = 'Fotografia del producte pendent';
      return message;
    };
    // Both designs share the same approved small back logo and Instagram.
    const src = viewId === 'back' ? merchImages.originality : merchImages[product];
    if (src) {
      const [x,y,width,height] = merchFrames[viewId === 'back' ? 'back' : colourId];
      const frame = document.createElement('div');
      frame.className = 'mockup-crop';
      frame.style.setProperty('--crop-ratio', String(width * 1.5 / height));
      const img = document.createElement('img');
      img.alt = `${section.querySelector('h2').textContent} · ${viewId === 'back' ? 'Negre · Darrere, referència del logo i Instagram' : colour.name + ' · Davant'} · Maqueta aprovada`;
      img.style.width = `${100 / width}%`;
      img.style.left = `${-x / width * 100}%`;
      img.style.top = `${-y / height * 100}%`;
      img.addEventListener('error', () => img.replaceWith(pending()), {once:true});
      img.src = src; frame.append(img); area.append(frame);
      addMagnifier(frame, img.alt);
    } else { area.append(pending()); }
    const caption = document.createElement('p');
    caption.className = 'image-caption';
    caption.textContent = viewId === 'back' ? 'Darrere · Referència en negre. No hi ha maqueta posterior dels altres colors.' : `${view} · ${colour.name} · Maqueta aprovada`;
    area.append(caption);
    section.querySelector('[data-selection]').textContent = `Color seleccionat: ${colour.name}. Vista: ${view}.${viewId === 'back' ? ' Es mostra la referència posterior en negre.' : ''}`;
  }
  section.addEventListener('change', update);
  update();
});
