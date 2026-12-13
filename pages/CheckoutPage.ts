
import { Page, Locator, expect } from '@playwright/test';

export class CheckoutPage {
    readonly page: Page;
    readonly loginPageLink: Locator;
    readonly shippingAddressSelect: Locator;
    readonly shippingMethodsButton: Locator;
    readonly paymentMethodsButton: Locator;
    readonly confirmOrderButton: Locator;
    readonly orderPlacedHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        this.loginPageLink = page.getByRole('link', {
            name: 'login page'
        });

        this.shippingAddressSelect = page.locator(
            '#input-shipping-address'
        );

        this.shippingMethodsButton = page.locator(
            '#button-shipping-methods'
        );

        this.paymentMethodsButton = page.locator(
            '#button-payment-methods'
        );

        this.confirmOrderButton = page.getByRole('button', {
            name: 'Confirm Order'
        });

        this.orderPlacedHeading = page.getByRole('heading', {
            name: 'Your order has been placed!'
        });
    }

    // Login page
    async clickLoginPage(): Promise<void> {
        await this.loginPageLink.click();
    }

    // Select shipping address
    async selectShippingAddressByIndex(index: string): Promise<void> {
        await expect(this.shippingAddressSelect).toBeVisible();

        await this.shippingAddressSelect.selectOption({
            index: Number(index)
        });
    }

    // Select shipping method
    async continueShipping(): Promise<void> {
        const shippingDialog = this.page.locator('#modal-shipping');

        // Open shipping method options
        await this.shippingMethodsButton.click();

        await expect(shippingDialog).toBeVisible();

        // Select Flat Shipping Rate
        const flatRate = shippingDialog.getByRole('radio', {
            name: /Flat Shipping Rate/
        });

        await expect(flatRate).toBeVisible();

        // Explicitly click the shipping radio
        await flatRate.click();

        await expect(flatRate).toBeChecked();

        // Continue
        const continueButton = shippingDialog.getByRole('button', {
            name: 'Continue'
        });

        await expect(continueButton).toBeEnabled();

        await continueButton.click();

        // Wait for shipping selection to finish
        await expect(shippingDialog).toBeHidden({
            timeout: 15000
        });
    }

    // Select payment method
    async continuePayment(): Promise<void> {

        // Ensure shipping dialog is closed
        const shippingDialog = this.page.locator('#modal-shipping');

        await expect(shippingDialog).toBeHidden();

        // Open payment method options
        await this.paymentMethodsButton.click();

        const paymentDialog = this.page.getByRole('dialog').filter({
            hasText: 'Payment method options'
        });

        await expect(paymentDialog).toBeVisible();

        // Select Cash On Delivery
        const cashOnDelivery = paymentDialog.getByRole('radio', {
            name: /Cash On Delivery/
        });

        await cashOnDelivery.check();

        // Continue payment
        const continueButton = paymentDialog.getByRole('button', {
            name: 'Continue'
        });

        await continueButton.click();

        // Wait for payment selection to finish
        await expect(paymentDialog).toBeHidden({
            timeout: 15000
        });

        // Verify Confirm Order is enabled
        await expect(this.confirmOrderButton).toBeEnabled();
    }

    // Confirm order
    async confirmOrder(): Promise<void> {
        await expect(this.confirmOrderButton).toBeEnabled();

        await this.confirmOrderButton.click();
    }

    // Verify order confirmation
    async isOrderPlacedVisible(): Promise<void> {
        await expect(this.orderPlacedHeading).toBeVisible();
    }
}