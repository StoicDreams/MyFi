import { test, expect, openPage } from './support/site.mjs';

// My Fidelity's own feature request board, answered as api.myfi.ws's featurerequests functions answer.
const KEY = 'f98b9434-bbbd-45b7-bb41-cdf643a765ea';
const IDEAS = [
    { number: 1, title: 'Import subscribers', status: 'planned', votes: 5, comments: 0, mine: false, voted: false, linksApproved: true, hidden: false, edited: false, created: '2026-12-01T10:00:00Z', body: 'From a <b>CSV</b> file.', excerpt: 'From a <b>CSV</b> file.' },
    { number: 2, title: 'Webhooks', status: 'open', votes: 2, comments: 0, mine: false, voted: false, linksApproved: true, hidden: false, edited: false, created: '2026-12-02T10:00:00Z', body: 'When a subscriber confirms.', excerpt: 'When a subscriber confirms.' },
];

async function mockBoard(page) {
    const keys = [];
    await page.route('https://api.myfi.ws/featurerequests/**', route => {
        const request = route.request();
        const url = new URL(request.url());
        const headers = { 'access-control-allow-origin': request.headers().origin || '*', 'access-control-allow-credentials': 'true' };
        if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...headers, 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
        const body = request.postData() ? JSON.parse(request.postData()) : Object.fromEntries(url.searchParams);
        keys.push(body.key);
        const send = answer => route.fulfill({ headers, contentType: 'application/json', body: JSON.stringify(answer) });
        switch (`${request.method()} ${url.pathname}`) {
            case 'GET /featurerequests/board': return send({ name: 'My Fidelity Ideas', description: 'Suggest what to build.', open: true, signedIn: false, banned: false });
            case 'POST /featurerequests/list': return send({ page: 1, pageCount: 1, perPage: body.perPage, total: IDEAS.length, items: IDEAS });
            case 'GET /featurerequests/item': return send(IDEAS.find(i => i.number === parseInt(body.number)));
            case 'POST /featurerequests/comments': return send({ page: 1, pageCount: 1, perPage: body.perPage, total: 0, items: [] });
        }
        return route.fulfill({ status: 404, headers, contentType: 'text/plain', body: 'Unknown' });
    });
    return keys;
}

test('the ideas page shows My Fidelity\'s board, and opening a request keeps the page with a shareable address', async ({ page }) => {
    const keys = await mockBoard(page);
    await openPage(page, '/ideas');
    const board = page.locator('webui-feature-requests');
    await expect(board).toHaveAttribute('view', 'list');
    await expect(board).toContainText('Import subscribers');
    await expect(board).toContainText('From a <b>CSV</b> file.');
    expect(keys.every(key => key === KEY)).toBe(true);

    await board.getByRole('link', { name: 'Webhooks' }).click();
    await expect(page).toHaveURL(/\/ideas\/issue-2$/);
    await expect(board).toHaveAttribute('view', 'item');
    await expect(board).toContainText('When a subscriber confirms.');
    await expect(page.locator('webui-app')).toContainText('Tell us what My Fidelity should do next.');
});

test('a shared request address opens the ideas page on that request', async ({ page }) => {
    await mockBoard(page);
    await openPage(page, '/ideas/issue-1');
    const board = page.locator('webui-feature-requests');
    await expect(board).toHaveAttribute('view', 'item');
    await expect(board).toContainText('From a <b>CSV</b> file.');
    await expect(page.locator('webui-app')).toContainText('Tell us what My Fidelity should do next.');
});
