import allure from '@wdio/allure-reporter';

class FooterPage {
    
    get countryButton() {
        return $('//a[@aria-label="Country Selector for language. Currently set to United States (English)"]'); 
    }

    
    get countryModal() {
        return $('//span[contains(text(), "India")]'); 
    }

    
    async openCountrySelector() {
        await this.countryButton.scrollIntoView({ block: 'center', inline: 'center' });
        await this.countryButton.waitForDisplayed({ timeout: 5000 });
        await this.countryButton.click();

        allure.addStep('Clicked on the Country Selector button in footer');
    }

   
    async validateModalOpen() {
        await this.countryModal.waitForDisplayed({ timeout: 5000 });
        allure.addStep('Country Selector modal is displayed');
    }
}

export default new FooterPage();
