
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

    this.loginPageLink = page.getByText('login page', {
      exact: false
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

    this.confirmOrderButton = page.locator(
      '#button-confirm'
    );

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

    const addressResponsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('checkout/shipping_address') &&
        response.request().method() === 'POST',
      { timeout: 15000 }
    ).catch(() => null);

    await this.shippingAddressSelect.selectOption({
      index
    });

    const addressResponse = await addressResponsePromise;

    if (addressResponse) {
      console.log(
        'SHIPPING ADDRESS RESPONSE STATUS:',
        addressResponse.status()
      );

      console.log(
        'SHIPPING ADDRESS RESPONSE:',
        await addressResponse.text()
      );
    } else {
      console.log(
        'No checkout/shipping_address POST request detected.'
      );
    }
  }

  async continueShipping(): Promise<void> {
    const shippingDialog = this.page.locator('#modal-shipping');

    await expect(this.shippingMethodsButton).toBeVisible();
    await this.shippingMethodsButton.click();

    await expect(shippingDialog).toBeVisible();

    const flatRate = shippingDialog.getByRole('radio', {
      name: /Flat Shipping Rate/i
    });

    await expect(flatRate).toBeVisible();
    await flatRate.check();
    await expect(flatRate).toBeChecked();

    const continueButton = shippingDialog.getByRole('button', {
      name: 'Continue'
    });

    await expect(continueButton).toBeEnabled();

    const shippingResponsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('checkout/shipping_method') &&
        response.request().method() === 'POST',
      { timeout: 15000 }
    ).catch(() => null);

    await continueButton.click();

    const shippingResponse = await shippingResponsePromise;

    if (shippingResponse) {
      console.log(
        'SHIPPING RESPONSE STATUS:',
        shippingResponse.status()
      );

      console.log(
        'SHIPPING REQUEST BODY:',
        shippingResponse.request().postData()
      );

      console.log(
        'SHIPPING RESPONSE:',
        await shippingResponse.text()
      );
    } else {
      console.log(
        'No checkout/shipping_method POST request detected.'
      );
    }

    await expect(shippingDialog).toBeHidden({
      timeout: 15000
    });
  }

  async continuePayment(): Promise<void> {
    const paymentDialog = this.page.locator('#modal-payment');

    await expect(this.paymentMethodsButton).toBeVisible();
    await this.paymentMethodsButton.click();

    await expect(paymentDialog).toBeVisible();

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

    await expect(paymentDialog).toBeHidden({
      timeout: 15000
    });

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
