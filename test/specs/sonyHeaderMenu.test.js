import NavigationPage from '../pageobjects/navigation.page.js';
import LinkHelper from '../utils/linkHelper.js';
import HandlePopups from '../pageobjects/cookies.js';
import allure from '@wdio/allure-reporter';
import FooterPage from '../pageobjects/footerPage.js';

describe('Sony Electronics Header Menu Validation', () => {

    before(async () => {
        await HandlePopups.open();
        await HandlePopups.acceptCookies();
        await browser.pause(2000);
        await HandlePopups.closePopup();
        await browser.pause(2000);
    });

    it('Validates all header menu links and footer country selector', async () => { 
        const allResults = [];

        for (let i = 0; i < NavigationPage.headerMenus.length; i++) {
            const menu = NavigationPage.headerMenus[i];
            const menuText = await menu.getText();

            allure.startStep(`Checking Menu: ${menuText}`);

            const links = await NavigationPage.getLinksFromMenu(menu, menuText);

            if (links.length === 0) {
                allure.addStep(`No links found in ${menuText}`);
                allure.endStep();
                continue;
            }

            const results = await LinkHelper.verifyLinks(links, menuText);
            allResults.push(...results);

            allure.endStep();
        }

       
        const total = allResults.length;
        const passed = allResults.filter(r => r.ok).length;
        const clientErrors = allResults.filter(r => !r.ok && r.status >= 400 && r.status < 500).length;
        const serverErrors = allResults.filter(r => !r.ok && r.status >= 500).length;
        const networkErrors = allResults.filter(r => r.status === 'error').length;

        const cumulativeSummary = ` Cumulative Link Validation
        Total: ${total}
        Passed: ${passed}
        Client Errors : ${clientErrors}
        Server Errors : ${serverErrors}
        Network Errors: ${networkErrors}`;

        console.log(cumulativeSummary);
        allure.addAttachment('Cumulative Link Validation', cumulativeSummary, 'text/plain');

        
        allure.startStep('Footer Country Selector Check');
        await FooterPage.openCountrySelector();
        await HandlePopups.acceptCookies();
        await browser.pause(2000);
        await FooterPage.validateModalOpen();
        allure.endStep();
    });
});
