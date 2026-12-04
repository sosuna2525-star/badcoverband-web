(function () {
  'use strict';
  const model = window.BadCoverShop;
  const storageKey = 'bad-cover-cart-v1';
  const money = cents => new Intl.NumberFormat('ca-ES',{style:'currency',currency:'EUR'}).format(cents/100);
  const cartList = document.querySelector('[data-cart-items]');
  const requestForm = document.querySelector('#order-request');
  const summary = document.querySelector('#request-summary');
  const sendForm = document.querySelector('#send-request');
  const betaMode = true;
  if (betaMode) {
    document.querySelector('#local-send-note').hidden = false;
    const sendButton = sendForm.querySelector('button[type="submit"]');
    sendButton.disabled = true;
    sendButton.textContent = 'Enviament desactivat en aquesta beta';
    sendButton.setAttribute('aria-describedby','local-send-note');
  }
  const status = document.querySelector('#cart-status');
  let cart = [];
  try { cart = model.clean(JSON.parse(localStorage.getItem(storageKey))); } catch (_) { /* Storage can be unavailable, including on local files. */ }
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function invalidateRequest() {
    summary.hidden = true;
    sendForm.elements.message.value = '';
  }
  function save() {
    cart = model.clean(cart);
    try { localStorage.setItem(storageKey,JSON.stringify(cart)); } catch (_) { /* Cart still works in memory. */ }
    invalidateRequest();
    render();
  }
  function announce(text) { status.textContent = text; }
  function render() {
    cartList.replaceChildren();
    const count = model.count(cart);
    document.querySelector('[data-cart-count]').textContent = String(count);
    document.querySelector('[data-cart-subtotal]').textContent = money(model.subtotal(cart));
    document.querySelector('[data-cart-empty]').hidden = count > 0;
    document.querySelector('[data-cart-details]').hidden = count === 0;
    cart.forEach((item,index) => {
      const product = model.products[item.product];
      const row = element('li', undefined, 'cart-item');
      const description = element('div');
      description.append(element('h3',product.name),element('p',`${model.colours[item.colour]} · Talla sol·licitada: ${item.size}`),element('p',`${money(product.price)} / unitat · IVA inclòs`,'small-copy'));
      const controls = element('div',undefined,'cart-item-controls');
      const label = element('label','Quantitat');
      const quantity = element('input');
      quantity.type = 'number'; quantity.min = '1'; quantity.max = '10'; quantity.step = '1'; quantity.value = String(item.quantity);
      quantity.setAttribute('aria-label',`Quantitat: ${product.name}, ${model.colours[item.colour]}, ${item.size}`);
      quantity.addEventListener('change',() => {
        if (!quantity.checkValidity()) { quantity.value=String(item.quantity); announce('La quantitat ha de ser un nombre enter entre 1 i 10.'); return; }
        item.quantity = Number(quantity.value);
        save();
        cartList.querySelectorAll('input')[index]?.focus({preventScroll:true});
        announce('Quantitat actualitzada.');
      });
      label.append(quantity);
      const remove = element('button','Elimina','cart-remove');
      remove.type = 'button';
      remove.setAttribute('aria-label',`Elimina ${product.name}, ${model.colours[item.colour]}, ${item.size}`);
      remove.addEventListener('click',() => {
        cart.splice(index,1); save();
        const next = cartList.querySelectorAll('.cart-remove')[Math.min(index,cart.length-1)] || document.querySelector('#cart-title');
        next.focus({preventScroll:true});
        announce('Samarreta eliminada de la cistella.');
      });
      controls.append(label,element('strong',money(product.price*item.quantity)),remove);
      row.append(description,controls); cartList.append(row);
    });
  }
  document.querySelectorAll('[data-product]').forEach(section => {
    const id = section.dataset.product;
    const form = element('form',undefined,'purchase-form');
    form.setAttribute('aria-label',`Afegeix ${model.products[id].name} a la cistella`);
    const sizeLabel = element('label','Talla que necessites');
    const size = element('select');
    size.name = 'size'; size.required = true;
    const placeholder = element('option','Tria la talla');
    placeholder.value = ''; placeholder.disabled = true; placeholder.selected = true;
    size.append(placeholder);
    ['XS','S','M','L','XL','XXL'].forEach(value => {
      const option = element('option',value);
      option.value = value;
      size.append(option);
    });
    size.setAttribute('aria-describedby',`${id}-size-note`);
    size.addEventListener('input',() => size.setCustomValidity(''));
    sizeLabel.append(size);
    const note = element('p','Confirmarem amb el taller les talles i els colors disponibles abans de cobrar.','small-copy');
    note.id = `${id}-size-note`;
    const quantityLabel = element('label','Quantitat');
    const quantity = element('input');
    quantity.type='number'; quantity.name='quantity'; quantity.min='1'; quantity.max='10'; quantity.step='1'; quantity.value='1'; quantity.required=true;
    quantityLabel.append(quantity);
    const button = element('button','Afegeix a la cistella','merch-button'); button.type='submit';
    const viewCart = element('a','Veure la cistella','text-link'); viewCart.href='#cistella';
    const feedback = element('p','','purchase-feedback');
    feedback.setAttribute('role','status');
    form.append(sizeLabel,note,quantityLabel,button,feedback,viewCart);
    section.querySelector('[data-purchase-form]').append(form);
    form.addEventListener('submit',event => {
      event.preventDefault();
      if (!size.value.trim()) { size.setCustomValidity('Tria la talla que necessites.'); size.reportValidity(); return; }
      const colour = section.querySelector('.colour-picker input:checked').value;
      const requested = Number(quantity.value);
      const normalizedSize = size.value.trim().replace(/\s+/g,' ').toUpperCase();
      const existing = cart.find(item => item.product===id && item.colour===colour && item.size===normalizedSize);
      if ((existing?.quantity || 0) + requested > 10 || (!existing && cart.length >= 30)) {
        feedback.textContent='Per a una petició més gran, contacta amb nosaltres des de la secció Contacte.';
        announce(feedback.textContent); return;
      }
      cart.push({product:id,colour,size:size.value,quantity:requested}); save();
      feedback.textContent=`${requested} × ${model.products[id].name}, ${model.colours[colour]}, talla ${normalizedSize}, afegida a la cistella.`;
      announce(feedback.textContent);
    });
  });
  requestForm.addEventListener('input',invalidateRequest);
  requestForm.addEventListener('submit',event => {
    event.preventDefault();
    if (!cart.length) return;
    // No customer address or contact information is saved in browser storage.
    const postal = requestForm.elements.postal.value.trim();
    const country = requestForm.elements.country.value.trim();
    if (!postal || !country) { announce('Indica el codi postal i el país per consultar l’enviament.'); return; }
    const lines = [
      'Hola, voldria consultar aquesta comanda de Bad Cover:', '',
      ...cart.map(item => `${item.quantity} × ${model.products[item.product].name} · ${model.colours[item.colour]} · talla sol·licitada ${item.size} · ${money(model.products[item.product].price*item.quantity)}`),
      '',`Subtotal de samarretes: ${money(model.subtotal(cart))} (IVA inclòs).`,
      `Destinació: ${postal}, ${country}.`,
      'Enviament a domicili: import pendent de confirmar.',
      'Total final pendent de confirmar.', '',
      'Si us plau, confirmeu disponibilitat, talles, termini, enviament i total abans de facilitar-me el pagament.',
      'Aquesta és una sol·licitud, no una comanda confirmada.'
    ];
    document.querySelector('#request-text').textContent = lines.join('\n');
    sendForm.elements.message.value = lines.join('\n');
    summary.hidden = false;
    document.querySelector('#request-title').focus();
  });
  sendForm.addEventListener('submit',event => {
    if (betaMode) {
      event.preventDefault();
      announce('Obre el web publicat o una previsualització amb servidor per enviar la sol·licitud.');
      return;
    }
    // Native POST to FormSubmit: its confirmation page reports the result.
    // No success state is shown locally before the service accepts the request.
    if (!cart.length || summary.hidden || !sendForm.elements.message.value) {
      event.preventDefault();
      announce('Revisa la sol·licitud abans d’enviar-la.');
    }
  });
  render();
})();

