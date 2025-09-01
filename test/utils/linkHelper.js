import fetch from "node-fetch";
import allure from "@wdio/allure-reporter";

class LinkHelper {
  constructor(concurrency = 15) {
    this.concurrency = concurrency;
    this.baseUrl = "https://electronics.sony.com";
  }

  async verifyLinks(links, menuName = "Unknown Menu") {
    if (!links || !Array.isArray(links) || links.length === 0) {
      allure.addStep(`[${menuName}] No links found`, {}, "skipped");
      return [];
    }

    const validUrls = links
      .map((l) => {
        if (!l.href || l.href.trim() === "" || l.href.startsWith("#")) return null;

        let url = l.href;
        if (url.startsWith("/")) url = this.baseUrl + url;

        return { href: url, text: l.text || url };
      })
      .filter(Boolean);

    if (validUrls.length === 0) {
      allure.addStep(`[${menuName}] No valid URLs to check`, {}, "skipped");
      return [];
    }

    const results = [];

    for (let i = 0; i < validUrls.length; i += this.concurrency) {
      const chunk = validUrls.slice(i, i + this.concurrency);

      const chunkResults = await Promise.all(
        chunk.map(async ({ href, text }) => {
            try {
        const response = await fetch(href, {
        timeout: 10000,
        redirect: "follow",
        headers: {
        "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) " +
            "AppleWebKit/537.36 (KHTML, like Gecko) " +
            "Chrome/139.0.0.0 Safari/537.36",
        "Accept":
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Cache-Control": "no-cache",
        "Pragma": "no-cache",
        "Upgrade-Insecure-Requests": "1",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "same-origin",
        "Sec-Fetch-User": "?1",
        "Connection": "keep-alive",
        },
    });
            if (response.status >= 200 && response.status < 400) {
              allure.addStep(
                `[${menuName}] ${text} → ${response.status} OK`,
                { href },
                "passed"
              );
              return { menu: menuName, text, url: href, status: response.status, ok: true };
            } else if (response.status >= 400 && response.status < 500) {
              allure.addStep(
                `[${menuName}] ${text} → ${response.status} Client Error`,
                { href },
                "failed"
              );
              return { menu: menuName, text, url: href, status: response.status, ok: false };
            } else {
              allure.addStep(
                `[${menuName}] ${text} → ${response.status} Server Error`,
                { href },
                "failed"
              );
              return { menu: menuName, text, url: href, status: response.status, ok: false };
            }
          } catch (err) {
            allure.addStep(
              `[${menuName}] ${text} → Network Error: ${err.message}`,
              { href },
              "broken"
            );
            return {
              menu: menuName,
              text,
              url: href,
              status: "error",
              error: err.message,
              ok: false,
            };
          }
        })
      );

      results.push(...chunkResults);
    }

    // === Summary ===
    const total = results.length;
    const passed = results.filter((r) => r.ok).length;
    const clientErrors = results.filter(
      (r) => !r.ok && r.status >= 400 && r.status < 500
    ).length;
    const serverErrors = results.filter((r) => !r.ok && r.status >= 500).length;
    const networkErrors = results.filter((r) => r.status === "error").length;

    const summary = `[${menuName}] Link Validation Summary
    Total: ${total}
    Passed: ${passed}
    Client Errors: ${clientErrors}
    Server Errors: ${serverErrors}
    Network Errors: ${networkErrors}`;

    allure.addAttachment(`${menuName} - Summary`, summary, "text/plain");
    allure.addAttachment(
      `${menuName} - Detailed JSON`,
      JSON.stringify(results, null, 2),
      "application/json"
    );

    console.log(summary);

    return results;
  }
}

export default new LinkHelper();
