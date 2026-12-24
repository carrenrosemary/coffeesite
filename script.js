'use strict';

const cartDialog = document.querySelector('#cart-dialog');
const cartToggle = document.querySelector('#cart-toggle');
const cartCount = document.querySelector('#cart-count');
const cartEmpty = document.querySelector('#cart-empty');
const cartItemsList = document.querySelector('#cart-items');
const cartSubtotal = document.querySelector('#cart-subtotal');
const clearCartButton = document.querySelector('#cart-clear');
const emailOrderLink = document.querySelector('#cart-email-order');
const closeCartButton = document.querySelector('.cart-close');

if (!(cartDialog instanceof HTMLDialogElement)) {
    throw new Error('The cart dialog is missing from the page.');
}

const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
});
const products = new Map();
const cart = new Map();

document.querySelectorAll('.add-to-cart').forEach((button) => {
    const { productId, productName, price } = button.dataset;
    const numericPrice = Number(price);

    if (!productId || !productName || !Number.isFinite(numericPrice) || numericPrice <= 0) {
        console.error('A product has invalid cart details.', button);
        button.disabled = true;
        return;
    }

    products.set(productId, {
        id: productId,
        name: productName,
        price: numericPrice
    });

    button.addEventListener('click', () => {
        const existingItem = cart.get(productId);
        cart.set(productId, {
            product: products.get(productId),
            quantity: (existingItem?.quantity || 0) + 1
        });
        renderCart();
        if (!cartDialog.open) {
            cartDialog.showModal();
        }
    });
});

function createCartItem(product, quantity) {
    const item = document.createElement('li');
    item.className = 'cart-item';

    const details = document.createElement('div');
    const name = document.createElement('span');
    name.className = 'cart-item-name';
    name.textContent = product.name;

    const price = document.createElement('span');
    price.className = 'cart-item-price';
    price.textContent = `${currency.format(product.price)} each`;
    details.append(name, price);

    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';

    const decreaseButton = document.createElement('button');
    decreaseButton.type = 'button';
    decreaseButton.dataset.action = 'decrease';
    decreaseButton.dataset.productId = product.id;
    decreaseButton.setAttribute('aria-label', `Decrease ${product.name} quantity`);
    decreaseButton.textContent = '-';

    const quantityLabel = document.createElement('span');
    quantityLabel.textContent = String(quantity);
    quantityLabel.setAttribute('aria-label', `Quantity: ${quantity}`);

    const increaseButton = document.createElement('button');
    increaseButton.type = 'button';
    increaseButton.dataset.action = 'increase';
    increaseButton.dataset.productId = product.id;
    increaseButton.setAttribute('aria-label', `Increase ${product.name} quantity`);
    increaseButton.textContent = '+';

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'cart-remove';
    removeButton.dataset.action = 'remove';
    removeButton.dataset.productId = product.id;
    removeButton.setAttribute('aria-label', `Remove ${product.name} from cart`);
    removeButton.textContent = '\u00d7';

    controls.append(decreaseButton, quantityLabel, increaseButton, removeButton);
    item.append(details, controls);
    return item;
}

function updateEmailOrderLink(subtotal) {
    if (cart.size === 0) {
        emailOrderLink.href = '#';
        emailOrderLink.setAttribute('aria-disabled', 'true');
        emailOrderLink.tabIndex = -1;
        return;
    }

    const orderLines = [...cart.values()].map(({ product, quantity }) => {
        const lineTotal = product.price * quantity;
        return `${product.name} x ${quantity} - ${currency.format(lineTotal)}`;
    });
    const body = [
        'Hello BrewHaven,',
        '',
        'I would like to place this order:',
        ...orderLines,
        '',
        `Subtotal: ${currency.format(subtotal)}`,
        'Promo code: BREW10 (first order; please confirm eligibility).',
        'Please confirm availability, pickup or delivery, and payment arrangements.'
    ].join('\n');

    emailOrderLink.href = `mailto:bhavencoffee@gmail.com?subject=${encodeURIComponent('BrewHaven coffee order')}&body=${encodeURIComponent(body)}`;
    emailOrderLink.removeAttribute('aria-disabled');
    emailOrderLink.removeAttribute('tabindex');
}

function renderCart() {
    const itemCount = [...cart.values()].reduce((total, item) => total + item.quantity, 0);
    let subtotal = 0;

    cartCount.textContent = String(itemCount);
    cartEmpty.hidden = itemCount !== 0;
    cartItemsList.hidden = itemCount === 0;
    cartItemsList.replaceChildren();

    for (const { product, quantity } of cart.values()) {
        subtotal += product.price * quantity;
        cartItemsList.append(createCartItem(product, quantity));
    }

    cartSubtotal.textContent = currency.format(subtotal);
    clearCartButton.disabled = itemCount === 0;
    updateEmailOrderLink(subtotal);
}

cartToggle.addEventListener('click', () => {
    if (!cartDialog.open) {
        cartDialog.showModal();
    }
});

closeCartButton.addEventListener('click', () => cartDialog.close());

cartDialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        event.preventDefault();
        cartDialog.close();
    }
});

cartItemsList.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest('button[data-action]');
    if (!button) {
        return;
    }

    const productId = button.dataset.productId;
    const item = cart.get(productId);
    if (!item) {
        return;
    }

    if (button.dataset.action === 'increase') {
        item.quantity += 1;
    } else if (button.dataset.action === 'decrease') {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            cart.delete(productId);
        }
    } else if (button.dataset.action === 'remove') {
        cart.delete(productId);
    }

    renderCart();
});

clearCartButton.addEventListener('click', () => {
    cart.clear();
    renderCart();
});

cartDialog.addEventListener('click', (event) => {
    if (event.target === cartDialog) {
        cartDialog.close();
    }
});

renderCart();
