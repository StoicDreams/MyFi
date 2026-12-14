"use strict"
{
    // The filter on the feedback page: a button that turns filtering on and off, and while it is on, every company in the
    // account with its domains and apps to pick from. Off, or with nothing picked, the report shows all feedback.
    // It writes what to show to the key in data-filter, as the API's sources field takes it: "all", or a list such as
    // "company:1,domain:5,app:3". Picks are kept while it is off.
    const API = 'user/feedback/sources';
    const keyOf = source => `${source.kind}:${source.id}`;

    function checkbox(text, onchange) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.addEventListener('change', onchange);
        const name = document.createElement('span');
        // Names are typed by people, so they are only ever text.
        name.textContent = text;
        label.append(input, name);
        return { label, input };
    }

    webui.define('app-feedback-filter', {
        constructor() {
            const t = this;
            t._companies = [];
            t._picked = new Set();
            t._toggle = t.template.querySelector('#toggle');
            t._clear = t.template.querySelector('#clear');
            t._status = t.template.querySelector('[role="status"]');
            t._panel = t.template.querySelector('#panel');
            t._list = t.template.querySelector('#companies');
            t._toggle.addEventListener('click', _ => t.setOn(!t._on));
            t._clear.addEventListener('click', _ => {
                t._picked.clear();
                t.update();
                t._toggle.focus();
            });
        },
        connected() {
            this.update();
        },
        setOn(on) {
            const t = this;
            t._on = on;
            t._toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
            t._panel.hidden = !on;
            if (on) t.loadSources();
            t.update();
        },
        // The report asks for this after feedback is deleted, so the counts stay right. It also clears the key it asks
        // with, which needs nothing done.
        refresh(value) {
            if (value && this._on) this.loadSources();
        },
        async loadSources() {
            const t = this;
            const load = t._load = {};
            if (!t._companies.length) t._list.textContent = 'Loading your companies…';
            let companies;
            try {
                const response = await webui.fetchApi(API, null, 'GET');
                if (response.status === 200) companies = await response.json();
            } catch (ex) {
                console.error('Feedback sources could not be loaded', ex);
            }
            if (t._load !== load) return;
            if (!Array.isArray(companies)) {
                if (!t._companies.length) t._list.textContent = 'Your companies could not be loaded. Turn the filter off and on to try again.';
                return;
            }
            t._companies = companies.filter(company => company.sources.length);
            const known = new Set(t._companies.flatMap(company => company.sources.map(keyOf)));
            t._picked.forEach(key => { if (!known.has(key)) t._picked.delete(key); });
            t.renderCompanies();
            t.update();
        },
        renderCompanies() {
            const t = this;
            t._boxes = [];
            if (!t._companies.length) {
                t._list.textContent = 'You have no domains or apps yet.';
                return;
            }
            t._list.replaceChildren(...t._companies.map(company => {
                const group = document.createElement('fieldset');
                const legend = document.createElement('legend');
                const keys = company.sources.map(keyOf);
                const all = checkbox(company.name, ev => {
                    keys.forEach(key => ev.target.checked ? t._picked.add(key) : t._picked.delete(key));
                    t.update();
                });
                legend.append(all.label);
                group.append(legend);
                const boxes = company.sources.map(source => {
                    const key = keyOf(source);
                    const box = checkbox(`${source.name}${source.kind === 'app' ? ' (app)' : ''}`, ev => {
                        if (ev.target.checked) t._picked.add(key);
                        else t._picked.delete(key);
                        t.update();
                    });
                    const count = document.createElement('small');
                    count.textContent = source.count;
                    count.title = `${source.count} ${source.count === 1 ? 'message' : 'messages'}`;
                    box.label.append(count);
                    group.append(box.label);
                    return { key, input: box.input };
                });
                t._boxes.push({ all: all.input, boxes });
                return group;
            }));
        },
        // Shows what is picked, and tells the report.
        update() {
            const t = this;
            t._boxes?.forEach(({ all, boxes }) => {
                boxes.forEach(({ key, input }) => { input.checked = t._picked.has(key); });
                const picked = boxes.filter(({ input }) => input.checked).length;
                all.checked = picked === boxes.length;
                all.indeterminate = picked > 0 && picked < boxes.length;
            });
            const count = t._picked.size;
            t._clear.hidden = !t._on || !count;
            t._status.textContent = t._on && count ? `Showing feedback from ${count} ${count === 1 ? 'place' : 'places'}` : 'Showing all feedback';
            if (t.dataset.filter) webui.setData(t.dataset.filter, t.sources());
        },
        // A company with everything picked is sent as the company.
        sources() {
            const t = this;
            if (!t._on || !t._picked.size) return 'all';
            return t._companies.flatMap(company => {
                const keys = company.sources.map(keyOf);
                const picked = keys.filter(key => t._picked.has(key));
                return picked.length === keys.length ? [`company:${company.id}`] : picked;
            }).join(',');
        },
        shadowTemplate: `
<div id="bar">
<button type="button" id="toggle" aria-expanded="false" aria-controls="panel">Filter</button>
<span role="status"></span>
<button type="button" id="clear" hidden>Clear</button>
</div>
<div id="panel" role="group" aria-label="Show feedback from" hidden>
<p>Pick the companies, domains, and apps to show feedback from. Picking a company picks everything in it.</p>
<div id="companies"></div>
</div>
<style type="text/css">
:host {
display:block;
}
[hidden] {
display:none !important;
}
#bar {
display:flex;
flex-wrap:wrap;
align-items:center;
gap:var(--padding, 1rem);
}
button {
font:inherit;
cursor:pointer;
padding:calc(0.5 * var(--padding, 8px)) var(--padding, 8px);
border:1px solid var(--color-line-strong, currentColor);
border-radius:var(--corners-small, 4px);
background-color:transparent;
color:inherit;
}
#toggle[aria-expanded="true"] {
background-color:var(--color-active, #0b78ce);
color:var(--color-active-offset, white);
}
button:focus-visible,
input:focus-visible {
outline:var(--focus-outline, 2px solid currentColor);
outline-offset:var(--focus-offset, 2px);
}
#companies {
display:grid;
grid-template-columns:repeat(auto-fill, minmax(min(16rem, 100%), 1fr));
align-items:start;
gap:var(--padding, 1rem);
}
fieldset {
display:grid;
gap:0.25em;
margin:0;
min-width:0;
border:1px solid var(--color-line-strong, currentColor);
border-radius:var(--corners-small, 4px);
}
legend {
font-weight:bold;
}
label {
display:flex;
align-items:center;
gap:0.5em;
min-width:0;
cursor:pointer;
}
label > span {
overflow-wrap:anywhere;
}
small {
margin-inline-start:auto;
}
</style>
`
    });
}
