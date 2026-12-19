"use strict"
{
    // One feature request on a board the account manages, with everything a manager decides on: its status, merging,
    // the team's response, and for the request and each comment its links, reports, hiding, deleting, and the author's
    // ban. Give it the picked board with setBoard, and open a request by setting a key it subscribes to to its number. After each change it sets the key in
    // data-refresh, so the page's reports reload.
    // Everything visitors wrote is shown with textContent, exactly as typed, links and markup included, so the manager
    // sees the real text and addresses before approving them, and nothing in it can run here.
    const STATUSES = [['open', 'Open'], ['planned', 'Planned'], ['in_progress', 'In Progress'], ['done', 'Done'], ['declined', 'Declined']];
    const REVIEW = { pending: 'Links waiting for review', approved: 'Links approved', rejected: 'Links rejected' };
    const HIDDEN = { reports: 'Hidden by reports until reviewed', manager: 'Hidden by the team' };

    function el(tag, props = {}, ...children) {
        const node = document.createElement(tag);
        Object.entries(props).forEach(([key, value]) => {
            if (value === undefined || value === null || value === false) return;
            if (key === 'text') node.textContent = value;
            else if (key === 'class') node.className = value;
            else if (key.startsWith('on')) node.addEventListener(key.substring(2), value);
            else node.setAttribute(key, value === true ? '' : value);
        });
        children.flat().forEach(child => child !== undefined && child !== null && node.append(child));
        return node;
    }

    webui.define('app-feature-request-admin', {
        constructor() {
            const t = this;
            t._status = t.template.querySelector('#status');
            t._box = t.template.querySelector('#box');
        },
        // Hidden until a request is opened.
        connected() {
            if (!this._item) this.showEmpty();
        },
        // A request number on the board picked on the page, or { boardId, number }.
        setValue(value) {
            const t = this;
            if (value === undefined || value === null || value === '') return;
            let open = value;
            if (typeof value === 'string') {
                try { open = JSON.parse(value); } catch { return; }
            }
            if (typeof open === 'number') open = { number: open };
            const boardId = parseInt(open.boardId || t._pickedBoard);
            const number = parseInt(open.number);
            if (!(boardId > 0) || !(number > 0)) return;
            t.setStatus('');
            t.hidden = false;
            t.open(boardId, number).then(() => t.scrollIntoView?.({ block: 'start', behavior: 'smooth' }));
        },
        // The board picked on the page. Picking another closes a request from the last one.
        setBoard(boardId) {
            const t = this;
            t._pickedBoard = parseInt(boardId) || 0;
            if (t._boardId && t._pickedBoard !== t._boardId) {
                t._ask = {};
                t._item = null;
                t._boardId = 0;
                t.setStatus('');
                t.showEmpty();
            }
        },
        async open(boardId, number) {
            const t = this;
            t._boardId = boardId;
            t._number = number;
            await t.load();
        },
        async load() {
            const t = this;
            const ask = t._ask = {};
            t._box.setAttribute('aria-busy', 'true');
            let item = null, problem = '';
            try {
                const response = await webui.fetchApi(`user/featurerequests/item?boardId=${t._boardId}&number=${t._number}`, null, 'GET');
                if (response.status === 200) item = await response.json();
                else problem = await response.text() || 'This request could not be loaded.';
            } catch (ex) {
                problem = 'This request could not be loaded. Please try again.';
            }
            if (t._ask !== ask) return;
            t._box.removeAttribute('aria-busy');
            t._item = item;
            if (!item) {
                t._box.replaceChildren(el('p', { class: 'empty', text: problem }));
                return;
            }
            t.render();
        },
        showEmpty() {
            this._box.replaceChildren();
            this.hidden = true;
        },
        setStatus(text, theme = 'info') {
            const t = this;
            t._status.textContent = text;
            t._status.dataset.theme = theme;
            t._status.hidden = !text;
        },
        // Sends one change, then shows its result, reloads the request, and tells the page's reports.
        async send(method, path, body, done) {
            const t = this;
            const ask = t._ask = {};
            t._box.querySelectorAll('button').forEach(b => b.disabled = true);
            let message = '', ok = false;
            try {
                const response = await webui.fetchApi(`user/featurerequests/${path}`, { boardId: t._boardId, number: t._number, ...body }, method);
                ok = response.status === 200;
                message = await response.text();
            } catch (ex) {
                message = '';
            }
            if (t._ask !== ask) return;
            if (!ok) {
                t.setStatus(message || 'That didn\'t work. Please try again.', 'danger');
                t._box.querySelectorAll('button').forEach(b => b.disabled = false);
                return;
            }
            t.setStatus(done || message, 'success');
            if (t.dataset.refresh) webui.setData(t.dataset.refresh, Date.now());
            if (path === 'post' && method === 'delete' && !body.commentId) {
                t._item = null;
                t._box.replaceChildren(el('p', { class: 'empty', text: `Request #${t._number} was deleted.` }));
                return;
            }
            await t.load();
        },
        render() {
            const t = this;
            const item = t._item;
            // The comments field is the list of comments here, not their count as in visitors' lists.
            const comments = Array.isArray(item.comments) ? item.comments : [];
            const header = el('header', {},
                el('h3', {}, el('span', { class: 'number', text: `#${item.number} ` }), el('span', { class: 'title', text: item.title })),
                el('p', { class: 'meta', text: `${STATUSES.find(s => s[0] === item.status)?.[1] || (item.status === 'merged' ? 'Merged' : item.status)} · ${item.votes} ${item.votes === 1 ? 'vote' : 'votes'} · ${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}` }));
            const parts = [header];
            if (item.mergedInto) parts.push(el('p', { class: 'merged', text: `Merged into request #${item.mergedInto}. Its votes moved there. Setting a status takes it out of the merge.` }));
            parts.push(t.renderDecisions(item));
            parts.push(t.renderPost(item, 0));
            parts.push(el('h4', { text: comments.length ? `Comments (${comments.length})` : 'No comments yet' }));
            if (comments.length) parts.push(el('ol', { class: 'comments' }, comments.map(c => el('li', {}, t.renderPost(c, c.id)))));
            parts.push(t.renderRespond(item));
            t._box.replaceChildren(...parts);
        },
        renderDecisions(item) {
            const t = this;
            const status = el('select', { id: 'set-status', 'aria-label': 'Status' },
                STATUSES.map(([value, text]) => el('option', { value, text, selected: item.status === value })));
            if (item.status === 'merged') status.prepend(el('option', { value: '', text: 'Merged', selected: true, disabled: true }));
            const into = el('input', { id: 'merge-into', type: 'number', min: '1', 'aria-label': 'Request number to merge into', placeholder: 'Request #' });
            return el('div', { class: 'decisions' },
                el('label', { for: 'set-status', text: 'Status' }), status,
                el('button', { type: 'button', text: 'Save status', onclick: _ => {
                    if (!status.value) return t.setStatus('Pick a status.', 'warning');
                    t.send('patch', 'status', { status: status.value }, `Status set to ${status.selectedOptions[0].textContent}.`);
                } }),
                el('label', { for: 'merge-into', text: 'Merge into' }), into,
                el('button', { type: 'button', text: 'Merge', onclick: _ => {
                    const intoNumber = parseInt(into.value);
                    if (!(intoNumber > 0) || intoNumber === item.number) return t.setStatus('Enter the number of the request to merge this one into.', 'warning');
                    t.send('post', 'merge', { intoNumber }, `Merged into request #${intoNumber}.`);
                } }));
        },
        // A request (commentId 0) or a comment: what it says, and what can be done about it.
        renderPost(post, commentId) {
            const t = this;
            const kind = commentId ? 'comment' : 'request';
            const flags = [];
            if (post.team) flags.push(el('span', { class: 'badge team', text: 'Team' }));
            if (commentId && commentId === t._item.responseId) flags.push(el('span', { class: 'badge', text: 'Official response' }));
            if (REVIEW[post.review] && post.review !== 'approved') flags.push(el('span', { class: `badge ${post.review}`, text: REVIEW[post.review] }));
            if (post.review === 'approved') flags.push(el('span', { class: 'badge', text: REVIEW.approved }));
            if (post.hiddenReason) flags.push(el('span', { class: 'badge hidden', text: HIDDEN[post.hiddenReason] || 'Hidden' }));
            if (post.edited) flags.push(el('span', { class: 'badge', text: 'Edited' }));
            const who = post.team ? 'The team' : `Member ${post.member}${post.banned ? ' (banned)' : ''}`;
            const reports = post.reports || [];
            const actions = [];
            if (post.review === 'pending' || post.hiddenReason === 'reports') {
                actions.push(el('button', { type: 'button', class: 'approve', text: post.review === 'pending' ? 'Approve links' : 'Show again', title: 'Its links work for exactly this text, and it shows again if reports hid it',
                    onclick: _ => t.send('post', 'review', { commentId, decision: 'approve', textHash: post.textHash }, post.review === 'pending' ? 'Links approved.' : 'Shown again.') }));
                actions.push(el('button', { type: 'button', text: 'Reject', title: 'Hide it, with its links kept as plain text',
                    onclick: _ => t.send('post', 'review', { commentId, decision: 'reject', textHash: post.textHash }, 'Rejected and hidden.') }));
            } else {
                actions.push(el('button', { type: 'button', text: post.hidden ? 'Show' : 'Hide',
                    onclick: _ => t.send('post', 'hide', { commentId, hidden: post.hidden ? 'false' : 'true' }, post.hidden ? 'Shown again.' : 'Hidden.') }));
            }
            if (!post.team) {
                actions.push(el('button', { type: 'button', text: post.banned ? `Unban member ${post.member}` : `Ban member ${post.member}`,
                    onclick: _ => t.send('post', 'ban', { member: post.member, banned: post.banned ? 'false' : 'true' }, post.banned ? `Member ${post.member} unbanned.` : `Member ${post.member} banned.`) }));
            }
            const confirm = el('span', { class: 'confirm', hidden: true },
                el('span', { text: commentId ? 'Delete this comment? This can\'t be undone.' : 'Delete this request with its comments and votes? This can\'t be undone.' }),
                el('button', { type: 'button', class: 'danger', text: 'Delete', onclick: _ => t.send('delete', 'post', { commentId }, commentId ? 'Comment deleted.' : '') }),
                el('button', { type: 'button', text: 'Keep', onclick: _ => { confirm.hidden = true; } }));
            actions.push(el('button', { type: 'button', class: 'danger', text: `Delete ${kind}`, onclick: _ => { confirm.hidden = false; } }), confirm);
            return el('article', { class: `post ${kind}`, 'data-comment': `${commentId}` },
                el('p', { class: 'by' }, el('span', { text: `${who} · ${post.created ? new Date(post.created).toLocaleString() : ''}` }), ...flags),
                el('div', { class: 'text', text: post.body || '' }),
                reports.length ? el('div', { class: 'reports' },
                    el('p', { text: `${reports.length} open ${reports.length === 1 ? 'report' : 'reports'}:` }),
                    el('ul', {}, reports.map(r => el('li', { text: `Member ${r.member}: ${r.reason || '(no reason given)'}` })))) : null,
                el('div', { class: 'actions' }, actions));
        },
        renderRespond(item) {
            const t = this;
            const body = el('textarea', { id: 'respond-body', maxlength: '3000', rows: '4' });
            const pin = el('input', { id: 'respond-pin', type: 'checkbox', checked: !item.responseId });
            return el('form', { class: 'respond', onsubmit: ev => {
                    ev.preventDefault();
                    const text = body.value.trim();
                    if (!text) return t.setStatus('Write a response first.', 'warning');
                    t.send('post', 'respond', { body: text, pin: pin.checked ? 'true' : 'false' }, pin.checked ? 'Response posted and pinned.' : 'Team comment posted.');
                } },
                el('label', { for: 'respond-body', text: 'Team response' }),
                el('p', { class: 'hint', text: 'Shown with a Team badge. Basic markdown works, and your links work at once.' }),
                body,
                el('label', { class: 'check' }, pin, el('span', { text: 'Pin as the official response, shown with the request' })),
                el('button', { type: 'submit', text: 'Post response' }));
        },
        shadowTemplate: `
<p id="status" role="status" hidden></p>
<div id="box"></div>
<style type="text/css">
:host {
display:block;
}
:host([hidden]) {
display:none;
}
[hidden] {
display:none !important;
}
#status {
padding:calc(0.5 * var(--padding, 8px)) var(--padding, 8px);
border-radius:var(--corners-small, 4px);
border:1px solid var(--color-line-strong, currentColor);
}
#status[data-theme="danger"] {
border-color:var(--color-danger, #c00);
}
#status[data-theme="success"] {
border-color:var(--color-success, #080);
}
h3 {
margin:0;
overflow-wrap:anywhere;
}
.meta, .by, .hint {
opacity:0.85;
margin:0.25em 0;
}
.by {
display:flex;
flex-wrap:wrap;
align-items:center;
gap:0.5em;
}
.badge {
font-size:0.85em;
padding:0 0.5em;
border:1px solid var(--color-line-strong, currentColor);
border-radius:var(--corners-small, 4px);
}
.badge.pending, .badge.hidden {
border-color:var(--color-warning, #b80);
}
.badge.team {
border-color:var(--color-info, #08c);
}
.decisions, .actions {
display:flex;
flex-wrap:wrap;
align-items:center;
gap:0.5em;
margin:var(--padding, 8px) 0;
}
.post {
padding:var(--padding, 8px);
margin:var(--padding, 8px) 0;
border:1px solid var(--color-line, currentColor);
border-radius:var(--corners-small, 4px);
}
.text {
white-space:pre-wrap;
overflow-wrap:anywhere;
font-family:var(--font-family-mono, monospace);
padding:calc(0.5 * var(--padding, 8px));
}
.comments {
list-style:none;
padding:0;
margin:0;
}
.respond {
display:grid;
gap:0.5em;
}
.check {
display:flex;
align-items:center;
gap:0.5em;
}
textarea, input, select, button {
font:inherit;
color:inherit;
background-color:transparent;
border:1px solid var(--color-line-strong, currentColor);
border-radius:var(--corners-small, 4px);
padding:calc(0.5 * var(--padding, 8px));
}
option {
background-color:var(--color-background, white);
}
button {
cursor:pointer;
}
button.danger {
border-color:var(--color-danger, #c00);
}
button:disabled {
opacity:0.6;
cursor:default;
}
textarea:focus-visible, input:focus-visible, select:focus-visible, button:focus-visible {
outline:var(--focus-outline, 2px solid currentColor);
outline-offset:var(--focus-offset, 2px);
}
.confirm {
display:inline-flex;
flex-wrap:wrap;
align-items:center;
gap:0.5em;
}
</style>
`
    });
}
