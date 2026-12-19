import { test, expect, openPage } from './support/site.mjs';

// A fake api.myfi.ws for a signed-in user who manages one domain with one feature request board, shaped as the database
// functions in Apis/Databases answer.
const BOARD = { id: 81, name: 'Acme Ideas', description: 'Tell us what to build.', key: '00000000-0000-4000-8000-000000000081', paused: false, status: 'Active', requests: 2, review: 1, created: 'Today' };
const REQUESTS = [
    { id: 91, number: 1, title: 'Dark theme', status_key: 'planned', status: 'Planned', votes: 4, comments: 2, review: '', member: 3, banned: false, created: 'Today' },
    { id: 92, number: 2, title: 'Export <b>CSV</b>', status_key: 'open', status: 'Open', votes: 1, comments: 0, review: 'Links waiting', member: 7, banned: false, created: 'Today' },
];
const ITEM = {
    number: 1, title: 'Dark <i>theme</i>', status: 'planned', votes: 4, linksApproved: false, hidden: false, edited: false, created: '2026-12-18T10:00:00Z',
    body: 'Please see [this](https://evil.example/login)\n<script>window.__hacked = 1</script> {APP_NAME}',
    member: 3, banned: false, review: 'pending', textHash: 'hash-of-request-1', hiddenReason: null, responseId: 0,
    reports: [{ reason: 'Looks like <b>spam</b>', member: 9, created: '2026-12-18T11:00:00Z' }],
    comments: [
        { id: 501, textHash: 'hash-of-comment-501', body: '<img src=x onerror="window.__hacked = 2">Me too', team: false, mine: false, linksApproved: true, hidden: false, edited: false, created: '2026-12-18T12:00:00Z', member: 5, banned: true, review: 'none', hiddenReason: 'reports', reports: [] },
        { id: 502, body: 'Planned for spring.', team: true, mine: false, linksApproved: true, hidden: false, edited: false, created: '2026-12-18T13:00:00Z', member: 1, banned: false, review: 'none', hiddenReason: null, reports: [] },
    ],
};
const report = (columns, items) => ({ page: 1, pageCount: 1, perPage: 10, total: items.length, columns, items });

async function mockApi(page, { itemStatus = 200, failPath = '' } = {}) {
    const sent = [];
    await page.route('https://api.myfi.ws/**', async route => {
        const request = route.request();
        const url = new URL(request.url());
        const headers = { 'access-control-allow-origin': new URL(page.url()).origin, 'access-control-allow-credentials': 'true' };
        if (request.method() === 'OPTIONS') {
            return route.fulfill({ status: 204, headers: { ...headers, 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
        }
        const json = body => route.fulfill({ headers, contentType: 'application/json', body: JSON.stringify(body) });
        const text = (body, status = 200) => route.fulfill({ status, headers, contentType: 'text/plain', body });
        const path = url.pathname;
        if (request.method() !== 'GET' && path !== '/user/roles') sent.push({ method: request.method(), path, body: JSON.parse(request.postData() || '{}') });
        if (request.method() === 'GET' && path === '/user/featurerequests/item') sent.push({ method: 'GET', path, body: Object.fromEntries(url.searchParams) });
        if (path === failPath) return text('Only the board\'s managers can do that.', 400);
        switch (path) {
            case '/user/roles': return text('1');
            case '/user/companies/options': return json([{ value: 1, display: 'Acme Studio' }]);
            case '/user/domains/options': return json([{ value: 11, display: 'Acme Studio' }]);
            case '/user/featurerequests/boards/options': return json([{ value: BOARD.id, display: BOARD.name }]);
            case '/user/featurerequests/boards': return json(report('Name|name;Key|key;Status|status;Requests:|requests;Needs Review:|review', [BOARD]));
            case '/user/featurerequests': return json(report('Number:|number;Title|title;Status|status;Votes:|votes;Review|review;Member:|member', REQUESTS));
            case '/user/featurerequests/queue': return json(report('Request:|number;Post|kind;Text|text;Why|why;Member:|member', [
                { request_id: 92, number: 2, comment_id: 0, kind: 'Request', text: 'Export <b>CSV</b> — see https://evil.example', full_text: 'Export <b>CSV</b> — see https://evil.example/a\nsecond line', why: 'Links waiting', member: 7, banned: false },
            ]));
            case '/user/featurerequests/item': return itemStatus === 200 ? json(ITEM) : text('This request was not found.', itemStatus);
            default: return text('Done.');
        }
    });
    return sent;
}

// The page's own tabs, not the Boards report's Requests column, whose sort button has the same name.
const openTab = (page, name) => page.locator('webui-tabs > webui-button[slot="tabs"]', { hasText: name }).click();

async function openBoards(page, options) {
    const sent = await mockApi(page, options);
    await openPage(page, '/feature-requests');
    await expect(page.locator('webui-report[api="/user/featurerequests/boards"]')).toContainText('Acme Ideas');
    return sent;
}

// Opens request 1 from the Requests tab, below the tabs.
async function manageRequest(page, options) {
    const sent = await openBoards(page, options);
    // Nothing shows below the tabs until a request is opened.
    await expect(page.locator('app-feature-request-admin')).toHaveAttribute('hidden', '');
    await openTab(page, 'Requests');
    await page.locator('webui-report[api="/user/featurerequests"] webui-button[title="Manage request 1"]').click();
    const admin = page.locator('app-feature-request-admin');
    await expect(admin.locator('h3')).toHaveText('#1 Dark <i>theme</i>');
    return { sent, admin };
}

test('lists the domain\'s boards, and gives the code for a site with the board\'s key', async ({ page }) => {
    await openBoards(page);
    const row = page.locator('webui-report[api="/user/featurerequests/boards"] tr', { hasText: 'Acme Ideas' });
    await expect(row).toContainText(BOARD.key);
    await row.locator('webui-button[title="Board Code"]').click();
    await expect(page.locator('webui-dialogs')).toContainText(`<webui-feature-requests key="${BOARD.key}" base="/feature-requests"></webui-feature-requests>`);
});

test('adding a board sends the domain, and pausing one keeps its name and description', async ({ page }) => {
    const sent = await openBoards(page);
    await page.getByRole('button', { name: 'Add Board' }).click();
    const dialog = page.locator('webui-dialogs');
    await dialog.getByLabel('Board Name').fill('Ideas');
    await dialog.locator('#dlg-confirm').click();
    await expect.poll(() => sent.find(s => s.path === '/user/featurerequests/board/create')?.body).toMatchObject({ domainId: '11', name: 'Ideas' });
    await page.locator('webui-report[api="/user/featurerequests/boards"] webui-button[title="Pause Acme Ideas"]').click();
    await dialog.locator('#dlg-confirm').click();
    await expect.poll(() => sent.find(s => s.path === '/user/featurerequests/board')).toBeTruthy();
    const patch = sent.find(s => s.path === '/user/featurerequests/board');
    expect(patch.method).toBe('PATCH');
    expect(patch.body).toMatchObject({ boardId: '81', paused: 'true', name: BOARD.name, description: BOARD.description });
});

test('the requests report asks for the picked board, with all requests until another filter is picked', async ({ page }) => {
    const sent = await openBoards(page);
    await openTab(page, 'Requests');
    await expect(page.locator('webui-report[api="/user/featurerequests"]')).toContainText('Export <b>CSV</b>');
    await expect(page.locator('webui-report[api="/user/featurerequests"] b')).toHaveCount(0);
    expect(sent.find(s => s.path === '/user/featurerequests').body).toMatchObject({ boardId: '81', filter: 'all' });
});

test('the review queue shows a post\'s full text as typed', async ({ page }) => {
    await openBoards(page);
    await openTab(page, 'Review Queue');
    const queue = page.locator('webui-report[api="/user/featurerequests/queue"]');
    await expect(queue).toContainText('Links waiting');
    await queue.locator('webui-button[title="Read this Request"]').click();
    const pre = page.locator('webui-dialogs pre');
    await expect(pre).toHaveText('Export <b>CSV</b> — see https://evil.example/a\nsecond line');
    await expect(page.locator('webui-dialogs b')).toHaveCount(0);
});

test('Manage shows the request, its reports, and its comments exactly as typed', async ({ page }) => {
    const { sent, admin } = await manageRequest(page);
    expect(sent.find(s => s.path === '/user/featurerequests/item').body).toEqual({ boardId: '81', number: '1' });
    const request = admin.locator('article.request');
    await expect(request.locator('.text')).toHaveText(ITEM.body);
    await expect(request).toContainText('Member 3');
    await expect(request).toContainText('Links waiting for review');
    await expect(request.locator('.reports li')).toHaveText('Member 9: Looks like <b>spam</b>');
    const comments = admin.locator('.comments > li');
    await expect(comments).toHaveCount(2);
    await expect(comments.nth(0).locator('.text')).toHaveText('<img src=x onerror="window.__hacked = 2">Me too');
    await expect(comments.nth(0)).toContainText('Member 5 (banned)');
    await expect(comments.nth(0)).toContainText('Hidden by reports until reviewed');
    await expect(comments.nth(1)).toContainText('The team');
    await expect(admin.locator('script, img, i, b, a')).toHaveCount(0);
    expect(await page.evaluate(() => window.__hacked)).toBeUndefined();
});

test('approving links, hiding, and banning send the board, request, and post, then reload', async ({ page }) => {
    const { sent, admin } = await manageRequest(page);
    await admin.locator('article.request').getByRole('button', { name: 'Approve links' }).click();
    await expect(admin.locator('#status')).toHaveText('Links approved.');
    expect(sent.find(s => s.path === '/user/featurerequests/review').body).toEqual({ boardId: 81, number: 1, commentId: 0, decision: 'approve', textHash: 'hash-of-request-1' });
    await expect.poll(() => sent.filter(s => s.path === '/user/featurerequests/item').length).toBe(2);
    await admin.locator('.comments > li').nth(0).getByRole('button', { name: 'Show again' }).click();
    await expect.poll(() => sent.filter(s => s.path === '/user/featurerequests/review').length).toBe(2);
    expect(sent.filter(s => s.path === '/user/featurerequests/review')[1].body).toMatchObject({ commentId: 501, decision: 'approve', textHash: 'hash-of-comment-501' });
    await expect(admin.locator('.comments > li').nth(0).getByRole('button', { name: 'Unban member 5' })).toBeEnabled();
    await admin.locator('.comments > li').nth(0).getByRole('button', { name: 'Unban member 5' }).click();
    await expect(admin.locator('#status')).toHaveText('Member 5 unbanned.');
    expect(sent.find(s => s.path === '/user/featurerequests/ban').body).toEqual({ boardId: 81, number: 1, member: 5, banned: 'false' });
    await admin.locator('.comments > li').nth(1).getByRole('button', { name: 'Hide' }).click();
    await expect(admin.locator('#status')).toHaveText('Hidden.');
    expect(sent.find(s => s.path === '/user/featurerequests/hide').body).toEqual({ boardId: 81, number: 1, commentId: 502, hidden: 'true' });
    // The team's posts have no ban button.
    await expect(admin.locator('.comments > li').nth(1).getByRole('button', { name: /ban/i })).toHaveCount(0);
});

test('status, merge, and the team response are sent for the open request', async ({ page }) => {
    const { sent, admin } = await manageRequest(page);
    await admin.getByLabel('Status').selectOption('in_progress');
    await admin.getByRole('button', { name: 'Save status' }).click();
    await expect(admin.locator('#status')).toHaveText('Status set to In Progress.');
    expect(sent.find(s => s.path === '/user/featurerequests/status').body).toEqual({ boardId: 81, number: 1, status: 'in_progress' });
    await admin.getByRole('button', { name: 'Merge' }).click();
    await expect(admin.locator('#status')).toHaveText('Enter the number of the request to merge this one into.');
    await admin.getByLabel('Request number to merge into').fill('2');
    await admin.getByRole('button', { name: 'Merge' }).click();
    await expect(admin.locator('#status')).toHaveText('Merged into request #2.');
    expect(sent.find(s => s.path === '/user/featurerequests/merge').body).toEqual({ boardId: 81, number: 1, intoNumber: 2 });
    await admin.getByLabel('Team response').fill('Coming in **March**.');
    await admin.getByRole('button', { name: 'Post response' }).click();
    await expect(admin.locator('#status')).toHaveText('Response posted and pinned.');
    expect(sent.find(s => s.path === '/user/featurerequests/respond').body).toEqual({ boardId: 81, number: 1, body: 'Coming in **March**.', pin: 'true' });
});

test('deleting asks first, and a refused change shows the reason', async ({ page }) => {
    const { sent, admin } = await manageRequest(page, { failPath: '/user/featurerequests/post' });
    const comment = admin.locator('.comments > li').nth(0);
    await comment.getByRole('button', { name: 'Delete comment' }).click();
    await expect(comment.locator('.confirm')).toContainText('Delete this comment?');
    await comment.getByRole('button', { name: 'Keep' }).click();
    await expect(comment.locator('.confirm')).toBeHidden();
    await comment.getByRole('button', { name: 'Delete comment' }).click();
    await comment.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(admin.locator('#status')).toHaveText('Only the board\'s managers can do that.');
    expect(sent.find(s => s.path === '/user/featurerequests/post')).toMatchObject({ method: 'DELETE', body: { boardId: 81, number: 1, commentId: 501 } });
    await expect(comment.getByRole('button', { name: 'Delete comment' })).toBeEnabled();
});

test('a request that can\'t be loaded says why', async ({ page }) => {
    await mockApi(page, { itemStatus: 404 });
    await openPage(page, '/feature-requests');
    await expect(page.locator('webui-report[api="/user/featurerequests/boards"]')).toContainText('Acme Ideas');
    await openTab(page, 'Requests');
    await page.locator('webui-report[api="/user/featurerequests"] webui-button[title="Manage request 2"]').click();
    await expect(page.locator('app-feature-request-admin .empty')).toHaveText('This request was not found.');
});
