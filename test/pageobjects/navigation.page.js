import allure from '@wdio/allure-reporter';

class NavigationPage {
  
    get headerMenus() {
        return [
            $('//div[@id="navTV & Home Theater50"]'),
            $('//div[@id="navImaging71"]'),
            $('//div[@id="navAudio82"]'),
            $('//div[@id="navGaming Gear13"]'),
            $('//div[@id="navaibo24"]')
        ];
    }

    async openMenu(menu) {
        await menu.waitForDisplayed({ timeout: 5000 });
        await menu.moveTo();
        await browser.pause(1000); 
    }

    async getLinksFromMenu(menu, menuText) {
        await this.openMenu(menu);

        const allLinks = await $$('nav[role="navigation"] a[href]');
        const visibleLinks = [];

        for (const link of allLinks) {
            if (await link.isDisplayed()) {
                const text = await link.getText();
                const href = await link.getAttribute('href');

               
                if (!href || href.trim() === '' || href.startsWith('#')) continue;

                visibleLinks.push({ text, href, visible: true });
                allure.addStep(`Visible link in ${menuText}: ${text} -> ${href}`);
            }
        }

        allure.addStep(`${visibleLinks.length} visible links found for ${menuText}`);
        return visibleLinks;
    }
}

export default new NavigationPage();
