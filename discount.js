"use strict";

const DiscountCalc = {
    calculate: function() {
        const original = parseFloat(document.getElementById('disc-original').value);
        const discount = parseFloat(document.getElementById('disc-percent').value);
        const tax      = parseFloat(document.getElementById('disc-tax').value)      || 0;
        const shipping = parseFloat(document.getElementById('disc-shipping').value) || 0;

        // Validation
        if (isNaN(original) || original <= 0) {
            App.showToast('Please enter a valid original price.', 'error');
            return;
        }
        if (isNaN(discount) || discount < 0 || discount > 100) {
            App.showToast('Discount must be between 0 and 100.', 'error');
            return;
        }
        if (tax < 0) {
            App.showToast('Tax cannot be negative.', 'error');
            return;
        }
        if (shipping < 0) {
            App.showToast('Shipping cannot be negative.', 'error');
            return;
        }

        const discountAmount = (discount / 100) * original;
        const priceAfterDiscount = original - discountAmount;
        const taxAmount = (tax / 100) * priceAfterDiscount;
        const finalPrice = priceAfterDiscount + taxAmount + shipping;
        const totalSavings = original - priceAfterDiscount; // savings before tax/shipping

        const fmt = (n) => `$${parseFloat(n.toFixed(2)).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

        // Update UI
        document.getElementById('disc-final').innerText       = fmt(finalPrice);
        document.getElementById('disc-orig-display').innerText = fmt(original);
        document.getElementById('disc-amount').innerText      = `-${fmt(discountAmount)}`;
        document.getElementById('disc-tax-amount').innerText  = `+${fmt(taxAmount)}`;
        document.getElementById('disc-ship-amount').innerText = `+${fmt(shipping)}`;
        document.getElementById('disc-savings').innerText     = fmt(totalSavings);

        document.getElementById('discount-result-area').classList.remove('d-none');

        // Save history
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.save(
                "Discount Calculator",
                `$${original} at ${discount}% off${tax ? ` + ${tax}% tax` : ''}${shipping ? ` + $${shipping} ship` : ''}`,
                `Final: ${fmt(finalPrice)} | Saved: ${fmt(totalSavings)}`
            );
        }
        App.showToast(`Final Price: ${fmt(finalPrice)}`);
    }
};
