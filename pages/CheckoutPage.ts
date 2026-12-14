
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

    this.loginPageLink = page.getByText('login page', { exact: false });

    this.shippingAddressSelect = page.locator('#input-shipping-address');

    this.shippingMethodsButton = page.locator('#button-shipping-methods');

    this.paymentMethodsButton = page.locator('#button-payment-methods');

    this.confirmOrderButton = page.locator('#button-confirm');

    this.orderPlacedHeading = page.getByRole('heading', {
      name: /your order has been placed/i
    });
  }

  async clickLoginPage(): Promise<void> {
    await expect(this.loginPageLink).toBeVisible();
    await this.loginPageLink.click();
  }

  async selectShippingAddressByIndex(index: number): Promise<void> {
    await expect(this.shippingAddressSelect).toBeVisible();

    await this.shippingAddressSelect.selectOption({
      index: index
    });
  }

  async continueShipping(): Promise<void> {
    const shippingDialog = this.page.locator('#modal-shipping');

    // Open shipping method selection.
    await expect(this.shippingMethodsButton).toBeVisible();
    await this.shippingMethodsButton.click();

    await expect(shippingDialog).toBeVisible();

    // Select Flat Shipping Rate.
    const flatRate = shippingDialog.getByRole('radio', {
      name: /Flat Shipping Rate/
    });

    await expect(flatRate).toBeVisible();
    await flatRate.check();
    await expect(flatRate).toBeChecked();

    const continueButton = shippingDialog.getByRole('button', {
      name: 'Continue'
    });

    await expect(continueButton).toBeEnabled();

    // Listen for the shipping-method request before clicking Continue.
    const responsePromise = this.page
      .waitForResponse(
        response =>
          response.url().includes('checkout/shipping_method') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      )
      .catch(() => null);

    await continueButton.click();

    const response = await responsePromise;

    if (response) {
      console.log('Shipping response status:', response.status());

      const responseBody = await response.text();
      console.log('Shipping response:', responseBody);

      if (!response.ok()) {
        throw new Error(
          `Shipping request failed with status ${response.status()}`
        );
      }
    } else {
      console.log('No matching shipping response was detected.');
    }

    // Confirm the shipping modal closes successfully.
    try {
      await expect(shippingDialog).toBeHidden({ timeout: 15000 });
    } catch (error) {
      const modalText = await shippingDialog.innerText().catch(() => '');

      console.log('SHIPPING MODAL STILL OPEN:', modalText);

      throw new Error(
        'Shipping method selection failed. Check the shipping response and modal message.'
      );
    }
  }

  async continuePayment(): Promise<void> {
    const paymentDialog = this.page.locator('#modal-payment');

    // Open payment method selection.
    await expect(this.paymentMethodsButton).toBeVisible();
    await this.paymentMethodsButton.click();

    await expect(paymentDialog).toBeVisible();

    // Select Cash On Delivery.
    const cashOnDelivery = paymentDialog.getByRole('radio', {
      name: /Cash On Delivery/i
    });

    await expect(cashOnDelivery).toBeVisible();
    await cashOnDelivery.check();
    await expect(cashOnDelivery).toBeChecked();

    const continueButton = paymentDialog.getByRole('button', {
      name: 'Continue'
    });

    await expect(continueButton).toBeEnabled();

    await continueButton.click();

    // Confirm payment modal closes.
    await expect(paymentDialog).toBeHidden({ timeout: 15000 });

    // Confirm the order button becomes available.
    await expect(this.confirmOrderButton).toBeEnabled({
      timeout: 15000
    });
  }

  async confirmOrder(): Promise<void> {
    await expect(this.confirmOrderButton).toBeVisible();
    await expect(this.confirmOrderButton).toBeEnabled();

    await this.confirmOrderButton.click();

    await expect(this.orderPlacedHeading).toBeVisible({
      timeout: 30000
    });
  }

  async isOrderPlacedVisible(): Promise<boolean> {
    return await this.orderPlacedHeading.isVisible();
  }
}