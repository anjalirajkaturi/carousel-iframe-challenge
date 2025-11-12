const {test, expect} = require('@playwright/test');
//global hook that will run before each test
test.beforeEach(async ({page})=>{
    await page.addInitScript(() => {
        window._msgs = []; //storing all messages received by host window
        window.addEventListener('message', (ev) => {
            window._msgs.push({data: ev.data, origin: ev.origin});
        });
    });
});
//utility functions for the tests
//this function will return a handle to the widget iframe
async function getWidgetFrame(page){
    return page.frameLocator('iframe#widget-frame');
}
//this function will wait until desire message type appear in the messages captured
async function  waitForMessage(page, type){
    await page.waitForFunction(
        (t) => Array.isArray(window._msgs) && window._msgs.some(m => m.data?.type === t),type
    );
    return await page.evaluate(
        (t) => window._msgs.find(m => m.data?.type === t), type
    );
}
//TC-01
test('valid search show results and sends resultClick', async ({page}) => {
    await page.goto('http://localhost:8000/host.html');
    const frame = await getWidgetFrame(page); //accessing hte iframe
    await frame.locator('#query').fill('playwright'); //valid search
    await frame.locator('#searchBtn').click();

    const results = frame.locator('.result-item');
    await expect(results.first()).toBeVisible();
    await results.first().click();
    const msg = await waitForMessage(page, 'resultClick');
    expect(msg.data).toMatchObject({type: 'resultClick'});
});
//TC-02
test('invalid search show no results and emits searchMetrics(0)', async ({page}) => {
    await page.goto('http://localhost:8000/host.html');
    const frame = await getWidgetFrame(page);
    await frame.locator('#query').fill('anjali'); //invalid search query
    await frame.locator('#searchBtn').click();
    await expect(frame.locator('.no-results')).toBeVisible();
    const msg = await waitForMessage(page, 'searchMetrics');
    expect(msg.data).toMatchObject({type: 'searchMetrics', totalResults : 0});
});
//TC-03
test('keyboard enter triggers the resultClick', async ({page}) => {
    await page.goto('http://localhost:8000/host.html');
    const frame = await getWidgetFrame(page);
    await frame.locator('#query').fill('playWright');
    await frame.locator('#searchBtn').click();
    //focus on the first result and perform enter pressing action
    const first = frame.locator('.result-item').first();
    await first.focus();
    await first.press('Enter');
    const msg = await waitForMessage(page, 'resultClick'); //validation of hte above action
    expect(msg.data.type).toBe('resultClick');
});
//TC-4 checking for consoles errors
test('no console errorss on the host load',async ({page}) => {
    const errors = [];
    //capture any error in the console
    page.on('console', msg => {
        if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('http://localhost:8000/host.html');
    expect(errors).toEqual([]); //while page loading happens expect 0 errors
});