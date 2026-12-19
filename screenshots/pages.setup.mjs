import { expect } from '../tests/support/site.mjs';

// My Fidelity's setup for screenshots/pages.shots.mjs. The management pages show a sample account, so the pictures show
// the service in use rather than empty tables. The answers match what the database functions in Apis/Databases return.
// Everything is made up and answered here, so nothing reaches api.myfi.ws or a real account.

const when = (day, time) => `November ${String(day).padStart(2, '0')}, 2026 ${time} UTC`;
const report = (columns, items) => ({ page: 1, pageCount: 1, perPage: 10, total: items.length, columns, items });

const companies = [
    { id: 1, name: 'Acme Studio', address: '123 Main Street\nSpringfield, IL 62701', created: when(2, '09:15 AM'), updated: when(2, '09:15 AM') },
    { id: 2, name: 'Northwind Apps', address: '', created: when(1, '04:40 PM'), updated: when(2, '11:05 AM') },
];
const domains = [
    { id: 11, name: 'Acme Studio', domain: 'www.acmestudio.example', created: when(2, '09:20 AM'), updated: when(2, '09:20 AM') },
    { id: 12, name: 'Acme Shop', domain: 'shop.acmestudio.example', created: when(2, '09:32 AM'), updated: when(2, '10:01 AM') },
];
const pendingDomains = [
    { id: 13, name: 'Acme Docs', domain: 'docs.acmestudio.example', key: '7f3c9a1e-5b2d-4c8e-9a6f-2d1b0c4e8f37', created: when(2, '01:10 PM'), updated: when(2, '01:10 PM') },
];
const apps = [
    { id: 61, name: 'Acme Desktop', key: '5e2b8d4f-7a1c-4f3e-9b6d-1c0a8e7f2d59', sessions: 4, created: when(2, '09:50 AM'), updated: when(2, '09:50 AM') },
];
const feedback = [
    ['Acme Studio', 'Jordan', 'The checkout page took a long time to load on my phone this morning.', '08:12 AM'],
    ['Acme Desktop (app)', 'Guest', 'Love the new dark theme. Could the font be a little larger?', '10:47 AM'],
    ['Acme Studio', 'Priya', 'The download link in the welcome email goes to a page that is not found.', '01:30 PM'],
].map(([source, user, message, time], index) => ({ id: 21 + index, source, company: 'Acme Studio', user, message: message.length > 100 ? `${message.slice(0, 99).trimEnd()}…` : message, fullmessage: message, created: when(2, time) })).reverse();
const feedbackCounts = [
    { company: 'Acme Studio', source: 'Acme Studio', count: 2, latest: when(2, '01:30 PM') },
    { company: 'Acme Studio', source: 'Acme Desktop (app)', count: 1, latest: when(2, '10:47 AM') },
    { company: 'Acme Studio', source: 'Acme Shop', count: 0, latest: '' },
];
const newsletters = [
    { id: 31, name: 'Studio Notes', key: '3b8e4f2a-1c6d-4e9b-8a7f-5d2c1b0e9a43', status: 'Active', paused: false, credential_id: 61, sender: 'Newsletters (n***@a***.example)', subscribers: 248, pending: 6, created: when(2, '09:40 AM'), description: 'What we shipped this month.' },
    { id: 32, name: 'Release News', key: '9d1a7c3e-2f4b-4a8d-b6e5-0c3f2a1d8b76', status: 'Paused', paused: true, credential_id: 0, sender: 'Not chosen', subscribers: 0, pending: 0, created: when(2, '02:15 PM'), description: '' },
];

const senders = [
    { id: 61, label: 'Newsletters', address: 'n***@a***.example', server: 'smtp.acmestudio.example:587 (STARTTLS)', status: 'Ready', ready: true, details: 'Signed in and sent a test email to this address.', limits: '100 an hour, 500 a day', smtp_host: 'smtp.acmestudio.example', smtp_port: 587, smtp_security: 'starttls', hourly_limit: 100, daily_limit: 500, sent: 37, failed: 1, newsletters: 1 },
    { id: 62, label: 'Support', address: 's***@a***.example', server: 'smtp.acmestudio.example:465 (TLS)', status: 'Checking', ready: false, details: '', limits: '50 an hour, 300 a day', smtp_host: 'smtp.acmestudio.example', smtp_port: 465, smtp_security: 'tls', hourly_limit: 50, daily_limit: 300, sent: 0, failed: 0, newsletters: 0 },
];

const boards = [
    { id: 81, name: 'Acme Ideas', description: 'Tell us what to build next.', key: '3d9e1f6a-2b7c-4e5d-8a0f-6c4b2e9d1a73', paused: false, status: 'Active', requests: 3, review: 1, created: when(2, '02:15 PM') },
];
const requests = [
    { id: 91, number: 1, title: 'Dark theme for the shop', status_key: 'planned', status: 'Planned', votes: 42, comments: 5, review: '', member: 3, banned: false, created: when(1, '09:00 AM'), updated: when(2, '11:20 AM') },
    { id: 92, number: 2, title: 'Export orders to CSV', status_key: 'open', status: 'Open', votes: 17, comments: 2, review: 'Links waiting', member: 7, banned: false, created: when(2, '08:40 AM'), updated: when(2, '08:40 AM') },
    { id: 93, number: 3, title: 'Gift cards', status_key: 'in_progress', status: 'In Progress', votes: 9, comments: 0, review: '', member: 12, banned: false, created: when(2, '01:05 PM'), updated: when(2, '01:05 PM') },
];
// My Fidelity's own public board on /ideas, as a visitor who isn't signed in sees it.
const ideas = [
    ['Webhooks when a newsletter subscriber confirms', 'planned', 31, 4, 'Send a request to my server when someone confirms, so I can add them to my own list.'],
    ['Import subscribers from a CSV file', 'in_progress', 24, 2, 'I am moving from another service and have a few hundred subscribers to bring over.'],
    ['Weekly email summary of new feedback', 'open', 12, 1, 'A short email each Monday listing the feedback my sites received that week.'],
    ['Short links with my own domain', 'open', 8, 0, 'Use go.acmestudio.example for short links instead of the shared domain.'],
].map(([title, status, votes, comments, body], index) => ({ number: index + 1, title, status, votes, comments, mine: false, voted: false, linksApproved: true, hidden: false, edited: false, created: `2026-10-${String(20 + index).padStart(2, '0')}T15:00:00Z`, body, excerpt: body }));
const answers = {
    '/featurerequests/board': () => ({ name: 'My Fidelity Ideas', description: 'Suggest what My Fidelity should do next.', open: true, signedIn: false, banned: false }),
    '/featurerequests/list': () => ({ page: 1, pageCount: 1, perPage: 20, total: ideas.length, items: ideas }),
    '/user/companies/options': () => companies.map(c => ({ value: c.id, display: c.name })),
    '/user/domains/options': () => domains.map(d => ({ value: d.id, display: d.name })),
    '/user/featurerequests/boards/options': () => boards.map(b => ({ value: b.id, display: b.name })),
    '/user/featurerequests/boards': () => report('Name|name;Key|key;Status|status;Requests:|requests;Needs Review:|review;Created:|created', boards),
    '/user/featurerequests': () => report('Number:|number;Title|title;Status|status;Votes:|votes;Comments:|comments;Review|review;Member:|member;Created:|created', requests),
    '/user/newsletters/options': () => newsletters.map(n => ({ value: n.id, display: n.name })),
    '/user/companies': () => report('Name|name;Postal Address|address;Created:|created;Last Updated:|updated', companies),
    '/user/domains': () => report('Name|name;Domain|domain;Created:|created;Last Updated:|updated', domains),
    '/user/domains/pending': () => report('Name|name;Domain|domain;Created:|created;Last Updated:|updated', pendingDomains),
    '/user/apps': () => report('Name|name;App Key|key;Signed In|sessions;Created:|created;Last Updated:|updated', apps),
    '/user/feedback': () => report('From|source;Company|company;User|user;Message|message;Created:|created', feedback),
    '/user/feedback/sources': () => [{ id: 1, name: 'Acme Studio', sources: [
        { kind: 'domain', id: 11, name: 'Acme Shop', count: 0 }, { kind: 'domain', id: 12, name: 'Acme Studio', count: 2 }, { kind: 'app', id: 61, name: 'Acme Desktop', count: 1 },
    ] }],
    '/user/feedback/counts': () => report('Company|company;From|source;Count:|count;Latest:|latest', feedbackCounts),
    '/user/newsletters': () => report('Name|name;Key|key;Status|status;Sends From|sender;Subscribers:|subscribers;Pending:|pending;Created:|created', newsletters),
    '/user/email/credentials': () => report('Name|label;Address|address;Mail Server|server;Status|status;Details|details;Limits|limits;Sent (24 hours):|sent;Failed (24 hours):|failed;Newsletters:|newsletters', senders),
    '/user/email/credentials/options': () => senders.map(s => ({ value: s.id, display: `${s.label} (${s.address})` })),
    '/user/newsletter/failures': () => report('When|happened;Campaign|campaign;Recipient|recipient;Attempt:|attempt;Problem|problem;Code|code;Server Message|message;Retrying|retrying', [
        { id: 71, happened: when(2, '10:12 AM'), campaign: 'Welcome', recipient: 'p***@e***.com', attempt: 1, problem: 'Temporary', code: '421', message: 'Service not available, try again later', retrying: 'Yes' },
    ]),
    '/user/newsletter/campaigns': () => report('Name|name;Subject|subject;Type|type;Delay (minutes):|delay;Queued:|queued;Sent:|sent;Updated:|updated', [
        { id: 41, name: 'Welcome', subject: 'Welcome to Studio Notes', type: 'Delayed', delay: 0, queued: 2, sent: 0, updated: when(2, '09:45 AM'), body_html: '', body_text: '', campaign_type: 'delayed', send_offset_minutes: 0 },
    ]),
    '/user/newsletter/subscribers': () => report('Email|email;Status|status;Signed Up:|created;Confirmed:|confirmed', [
        { id: 51, email: 'j***@e***.com', status: 'Confirmed', created: when(1, '08:00 AM'), confirmed: when(1, '08:03 AM') },
    ]),
    '/user/newsletters/analytics': () => report('Newsletter|name;Subscribers:|confirmed;Pending:|pending;Unsubscribed:|unsubscribed;New (30 days):|recent;Emails Queued:|queued;Emails Sent:|sent;Emails Failed:|failed', [
        { id: 31, name: 'Studio Notes', confirmed: 248, pending: 6, unsubscribed: 9, recent: 37, queued: 2, sent: 0, failed: 0 },
        { id: 32, name: 'Release News', confirmed: 0, pending: 0, unsubscribed: 0, recent: 0, queued: 0, sent: 0, failed: 0 },
    ]),
};

// Text each page shows once its sample data has loaded.
const loaded = {
    '/senders': 'Signed in and sent a test email',
    '/companies': 'Northwind Apps',
    '/domains': 'docs.acmestudio.example',
    '/apps': 'Acme Desktop',
    '/feedback': 'Jordan',
    '/newsletters': 'Studio Notes',
    '/feature-requests': 'Acme Ideas',
    '/ideas': 'Import subscribers from a CSV file',
};

export async function setup(page, route) {
    if (!loaded[route]) return;
    // Added after the shared signIn, so this handler sees API requests first and passes on the roles request.
    await page.route('https://api.myfi.ws/**', route => {
        const request = route.request();
        const answer = answers[new URL(request.url()).pathname];
        if (!answer) return route.fallback();
        const origin = request.headers().origin || new URL(page.url()).origin;
        const headers = { 'access-control-allow-origin': origin, 'access-control-allow-credentials': 'true' };
        if (request.method() === 'OPTIONS') {
            return route.fulfill({ status: 204, headers: { ...headers, 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
        }
        return route.fulfill({ headers, contentType: 'application/json', body: JSON.stringify(answer()) });
    });
}

export async function prepare(page, route) {
    const text = loaded[route];
    if (text) await expect(page.locator('webui-app')).toContainText(text);
}
