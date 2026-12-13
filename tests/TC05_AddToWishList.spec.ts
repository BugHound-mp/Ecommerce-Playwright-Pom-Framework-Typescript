import { test, expect } from '@playwright/test';

import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { CategoryPage } from '../pages/CategoryPage';
import { ProductPage } from '../pages/ProductPage';

test('@regression TC05_AddToWishList', async ({ page }) => {

    const home = new HomePage(page);
    const login = new LoginPage(page);
    const category = new CategoryPage(page);
    const product = new ProductPage(page);

    // Step 1: Launch application
    await home.goto();

    // Step 2: Login
    await home.openMyAccount();
    await home.clickLogin();

    await login.login(
        'sid@cloudberry.services',
        'Test123'
    );

    // Verify successful login
    await expect(page).toHaveURL(/route=account\/account/);

    await expect(page.locator('h1')).toHaveText('My Account');

    // Step 3: Open Laptops & Notebooks dropdown
    const laptopsMenu = page.getByRole('link', {
        name: 'Laptops & Notebooks',
        exact: true
    });

    await expect(laptopsMenu).toBeVisible();
    await laptopsMenu.click();

    // Step 4: Select Show All Laptops & Notebooks
    const showAllLaptops = page.locator(
        'a.dropdown-item[href*="route=product/category"][href$="path=18"]'
    );

    await expect(showAllLaptops).toBeVisible();

    await Promise.all([
        page.waitForURL(/route=product\/category.*path=18/),
        showAllLaptops.click()
    ]);

    // Verify category navigation
    await expect(page).toHaveURL(
        /route=product\/category.*path=18/
    );

    // Step 5: Open HP LP3065
    await category.openProductByName('HP LP3065');

    // Verify product page
    await expect(
        page.getByRole('heading', {
            name: 'HP LP3065',
            level: 1
        })
    ).toBeVisible();

    // Step 6: Add product to Wish List
    await expect(product.addToWishListIcon).toBeVisible();

    await product.addToWishList();

    // Step 7: Verify success message
    await product.expectSuccessContains('Success');

    // Step 8: Verify Wish List
    const wishListLink = page.locator('#wishlist-total');

    await expect(wishListLink).toBeVisible();
    await expect(wishListLink).toContainText('Wish List');

});