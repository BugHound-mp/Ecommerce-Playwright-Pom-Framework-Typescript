import { Page, Locator } from '@playwright/test';

export class HomePage {
    readonly page: Page;
    readonly myAccountIcon: Locator;
    readonly laptopsAndNotebooksMenu: Locator;
    readonly showAllLaptopsAndNotebooks: Locator;
    readonly checkoutLink: Locator;
    readonly loginLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Header / Top Navigation
        this.myAccountIcon = page.locator('.fa-solid.fa-user');
        this.laptopsAndNotebooksMenu = page.getByRole('link', {
            name: 'Laptops & Notebooks',
            exact: true
        });
        this.showAllLaptopsAndNotebooks = page.getByRole('link', {
            name: 'Show All Laptops & Notebooks'
        });
        this.checkoutLink = page.getByRole('link', {
            name: ' Checkout'
        });

        // My Account Dropdown Links
        this.loginLink = page.getByRole('link', {
            name: 'Login'
        });
    }

    async goto(): Promise<void> {
        await this.page.goto('https://cloudberrystore.services/');
    }

    async openMyAccount(): Promise<void> {
        await this.myAccountIcon.click();
    }

    async clickLogin(): Promise<void> {
        await this.loginLink.click();
    }

    async openAllLaptopsAndNotebooks(): Promise<void> {
        await this.laptopsAndNotebooksMenu.click();
        await this.showAllLaptopsAndNotebooks.click();
    }

    async goToCheckout(): Promise<void> {
        await this.checkoutLink.click();
    }
}

