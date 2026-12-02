/**
 * Captures a full-page screenshot and attaches it to TestInfo so both
 * Playwright HTML and Allure reports display the screenshot.
 */
async function attachScreenshot(page, testInfo, name) {
  const screenshot = await page.screenshot({ fullPage: true });
  await testInfo.attach(name, {
    body: screenshot,
    contentType: 'image/png',
  });
}

module.exports = {
  attachScreenshot,
};
