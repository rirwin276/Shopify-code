const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {JSDOM} = require('jsdom');
const source = readFileSync(join(__dirname,'../assets/ss-outreach-session.js'),'utf8');

function load(path) {
  const dom = new JSDOM('<form action="/cart/add"><button name="add">Add to cart</button><button type="button" class="button add-to-cart-button button" data-outreach-restricted>Add to cart</button></form><button type="button" data-outreach-restricted class="button shopify-payment-button__button">Buy it now</button>', {
    url:'https://team.example'+path, runScripts:'outside-only'
  });
  const w = dom.window;
  w.fetch = () => new Promise(()=>{});
  w.HTMLDialogElement.prototype.showModal = function(){ this.open=true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open=false; this.dispatchEvent(new w.Event('close')); };
  w.eval(source);
  return w;
}

test('sample cart clicks and keyboard submissions stay in the preview until the visitor chooses to start',()=>{
  const w=load('/products/swim-tee?view=outreach&variant=123'),d=w.document;
  try {
    const add = d.querySelector('[name=add]');
    const pay = d.querySelector('.shopify-payment-button__button');
    for (const button of [add,d.querySelector('.add-to-cart-button'),pay]) {
      button.focus();
      assert.equal(button.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true})),false);
      const modal = d.querySelector('dialog[open]');
      assert.match(modal.textContent,/Checkout is off/);
      assert.equal(modal.querySelectorAll('a').length,1);
      const build=modal.querySelector('a');
      assert.equal(build.href,'https://team.example/pages/request-storefront-form');
      let allowed;
      build.addEventListener('click',e=>{allowed=!e.defaultPrevented;e.preventDefault();});
      build.click();
      assert.equal(allowed,true);
      modal.querySelector('.ss-sample-actions button').click();
      assert.equal(modal.open,false);
      assert.equal(d.activeElement, button);
    }
    assert.equal(d.querySelector('form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true})),false);
    assert.equal(d.querySelectorAll('dialog[open] a').length,1);
    w.SSOutreach.show('Sharing','Help');
    assert.equal(d.querySelector('dialog a'),null);
  } finally {w.close();}
});

test('live product and demo admin controls never get a sample checkout prompt',()=>{
  for (const path of ['/products/swim-tee','/pages/admin-powers?view=outreach']) {
    const w=load(path);
    try {
      const d=w.document;
      const allowed=d.querySelector('form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
      assert.equal(allowed,path.startsWith('/products/'));
      assert.equal(d.querySelector('.ss-sample-actions'),null);
    } finally {w.close();}
  }
});
