import { test, expect, openPage } from './support/site.mjs';

// A fake api.myfi.ws for a signed-in user with two companies. Uses app-feedback-filter on the real feedback page.
const report = (columns, items) => ({ page: 1, pageCount: 1, perPage: 10, total: items.length, columns, items });
const FEEDBACK = [
    { id: 25, source: 'Task Proxy (app)', company: 'Stoic Dreams', user: 'Erik', message: 'Does this ', fullmessage: 'Does this work?', created: 'December 14, 2026 05:00 PM CST', from: 'app:3' },
    { id: 17, source: 'My Fidelity CDN', company: 'Stoic Dreams', user: 'Guest', message: '<b>Bold</b>', fullmessage: '<b>Bold</b> idea', created: 'August 18, 2025 07:11 PM CDT', from: 'domain:3' },
];
const COMPANIES = [
    { id: 1, name: 'Stoic Dreams', sources: [{ kind: 'domain', id: 3, name: 'My Fidelity CDN', count: 1 }, { kind: 'app', id: 3, name: 'Task Proxy', count: 1 }] },
    { id: 4, name: 'Wyrdloom <b>Studios</b>', sources: [{ kind: 'domain', id: 40, name: 'Faryn the Game', count: 0 }] },
    { id: 5, name: 'Empty', sources: [] },
];

async function openFeedback(page) {
    const api = { sent: [], failSources: false, deleted: new Set() };
    await page.route('https://api.myfi.ws/**', async route => {
        const request = route.request();
        const url = new URL(request.url());
        const headers = { 'access-control-allow-origin': new URL(page.url()).origin, 'access-control-allow-credentials': 'true' };
        if (request.method() === 'OPTIONS') {
            return route.fulfill({ status: 204, headers: { ...headers, 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
        }
        const json = body => route.fulfill({ headers, contentType: 'application/json', body: JSON.stringify(body) });
        const body = request.method() === 'GET' ? null : JSON.parse(request.postData() || '{}');
        const left = FEEDBACK.filter(item => !api.deleted.has(item.id));
        if (url.pathname === '/user/roles') return route.fulfill({ headers, contentType: 'text/plain', body: '1' });
        if (url.pathname === '/user/feedback/sources') {
            if (api.failSources) return route.fulfill({ status: 500, headers, body: '' });
            return json(COMPANIES.map(c => ({ ...c, sources: c.sources.map(s => ({ ...s, count: left.filter(f => f.from === `${s.kind}:${s.id}`).length })) })));
        }
        if (url.pathname === '/user/feedback/counts') return json(report('Company|company;From|source;Count:|count;Latest:|latest', []));
        if (url.pathname === '/user/feedback' && request.method() === 'POST') {
            api.sent.push(body);
            const sources = body.sources.split(',');
            return json(report('From|source;Company|company;User|user;Message|message;Created:|created',
                left.filter(f => body.sources === 'all' || sources.includes(f.from) || sources.includes('company:1'))));
        }
        if (url.pathname === '/user/feedback') api.deleted.add(Number(body.feedbackId));
        return route.fulfill({ headers, contentType: 'text/plain', body: 'Saved' });
    });
    await openPage(page, '/feedback');
    const table = page.locator('webui-report[api="/user/feedback"]');
    await expect(table).toContainText('Task Proxy (app)');
    return { api, table, filter: page.locator('app-feedback-filter'), last: () => api.sent.at(-1)?.sources };
}

test('all feedback shows without picking anything, newest first, with where it came from', async ({ page }) => {
    const { api, table, filter } = await openFeedback(page);
    expect(api.sent[0]).toMatchObject({ sources: 'all', sortColumn: 'created', sortOrder: 'desc' });
    await expect(table).toContainText('My Fidelity CDN');
    await expect(table).toContainText('Stoic Dreams');
    await expect(filter.getByRole('status')).toHaveText('Showing all feedback');
    await expect(filter.locator('#panel')).toBeHidden();
});

test('clicking a message opens it in full, with any markup in it shown as text', async ({ page }) => {
    const { table } = await openFeedback(page);
    const dialog = page.locator('webui-dialogs');
    await table.getByRole('button', { name: 'Does this' }).click();
    await expect(dialog).toContainText('Does this work?');
    await dialog.locator('#dlg-confirm').click();
    await table.getByRole('button', { name: '<b>Bold</b>' }).click();
    await expect(dialog).toContainText('<b>Bold</b> idea');
});

test('the filter shows feedback from the domains and apps picked', async ({ page }) => {
    const { table, filter, last } = await openFeedback(page);
    await filter.getByRole('button', { name: 'Filter' }).click();
    await filter.getByLabel('Task Proxy (app)').check();
    await expect.poll(last).toBe('app:3');
    await expect(table).not.toContainText('My Fidelity CDN');
    await filter.getByLabel('Faryn the Game').check();
    // Its company has only that domain, so the company is picked with it.
    await expect.poll(last).toBe('app:3,company:4');
    await expect(filter.getByRole('status')).toHaveText('Showing feedback from 2 places');
});

test('a company picks everything in it, and unpicking one leaves the rest', async ({ page }) => {
    const { filter, last } = await openFeedback(page);
    await filter.getByRole('button', { name: 'Filter' }).click();
    await filter.getByLabel('Stoic Dreams').check();
    await expect(filter.getByLabel('Task Proxy (app)')).toBeChecked();
    await expect.poll(last).toBe('company:1');
    await filter.getByLabel('My Fidelity CDN').uncheck();
    await expect.poll(last).toBe('app:3');
    await expect(filter.getByLabel('Stoic Dreams')).not.toBeChecked();
    expect(await filter.getByLabel('Stoic Dreams').evaluate(box => box.indeterminate)).toBe(true);
});

test('turning the filter off shows everything, and on again brings back what was picked', async ({ page }) => {
    const { filter, last } = await openFeedback(page);
    const toggle = filter.getByRole('button', { name: 'Filter' });
    await toggle.click();
    await filter.getByLabel('My Fidelity CDN').check();
    await expect.poll(last).toBe('domain:3');
    await toggle.click();
    await expect.poll(last).toBe('all');
    await expect(filter.locator('#panel')).toBeHidden();
    await toggle.click();
    await expect.poll(last).toBe('domain:3');
    await expect(filter.getByLabel('My Fidelity CDN')).toBeChecked();
    await filter.getByRole('button', { name: 'Clear' }).click();
    await expect.poll(last).toBe('all');
    await expect(filter.getByLabel('My Fidelity CDN')).not.toBeChecked();
});

test('names show as text, and companies with nothing to pick are left out', async ({ page }) => {
    const { filter } = await openFeedback(page);
    await filter.getByRole('button', { name: 'Filter' }).click();
    await expect(filter.locator('legend')).toHaveText(['Stoic Dreams', 'Wyrdloom <b>Studios</b>']);
});

test('a failed load says so, and turning the filter on again retries', async ({ page }) => {
    const { api, filter } = await openFeedback(page);
    const toggle = filter.getByRole('button', { name: 'Filter' });
    api.failSources = true;
    await toggle.click();
    await expect(filter.locator('#companies')).toContainText('could not be loaded');
    api.failSources = false;
    await toggle.click();
    await toggle.click();
    await expect(filter.getByLabel('Task Proxy (app)')).toBeVisible();
});

test('deleting feedback updates the report and the filter, keeping what is picked', async ({ page }) => {
    const { api, table, filter } = await openFeedback(page);
    await filter.getByRole('button', { name: 'Filter' }).click();
    await filter.getByLabel('Stoic Dreams').check();
    await expect(filter.locator('small')).toHaveText(['1', '1', '0']);
    await table.locator('webui-button[title="Delete Feedback"]').first().click();
    await page.locator('webui-dialogs #dlg-confirm').click();
    await expect.poll(() => [...api.deleted]).toEqual([25]);
    await expect(table).not.toContainText('Task Proxy (app)');
    await expect(filter.locator('small')).toHaveText(['1', '0', '0']);
    await expect(filter.getByLabel('Stoic Dreams')).toBeChecked();
});
