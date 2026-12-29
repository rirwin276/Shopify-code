import { Component } from '@theme/component';
import { fetchConfig, resetShimmer } from '@theme/utilities';
import { morphSection, sectionRenderer } from '@theme/section-renderer';
import {
  ThemeEvents,
  CartUpdateEvent,
  QuantitySelectorUpdateEvent,
  CartAddEvent,
  DiscountUpdateEvent,
} from '@theme/events';
import { cartPerformance } from '@theme/performance';

/** @typedef {import('./utilities').TextComponent} TextComponent */

/**
 * A custom element that displays a cart items component.
 *
 * @typedef {object} Refs
 * @property {HTMLElement[]} quantitySelectors - The quantity selector elements.
 * @property {HTMLTableRowElement[]} cartItemRows - The cart item rows.
 * @property {TextComponent} cartTotal - The cart total.
 *
 * @extends {Component<Refs>}
 */
let cartChanges = Promise.resolve();

class CartItemsComponent extends Component {
  #pending = new Map();

  connectedCallback() {
    super.connectedCallback();

    document.addEventListener(ThemeEvents.cartUpdate, this.#handleCartUpdate);
    document.addEventListener(ThemeEvents.discountUpdate, this.handleDiscountUpdate);
    this.addEventListener(ThemeEvents.quantitySelectorUpdate, this.#onQuantityChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    document.removeEventListener(ThemeEvents.cartUpdate, this.#handleCartUpdate);
    document.removeEventListener(ThemeEvents.discountUpdate, this.handleDiscountUpdate);
    this.removeEventListener(ThemeEvents.quantitySelectorUpdate, this.#onQuantityChange);
    for (const timer of this.#pending.values()) clearTimeout(timer);
    this.#pending.clear();
  }

  /**
   * Handles QuantitySelectorUpdateEvent change event.
   * @param {QuantitySelectorUpdateEvent} event - The event.
   */
  #onQuantityChange = (event) => {
    const { quantity, cartLine } = event.detail;
    this.updateQuantity({ line: cartLine, quantity });
  };

  onLineItemRemove(line) {
    this.updateQuantity({ line, quantity: 0 });
  }

  // Different names can share a variant. Capture the line key before a
  // removal renumbers rows, and serialize section updates in request order.
  updateQuantity({ line, quantity }) {
    const key = this.refs.cartItemRows?.[line - 1]?.dataset.key;
    if (!key || !Number.isInteger(quantity) || quantity < 0) return;
    clearTimeout(this.#pending.get(key));
    const enqueue = () => {
      this.#pending.delete(key);
      cartChanges = cartChanges.then(() => this.#change(key, quantity)).catch(console.error);
    };
    if (quantity === 0) enqueue();
    else this.#pending.set(key, setTimeout(enqueue, 300));
  }

  #change(key, quantity) {
    if (!this.isConnected) return;
    const rows = this.refs.cartItemRows || [];
    const line = rows.findIndex(row => row.dataset.key === key) + 1;
    if (!line) return;
    rows[line - 1].querySelector('text-component')?.shimmer();
    const action = quantity === 0 ? 'clear' : 'change';
    const cartPerformaceUpdateMarker = cartPerformance.createStartingMarker(`${action}:user-action`);

    this.#disableCartItems();


    const { cartTotal } = this.refs;

    const cartItemsComponents = document.querySelectorAll('cart-items-component');
    const sectionsToUpdate = new Set([this.sectionId]);
    cartItemsComponents.forEach((item) => {
      if (item instanceof HTMLElement && item.dataset.sectionId) {
        sectionsToUpdate.add(item.dataset.sectionId);
      }
    });

    const body = JSON.stringify({
      id: key,
      quantity: quantity,
      sections: Array.from(sectionsToUpdate).join(','),
      sections_url: window.location.pathname,
    });

    cartTotal?.shimmer();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    return fetch(Theme.routes.cart_change_url, { ...fetchConfig('json', { body }), signal: controller.signal })
      .then(async (response) => {
        const parsedResponseText = await response.json();
        if (!response.ok || parsedResponseText.errors || !parsedResponseText.sections?.[this.sectionId]) {
          this.#handleCartError(key, response.status === 422 ? parsedResponseText.description || parsedResponseText.errors : null);
          return;
        }

        const newSectionHTML = new DOMParser().parseFromString(
          parsedResponseText.sections[this.sectionId],
          'text/html'
        );

        // Grab the new cart item count from a hidden element
        const newCartHiddenItemCount = newSectionHTML.querySelector('[ref="cartItemCount"]')?.textContent;
        const newCartItemCount = newCartHiddenItemCount ? parseInt(newCartHiddenItemCount, 10) : 0;

        // Update data-cart-quantity for all matching variants
        this.#updateQuantitySelectors(parsedResponseText);

        this.dispatchEvent(
          new CartUpdateEvent({}, this.sectionId, {
            itemCount: newCartItemCount,
            source: 'cart-items-component',
            sections: parsedResponseText.sections,
          })
        );

        morphSection(this.sectionId, parsedResponseText.sections[this.sectionId]);

        this.#updateCartQuantitySelectorButtonStates();
      })
      .catch((error) => {
        this.#handleCartError(key);
      })
      .finally(() => {
        clearTimeout(timer);
        resetShimmer(this);
        this.#enableCartItems();
        cartPerformance.measureFromMarker(cartPerformaceUpdateMarker);
      });
  }

  /**
   * Handles the discount update.
   * @param {DiscountUpdateEvent} event - The event.
   */
  handleDiscountUpdate = (event) => {
    this.#handleCartUpdate(event);
  };

  #handleCartError(key, message) {
    const row = this.refs.cartItemRows?.find(item => item.dataset.key === key);
    const input = row?.querySelector('input[data-cart-line], cart-quantity-selector-component input');
    if (input) input.value = input.defaultValue;
    this.#updateCartQuantitySelectorButtonStates();
    let alert = row?.querySelector('.cart-item__error-text');
    if (!alert) {
      alert = this.querySelector('[data-cart-failure]') || document.createElement('p');
      alert.dataset.cartFailure = '';
      alert.setAttribute('role', 'alert');
      this.prepend(alert);
    }
    alert.textContent = typeof message === 'string' && message.trim() ? message : 'Could not confirm this change. Refresh your bag before trying again.';
    alert.closest('.cart-items__error')?.classList.remove('hidden');
  }

  /**
   * Handles the cart update.
   *
   * @param {DiscountUpdateEvent | CartUpdateEvent | CartAddEvent} event
   */
  #handleCartUpdate = (event) => {
    if (event instanceof DiscountUpdateEvent) {
      sectionRenderer.renderSection(this.sectionId, { cache: false });
      return;
    }
    if (event.target === this) return;

    const cartItemsHtml = event.detail.data.sections?.[this.sectionId];
    if (cartItemsHtml) {
      morphSection(this.sectionId, cartItemsHtml);

      // Update button states for all cart quantity selectors after morph
      this.#updateCartQuantitySelectorButtonStates();
    } else {
      sectionRenderer.renderSection(this.sectionId, { cache: false });
    }
  };

  /**
   * Disables the cart items.
   */
  #disableCartItems() {
    this.classList.add('cart-items-disabled');
  }

  /**
   * Enables the cart items.
   */
  #enableCartItems() {
    this.classList.remove('cart-items-disabled');
  }

  /**
   * Updates quantity selectors for all matching variants in the cart.
   * @param {Object} updatedCart - The updated cart object.
   * @param {Array<{variant_id: number, quantity: number}>} [updatedCart.items] - The cart items.
   */
  #updateQuantitySelectors(updatedCart) {
    if (!updatedCart.items) return;

    const totals = new Map();
    const lines = new Map();
    for (const item of updatedCart.items) {
      const variant = String(item.variant_id);
      totals.set(variant, (totals.get(variant) || 0) + item.quantity);
      lines.set(item.key, item.quantity);
    }
    for (const selector of document.querySelectorAll('quantity-selector-component[data-variant-id], cart-quantity-selector-component[data-variant-id]')) {
      const input = selector.querySelector('input[data-cart-quantity]');
      if (!input) continue;
      const key = selector.closest('tr[data-key]')?.dataset.key;
      input.dataset.cartQuantity = String((key ? lines.get(key) : totals.get(selector.dataset.variantId)) ?? 0);
      selector.updateCartQuantity?.();
    }
  }

  /**
   * Updates button states for all cart quantity selector components.
   */
  #updateCartQuantitySelectorButtonStates() {
    const cartQuantitySelectors = document.querySelectorAll('cart-quantity-selector-component');
    for (const selector of cartQuantitySelectors) {
      if ('updateButtonStates' in selector && typeof selector.updateButtonStates === 'function') {
        selector.updateButtonStates();
      }
    }
  }

  /**
   * Gets the section id.
   * @returns {string} The section id.
   */
  get sectionId() {
    const { sectionId } = this.dataset;

    if (!sectionId) throw new Error('Section id missing');

    return sectionId;
  }
}

if (!customElements.get('cart-items-component')) {
  customElements.define('cart-items-component', CartItemsComponent);
}
