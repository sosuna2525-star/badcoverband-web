(function (root) {
  'use strict';
  const products = Object.freeze({
    'good-groove': Object.freeze({name:'Bad Cover, Good Groove', price:2900}),
    originality: Object.freeze({name:'Originality Is Overrated', price:2900})
  });
  const colours = Object.freeze({black:'Negre', cream:'Crema', navy:'Blau marí', burgundy:'Bordeus', olive:'Verd oliva'});
  const own = (object,key) => Object.prototype.hasOwnProperty.call(object,key);
  function clean(items) {
    const result = [];
    if (!Array.isArray(items)) return result;
    items.slice(0,100).forEach(item => {
      if (!item || !own(products,item.product) || !own(colours,item.colour)) return;
      if (typeof item.size !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) return;
      const size = item.size.trim().replace(/\s+/g,' ').toUpperCase();
      if (!size || size.length > 20 || /[\x00-\x1f\x7f]/.test(size)) return;
      const previous = result.find(row => row.product === item.product && row.colour === item.colour && row.size === size);
      if (previous) previous.quantity = Math.min(10, previous.quantity + item.quantity);
      else if (result.length < 30) result.push({product:item.product, colour:item.colour, size, quantity:item.quantity});
    });
    return result;
  }
  function subtotal(items) { return clean(items).reduce((sum,item) => sum + products[item.product].price * item.quantity,0); }
  function count(items) { return clean(items).reduce((sum,item) => sum + item.quantity,0); }
  const api = Object.freeze({products,colours,clean,subtotal,count});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BadCoverShop = api;
})(typeof window !== 'undefined' ? window : globalThis);
