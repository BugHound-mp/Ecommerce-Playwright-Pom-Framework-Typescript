import { Page, expect, Locator } from '@playwright/test';

export class CategoryPage {
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    async openProductByName(productName: string){
await this.page.waitForLoadState('networkidle')
        const productLink = this.page.getByRole('link', {
            name: productName,
            exact: true
        }).first();

        await expect(productLink).toBeVisible({timeout:15000});

        await productLink.click();

        // Verify product page opened
        await expect(
            this.page.getByRole('heading', {
                name: productName,
                level: 1
            })
        ).toBeVisible();
    }
}