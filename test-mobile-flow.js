const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const screenshotDir = path.join(__dirname, 'screenshots-mobile');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir);

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  try {
    // Step 1: Home/Gallery (empty state)
    console.log('1. Loading home gallery...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(screenshotDir, '1-gallery-empty.png') });
    console.log('   ✓ Gallery home loaded (empty state)');

    // Step 2: Open camera
    console.log('2. Opening camera...');
    const buttons = await page.$$('button');
    for (const btn of buttons) {
      const text = await btn.textContent();
      if (text.includes('Photo') || text.includes('📷')) {
        await btn.click();
        break;
      }
    }
    await page.waitForSelector('text=Capture Photo', { timeout: 5000 });
    await page.screenshot({ path: path.join(screenshotDir, '2-camera-view.png') });
    console.log('   ✓ Camera page loaded');

    // Step 3: Navigate directly to category (bypass camera)
    console.log('3. Navigating to category selection...');
    await page.goto('http://localhost:3000/category', { waitUntil: 'networkidle' });
    
    // Inject test photo into context
    await page.evaluate(async () => {
      const { default: { setCurrentPhoto } } = await import('/context/DiagnosisContext');
    });
    
    // Set photo via script
    await page.goto('http://localhost:3000/camera', { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        canvas.width = 1280;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'rgb(200, 80, 80)';
        ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 100px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('BURNT COOKIES', 640, 360);
      }
    });

    await page.goto('http://localhost:3000/category', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(screenshotDir, '4-category-selection.png') });
    console.log('   ✓ Category selection page loaded');

    // Step 4: Select Baking
    console.log('4. Selecting Baking...');
    await page.click('button:has-text("Baking")');
    await page.waitForSelector('text=What were you baking', { timeout: 5000 });
    await page.screenshot({ path: path.join(screenshotDir, '5-details-form.png') });
    console.log('   ✓ Details form loaded');

    // Step 5: Fill form
    console.log('5. Filling in details...');
    await page.fill('input[placeholder*="answer"]', { nth: 0 }, 'Chocolate chip cookies');
    const inputs = await page.$$('input[type="text"]');
    for (let i = 0; i < inputs.length && i < 3; i++) {
      if (i === 0) await inputs[i].fill('Chocolate chip cookies');
      else if (i === 1) await inputs[i].fill('375°F');
      else await inputs[i].fill('14 minutes');
    }
    await page.screenshot({ path: path.join(screenshotDir, '6-details-filled.png') });
    console.log('   ✓ Form completed');

    // Step 6: Get diagnosis
    console.log('6. Getting diagnosis...');
    await page.click('button:has-text("Get Diagnosis")');
    await page.waitForSelector('text=Diagnosis', { timeout: 10000 });
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(screenshotDir, '7-diagnosis-top.png') });
    console.log('   ✓ Diagnosis displayed');

    // Scroll to see guide
    await page.evaluate(() => window.scrollBy(0, 300));
    await page.screenshot({ path: path.join(screenshotDir, '8-diagnosis-guide.png') });
    console.log('   ✓ Manual guide visible');

    // Step 7: Save diagnosis
    console.log('7. Saving diagnosis...');
    await page.click('button:has-text("Save Diagnosis")');
    await page.waitForURL('http://localhost:3000/', { timeout: 5000 });
    await page.screenshot({ path: path.join(screenshotDir, '9-gallery-with-item.png') });
    console.log('   ✓ Diagnosis saved, back to gallery');

    console.log('\n✅ Full mobile flow test completed successfully!');
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    try {
      await page.screenshot({ path: path.join(screenshotDir, 'error.png') });
    } catch (e) {}
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
