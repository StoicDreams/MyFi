<webui-data data-page-title="Feedback Management" data-page-subtitle="" data-page-description="Read the messages people send from the feedback forms on your websites and apps, delete the ones you have handled, and see counts for each."></webui-data>

<webui-restrict-to-role role="1">
    <template slot="valid">
        <webui-page-segment>
            Feedback is what people send from the feedback forms on your websites and apps. All of it is listed here, newest first. Use the filter to show only some companies, domains, or apps, and see below how much feedback each has received.
        </webui-page-segment>
        <webui-page-help heading="Feedback Guide" storage-key="myfi-feedback-help">
            <webui-tabs theme="info">
                <webui-button slot="tabs">Reading Feedback</webui-button>
                <webui-content slot="content" nodetach>

1. **Open a message** by clicking its text, or with the view button. The table shows the start of each one, and the **From** column says which domain or app it came from.
2. **Delete it** once you've dealt with it, to keep the list short.
3. **Turn on the filter** to show only some of your feedback. Pick any mix of companies, domains, and apps. Picking a company picks everything in it. Turn the filter off to see everything again.

**Feedback Counts** lists every domain and app you own with how many messages it has and when the latest arrived, so you can see where new feedback is waiting.

                </webui-content>
                <webui-button slot="tabs">Collecting Feedback</webui-button>
                <webui-content slot="content" nodetach>

Stoic Dreams sites have a feedback button built in. Messages sent from any of your verified domains arrive here, and so do those sent from your apps, which are marked **(app)**.

People don't need an account to send feedback. When they are signed in, their display name is shown in the User column.

                </webui-content>
            </webui-tabs>
        </webui-page-help>
        <webui-page-segment elevation="10">
            <app-feedback-filter data-filter="filter-feedback.sources" data-subscribe="refresh-feedback:refresh"></app-feedback-filter>
        </webui-page-segment>
        <webui-report label="My Feedback" api="/user/feedback" sort-column="created" sort-order="desc" bordered theme="info" data-subscribe="refresh-feedback:loadData" append-columns=":Action:" column-formats="message:html" filters="filter-feedback" required-filters="sources" sortable="created;source;company;user">
        <template slot="column" name="message"><button type="button" title="Read the full message" style="font:inherit;text-align:left;text-decoration:underline" data-value="{TEMPLATE_ROWDATA}" data-trigger="page-feedback-{_ROWID}-view">{TEMPLATE_MESSAGE}</button></template>
        <template slot="column" name="action">
            <webui-button theme="info" start-icon="eye|shade:tri|fill" title="View Feedback" data-value="{TEMPLATE_ROWDATA}" data-trigger="page-feedback-{_ROWID}-view"></webui-button>
            <webui-button theme="danger" start-icon="trash" title="Delete Feedback" data-value="{TEMPLATE_ROWDATA}" data-trigger="page-feedback-{_ROWID}-delete"></webui-button>
            <webui-dialog-action title="Feedback" confirm="Close" data-subscribe="page-feedback-{_ROWID}-view">
                <template>
                    <webui-page-segment>
                        <webui-code>{TEMPLATE_FULLMESSAGE}</webui-code>
                    </webui-page-segment>
                </template>
            </webui-dialog-action>
            <webui-dialog-action title="Delete Feedback" confirm="Delete Feedback" api="delete|/user/feedback" data-subscribe="page-feedback-{_ROWID}-delete" data-success="refresh-feedback">
                <template>
                    <webui-page-segment>
                        <webui-code>{TEMPLATE_FULLMESSAGE}</webui-code>
                    </webui-page-segment>
                    <webui-page-segment>
                        Please confirm you would like to delete this feedback.
                    </webui-page-segment>
                    <input type="hidden" name="feedbackId" value="{TEMPLATE_ID}" />
                </template>
            </webui-dialog-action>
        </template>
        </webui-report>
        <webui-report label="Feedback Counts" api="/user/feedback/counts" sort-column="latest" sort-order="desc" bordered theme="info" data-subscribe="refresh-feedback:loadData" append-columns="" filters="" sortable="latest;source;company;count"></webui-report>
    </template>
    <template slot="invalid">
        <webui-quote theme="warning">
            You must be signed in to use this service.
        </webui-quote>
    </template>
</webui-restrict-to-role>
