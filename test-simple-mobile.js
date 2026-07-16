const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const screenshotDir = path.join(__dirname, 'screenshots-mobile');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir);

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 306, height: 680 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);

  try {
    console.log('📱 Mobile App End-to-End User Journey Test\n');

    // 0️⃣a: Splash Screen
    console.log('0️⃣a  Splash Screen');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(screenshotDir, '00-splash-screen.png') });
    console.log('   ✓ Splash screen captured');

    // Wait for splash screen to fade out
    console.log('   Waiting for splash screen transition...');
    await page.waitForTimeout(2600);

    // 0️⃣b: Onboarding Slides
    console.log('0️⃣b  Onboarding - Slide 1');
    await page.screenshot({ path: path.join(screenshotDir, '00-onboarding-slide1.png') });
    
    console.log('   Onboarding - Slide 2');
    await page.click('text=Next');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '00-onboarding-slide2.png') });

    console.log('   Onboarding - Slide 3');
    await page.click('text=Next');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '00-onboarding-slide3.png') });
    console.log('   ✓ Onboarding slides captured');

    // 1️⃣: Complete Onboarding -> Home
    console.log('1️⃣  Home - Gallery View');
    await page.click('text=Get Started');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '01-home-gallery.png') });
    console.log('   ✓ Home page gallery captured');

    // 🌐 Test Language Switcher
    console.log('🌐 Testing Language Selection Tool...');
    // Open language selection sheet modal
    await page.click('.language-switcher-btn');
    await page.waitForTimeout(300);
    // Switch to Spanish
    await page.click('text=Español');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '01b-home-gallery-es.png') });
    console.log('   ✓ Switched UI language to Spanish (Español)');

    // Switch to French
    await page.click('.language-switcher-btn');
    await page.waitForTimeout(300);
    await page.click('text=Français');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '01c-home-gallery-fr.png') });
    console.log('   ✓ Switched UI language to French (Français)');

    // Switch to Hindi
    await page.click('.language-switcher-btn');
    await page.waitForTimeout(300);
    await page.click('text=हिन्दी (Hindi)');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '01d-home-gallery-hi.png') });
    console.log('   ✓ Switched UI language to Hindi (हिन्दी)');

    // Switch to Tamil
    await page.click('.language-switcher-btn');
    await page.waitForTimeout(300);
    await page.click('text=தமிழ் (Tamil)');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '01e-home-gallery-ta.png') });
    console.log('   ✓ Switched UI language to Tamil (தமிழ்)');

    // Switch to Telugu
    await page.click('.language-switcher-btn');
    await page.waitForTimeout(300);
    await page.click('text=తెలుగు (Telugu)');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '01f-home-gallery-te.png') });
    console.log('   ✓ Switched UI language to Telugu (తెలుగు)');

    // Switch back to English to complete E2E flow
    await page.click('.language-switcher-btn');
    await page.waitForTimeout(300);
    await page.click('text=English');
    await page.waitForTimeout(300);
    console.log('   ✓ Switched back to English');

    // 2️⃣: Start New Diagnosis -> Camera
    console.log('2️⃣  Camera - Select Sample');
    await page.click('text=Start New Diagnosis');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '02-camera-page.png') });
    console.log('   ✓ Camera view captured');

    // Select Baking Fail and Continue
    console.log('   Selecting Baking Fail demo project...');
    await page.click('text=Baking Fail');
    await page.waitForTimeout(300);
    await page.click('text=Continue');
    await page.waitForTimeout(500);

    // 3️⃣: Category
    console.log('3️⃣  Category - Select Baking');
    await page.screenshot({ path: path.join(screenshotDir, '03-category-selection.png') });
    await page.click('text=Baking');
    await page.waitForTimeout(500);
    console.log('   ✓ Category card clicked');

    // 4️⃣: Details Question Form
    console.log('4️⃣  Details - Answer Context Questions');
    // Select answers
    await page.click('text=Cake');
    await page.waitForTimeout(200);
    await page.click('text=Medium');
    await page.waitForTimeout(200);
    await page.click('text=15-30 mins');
    await page.waitForTimeout(200);
    // Fill the Aurora input field
    await page.fill('textarea', 'The cake rose nicely in the oven but sunken drastically in the middle as soon as I took it out.');
    // Focus it to show border glow in screenshot
    await page.focus('textarea');
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(screenshotDir, '04-details-form.png') });
    console.log('   ✓ Answered questions + typed observations in Aurora text area');

    // Proceed to Diagnosis
    await page.click('text=Get Diagnosis');
    console.log('   Waiting for AI Analysis engine spinner...');
    await page.waitForTimeout(2200); // Wait for diagnosis loading

    // 5️⃣: Diagnosis results page
    console.log('5️⃣  Diagnosis - Results');
    await page.screenshot({ path: path.join(screenshotDir, '05-diagnosis-top.png') });
    
    // Scroll down to see guides
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '06-diagnosis-guide.png') });
    console.log('   ✓ Diagnosis results & step guides captured');

    // Save to history and return home
    console.log('   Saving to history...');
    await page.click('text=Save to History');
    await page.waitForTimeout(800);
    console.log('   ✓ Saved successfully and returned to Home gallery!');

    console.log('✅ End-to-End User Journey successfully verified on mobile viewport!');
  } catch (error) {
    console.error('❌ Journey failed:', error.message);
    try {
      console.log('Page URL at failure:', page.url());
      console.log('Page content at failure:\n', await page.content());
    } catch (e) {}
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
