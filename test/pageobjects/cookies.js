// utils/handlePopups.js
class HandlePopups {
    async acceptCookies() {
        const cookieBtn = await $('//button[text()="Accept All"]');
        if (await cookieBtn.isDisplayed()) {
            await cookieBtn.click();
            console.log("✅ Cookies accepted");
        }
    }

    async closePopup() {
        const popupCloseBtn = await $('button[aria-label="Close"]'); 
        if (await popupCloseBtn.isDisplayed()) {
            await popupCloseBtn.click();
            console.log("✅ Popup closed");
        }
    }

    async open() {
        await browser.url("https://electronics.sony.com/");
        await browser.maximizeWindow();
    }
}

export default new HandlePopups();
