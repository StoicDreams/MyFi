<webui-data data-page-title="Feature Requests" data-page-subtitle="" data-page-description="Add a feature request board to your domain, then answer, merge, and moderate the requests and comments your visitors post."></webui-data>

<webui-restrict-to-role role="1">
    <template slot="valid">
        <webui-page-segment>
            Feature request boards let visitors to your websites ask for features, vote for the ones they want, and comment on them. Add a board to one of your domains, put it on your site, then answer requests, set their status, and merge duplicates here. Posts are anonymous: you see each author only as a member number on the board.
        </webui-page-segment>
        <webui-page-help heading="Feature Requests Guide" storage-key="myfi-feature-requests-help">
            <webui-tabs theme="info">
                <webui-button slot="tabs">Getting Started</webui-button>
                <webui-content slot="content" nodetach>

1. **Choose a company and domain** at the top of the page. A board belongs to one of your verified domains, from the Domains page.
2. **Add a board** with a name and a description. Visitors see both at the top of the board.
3. **Put the board on your site** with the code button on its row, on a page whose address and everything under it opens that page, such as `/feature-requests`. Each request gets its own address below it, such as `/feature-requests/issue-42`, which visitors can share.
4. **Answer requests** in the Requests tab: Manage opens a request below the tabs, where you set its status, merge it into another, and post the team's response.
5. **Check the Review Queue** for posts whose links wait for you and posts visitors reported.

                </webui-content>
                <webui-button slot="tabs">Visitors' Posts</webui-button>
                <webui-content slot="content" nodetach>

Anyone can read a board. Visitors sign in to post requests, vote once per request, comment, and report posts.

- **Text only:** posts are shown as text, with a little markdown such as bold, lists, and code. HTML and scripts show as the characters typed and never run.
- **Links wait for you:** links in a visitor's post are plain text until you approve them. Approving makes them work for exactly that text, and editing the post sends it back for review. Your team's own links work at once.
- **Reports:** three reports from different members hide a post until you review it.
- **Editing:** authors can edit a post for 30 minutes and delete it at any time.

                </webui-content>
                <webui-button slot="tabs">Moderating</webui-button>
                <webui-content slot="content" nodetach>

Open a request with Manage, in the Requests or Review Queue tab. It opens below the tabs. Everything visitors wrote is shown exactly as typed, with full addresses, so you can see where a link goes before approving it.

- **Approve links** makes a post's links work, and shows it again if reports hid it.
- **Reject** hides the post, with its links left as plain text.
- **Hide** and **Show** take a post off the board or put it back. Its author still sees it.
- **Ban** stops a member posting, voting, commenting, or reporting on this board. Their posts stay until you hide or delete them.
- **Delete** removes a post for good. Deleting a request removes its comments and votes too.
- **Merge** closes a duplicate and moves its votes to the request it joins, counting each member once.

                </webui-content>
                <webui-button slot="tabs">Status and Plans</webui-button>
                <webui-content slot="content" nodetach>

- **Active:** takes posts, votes, and comments.
- **Paused:** you paused it. Visitors can still read it, but can't post, vote, or comment.
- **Needs a larger plan:** the company's owner has more boards than their plan includes. Visitors can still read it.

                </webui-content>
            </webui-tabs>
        </webui-page-help>
        <webui-page-segment elevation="10">
            <webui-flex gap="3" class="container" wrap-at="600">
                <webui-dropdown label="Current Company" data-subscribe="session-company-id" data-trigger="session-company-id|filter-fr.companyId" api="user/companies/options"></webui-dropdown>
                <webui-dropdown label="Domain" data-subscribe="session-domain-id|filter-fr.companyId:loadData" data-trigger="session-domain-id|filter-fr.domainId" data-api="filter-fr" api="user/domains/options" data-fields="companyId"></webui-dropdown>
                <webui-flex align="center" justify="right">
                    <webui-button data-trigger="page-fr-board-create" data-value="1">Add Board</webui-button>
                </webui-flex>
            </webui-flex>
            <webui-dialog-action title="Add Board" confirm="Add Board" api="post|/user/featurerequests/board/create" data-subscribe="page-fr-board-create" data-success="refresh-fr-boards">
                <template>
                    <webui-page-segment>
                        Create a feature request board for this domain. Visitors see its name and description at the top of the board, so say what kind of requests you want.
                    </webui-page-segment>
                    <input type="hidden" name="domainId" data-subscribe="session-domain-id" />
                    <webui-input-text label="Board Name" name="name" placeholder="Your Board Name" maxlength="100"></webui-input-text>
                    <webui-input-message label="Description" name="description" placeholder="Tell visitors what to ask for" maxlength="1000"></webui-input-message>
                </template>
            </webui-dialog-action>
        </webui-page-segment>
        <webui-tabs theme="secondary" index="0" transition-timing="200" data-subscribe="session-fr-tabs-index:setTab">
            <webui-button align="left" slot="tabs">Boards</webui-button>
            <webui-content slot="content" theme="default">
                <webui-page-segment>
                    The boards on this domain. **Needs Review** counts posts whose links wait for you or that reports hid. Use the buttons on a row to get its code for your site, edit it, pause or resume it, or delete it.
                </webui-page-segment>
                <webui-report label="Boards" api="/user/featurerequests/boards" filters="filter-fr" required-filters="companyId;domainId" sort-column="name" bordered theme="info" data-subscribe="filter-fr:loadData|refresh-fr-boards:loadData" append-columns=":Actions:" sortable="name;status;requests;review;created">
                <template slot="column" name="actions">
                    <webui-button theme="tertiary" start-icon="code" title="Board Code" data-trigger="page-fr-board-{_ROWID}-code"></webui-button>
                    <webui-button theme="info" start-icon="pencil|shade:tri" title="Edit {TEMPLATE_NAME}" data-trigger="page-fr-board-{_ROWID}-update"></webui-button>
                    <webui-condition data-subscribe="page-tr-{_ROWID}.paused">
                        <template slot="valid">
                            <webui-button theme="success" start-icon="play" title="Resume {TEMPLATE_NAME}" data-trigger="page-fr-board-{_ROWID}-resume" data-value="1"></webui-button>
                        </template>
                        <template slot="invalid">
                            <webui-button theme="warning" start-icon="pause" title="Pause {TEMPLATE_NAME}" data-trigger="page-fr-board-{_ROWID}-pause" data-value="1"></webui-button>
                        </template>
                    </webui-condition>
                    <webui-button theme="danger" start-icon="trash" title="Delete {TEMPLATE_NAME}" data-trigger="page-fr-board-{_ROWID}-delete"></webui-button>
                    <webui-dialog-action title="Code for {TEMPLATE_NAME}" confirm="Close" data-subscribe="page-fr-board-{_ROWID}-code">
                        <template>
                            <webui-page-segment>
                                Add this to a page of the board's domain, or of another domain of the same company. Set `base` to the page's address, and add that address to `dynNavRoutes` in your site's `appConfig.json`, so each request's own address opens the same page.
                            </webui-page-segment>
                            <webui-code language="html" label="Feature request board">&lt;webui-feature-requests key="{TEMPLATE_KEY}" base="/feature-requests"&gt;&lt;/webui-feature-requests&gt;</webui-code>
                        </template>
                    </webui-dialog-action>
                    <webui-dialog-action title="Edit {TEMPLATE_NAME}" confirm="Save Board" api="patch|/user/featurerequests/board" data-subscribe="page-fr-board-{_ROWID}-update" data-success="refresh-fr-boards">
                        <template>
                            <input type="hidden" name="boardId" value="{TEMPLATE_ID}" />
                            <input type="hidden" name="paused" value="{TEMPLATE_PAUSED}" />
                            <webui-input-text label="Board Name" name="name" maxlength="100" data-subscribe="page-tr-{_ROWID}.name"></webui-input-text>
                            <webui-input-message label="Description" name="description" maxlength="1000" data-subscribe="page-tr-{_ROWID}.description"></webui-input-message>
                        </template>
                    </webui-dialog-action>
                    <webui-dialog-action title="Pause {TEMPLATE_NAME}" confirm="Pause Board" api="patch|/user/featurerequests/board" data-subscribe="page-fr-board-{_ROWID}-pause" data-success="refresh-fr-boards">
                        <template>
                            <input type="hidden" name="boardId" value="{TEMPLATE_ID}" />
                            <input type="hidden" name="paused" value="true" />
                            <input type="hidden" name="name" data-subscribe="page-tr-{_ROWID}.name" />
                            <input type="hidden" name="description" data-subscribe="page-tr-{_ROWID}.description" />
                            <webui-page-segment>
                                While it is paused, visitors can still read the board, but can't post, vote, or comment. Everything on it is kept.
                            </webui-page-segment>
                        </template>
                    </webui-dialog-action>
                    <webui-dialog-action title="Resume {TEMPLATE_NAME}" confirm="Resume Board" api="patch|/user/featurerequests/board" data-subscribe="page-fr-board-{_ROWID}-resume" data-success="refresh-fr-boards">
                        <template>
                            <input type="hidden" name="boardId" value="{TEMPLATE_ID}" />
                            <input type="hidden" name="paused" value="false" />
                            <input type="hidden" name="name" data-subscribe="page-tr-{_ROWID}.name" />
                            <input type="hidden" name="description" data-subscribe="page-tr-{_ROWID}.description" />
                            <webui-page-segment>
                                Visitors can post, vote, and comment on the board again.
                            </webui-page-segment>
                        </template>
                    </webui-dialog-action>
                    <webui-dialog-action title="Delete {TEMPLATE_NAME}" confirm="Delete Board" api="delete|/user/featurerequests/board" data-subscribe="page-fr-board-{_ROWID}-delete" data-success="refresh-fr-boards">
                        <template>
                            <input type="hidden" name="boardId" value="{TEMPLATE_ID}" />
                            <webui-quote theme="danger">
                                This deletes {TEMPLATE_NAME} with all of its requests, comments, and votes. It can't be undone, and the board disappears from your site. To stop new posts and keep everything, pause it instead.
                            </webui-quote>
                        </template>
                    </webui-dialog-action>
                </template>
                </webui-report>
            </webui-content>
            <webui-button align="left" slot="tabs">Requests</webui-button>
            <webui-content slot="content" theme="default">
                <webui-page-segment>
                    The requests on a board, hidden ones included. **Review** shows links waiting for you, reports, and whether a request is hidden. **Member** is the author's number on this board. Manage opens a request to answer and moderate it.
                </webui-page-segment>
                <webui-page-segment>
                    <webui-flex gap="3" wrap-at="600">
                        <webui-dropdown label="Board" data-subscribe="session-fr-board-id|filter-fr.domainId:loadData|refresh-fr-boards:loadData" data-trigger="session-fr-board-id|filter-fr-requests.boardId|filter-fr-queue.boardId" data-api="filter-fr" api="user/featurerequests/boards/options" data-fields="domainId"></webui-dropdown>
                        <webui-dropdown label="Show" options="All requests:all,Needing review:review,Hidden:hidden" data-subscribe="session-fr-filter" data-trigger="session-fr-filter|filter-fr-requests.filter"></webui-dropdown>
                    </webui-flex>
                </webui-page-segment>
                <webui-report label="Requests" api="/user/featurerequests" filters="filter-fr-requests" required-filters="boardId;filter" sort-column="votes" sort-order="desc" bordered theme="info" data-subscribe="filter-fr-requests:loadData|refresh-fr-requests:loadData" append-columns=":Actions:" sortable="number;title;status;votes;comments;review;member;created;updated">
                <template slot="column" name="actions">
                    <webui-button theme="info" start-icon="gear" title="Manage request {TEMPLATE_NUMBER}" data-trigger="page-fr-open" data-value="{TEMPLATE_NUMBER}"></webui-button>
                </template>
                </webui-report>
            </webui-content>
            <webui-button align="left" slot="tabs">Review Queue</webui-button>
            <webui-content slot="content" theme="default">
                <webui-page-segment>
                    Posts that need a decision, oldest first: links waiting for approval, and posts visitors reported. **Why** says which. Read a post's full text, links and all, with the view button, or open its request with Manage.
                </webui-page-segment>
                <webui-page-segment>
                    <webui-dropdown label="Board" data-subscribe="session-fr-board-id|filter-fr.domainId:loadData|refresh-fr-boards:loadData" data-trigger="session-fr-board-id|filter-fr-requests.boardId|filter-fr-queue.boardId" data-api="filter-fr" api="user/featurerequests/boards/options" data-fields="domainId"></webui-dropdown>
                </webui-page-segment>
                <webui-report label="Review Queue" api="/user/featurerequests/queue" filters="filter-fr-queue" required-filters="boardId" sort-column="created" bordered theme="info" data-subscribe="filter-fr-queue:loadData|refresh-fr-requests:loadData" append-columns=":Actions:">
                <template slot="column" name="actions">
                    <webui-button theme="tertiary" start-icon="eye" title="Read this {TEMPLATE_KIND}" data-trigger="page-fr-queue-{_ROWID}-read"></webui-button>
                    <webui-button theme="info" start-icon="gear" title="Manage request {TEMPLATE_NUMBER}" data-trigger="page-fr-open" data-value="{TEMPLATE_NUMBER}"></webui-button>
                    <webui-dialog-action title="{TEMPLATE_KIND} on request {TEMPLATE_NUMBER}" confirm="Close" data-subscribe="page-fr-queue-{_ROWID}-read">
                        <template>
                            <webui-page-segment>
                                Exactly as member {TEMPLATE_MEMBER} wrote it. Check where each link goes before approving it, with Manage.
                            </webui-page-segment>
                            <pre style="white-space:pre-wrap;overflow-wrap:anywhere;">{TEMPLATE_FULL_TEXT}</pre>
                        </template>
                    </webui-dialog-action>
                </template>
                </webui-report>
            </webui-content>
        </webui-tabs>
        </webui-page-help>
        <webui-page-segment elevation="10">
            <webui-flex gap="3" class="container" wrap-at="600">
                <webui-dropdown label="Current Company" data-subscribe="session-company-id" data-trigger="session-company-id|filter-fr.companyId" api="user/companies/options"></webui-dropdown>
                <webui-dropdown label="Domain" data-subscribe="session-domain-id|filter-fr.companyId:loadData" data-trigger="session-domain-id|filter-fr.domainId" data-api="filter-fr" api="user/domains/options" data-fields="companyId"></webui-dropdown>
                <webui-flex align="center" justify="right">
                    <webui-button data-trigger="page-fr-board-create" data-value="1">Add Board</webui-button>
                </webui-flex>
            </webui-flex>
            <webui-dialog-action title="Add Board" confirm="Add Board" api="post|/user/featurerequests/board/create" data-subscribe="page-fr-board-create" data-success="refresh-fr-boards">
                <template>
                    <webui-page-segment>
                        Create a feature request board for this domain. Visitors see its name and description at the top of the board, so say what kind of requests you want.
                    </webui-page-segment>
                    <input type="hidden" name="domainId" data-subscribe="session-domain-id" />
                    <webui-input-text label="Board Name" name="name" placeholder="Your Board Name" maxlength="100"></webui-input-text>
                    <webui-input-message label="Description" name="description" placeholder="Tell visitors what to ask for" maxlength="1000"></webui-input-message>
                </template>
            </webui-dialog-action>
        </webui-page-segment>
        <webui-tabs theme="secondary" index="0" transition-timing="200" data-subscribe="session-fr-tabs-index:setTab">
            <webui-button align="left" slot="tabs">Boards</webui-button>
            <webui-content slot="content" theme="default">
                <webui-page-segment>
                    The boards on this domain. **Needs Review** counts posts whose links wait for you or that reports hid. Use the buttons on a row to get its code for your site, edit it, pause or resume it, or delete it.
                </webui-page-segment>
                <webui-report label="Boards" api="/user/featurerequests/boards" filters="filter-fr" required-filters="companyId;domainId" sort-column="name" bordered theme="info" data-subscribe="filter-fr:loadData|refresh-fr-boards:loadData" append-columns=":Actions:" sortable="name;status;requests;review;created">
                <template slot="column" name="actions">
                    <webui-button theme="tertiary" start-icon="code" title="Board Code" data-trigger="page-fr-board-{_ROWID}-code"></webui-button>
                    <webui-button theme="info" start-icon="pencil|shade:tri" title="Edit {TEMPLATE_NAME}" data-trigger="page-fr-board-{_ROWID}-update"></webui-button>
                    <webui-condition data-subscribe="page-tr-{_ROWID}.paused">
                        <template slot="valid">
                            <webui-button theme="success" start-icon="play" title="Resume {TEMPLATE_NAME}" data-trigger="page-fr-board-{_ROWID}-resume" data-value="1"></webui-button>
                        </template>
                        <template slot="invalid">
                            <webui-button theme="warning" start-icon="pause" title="Pause {TEMPLATE_NAME}" data-trigger="page-fr-board-{_ROWID}-pause" data-value="1"></webui-button>
                        </template>
                    </webui-condition>
                    <webui-button theme="danger" start-icon="trash" title="Delete {TEMPLATE_NAME}" data-trigger="page-fr-board-{_ROWID}-delete"></webui-button>
                    <webui-dialog-action title="Code for {TEMPLATE_NAME}" confirm="Close" data-subscribe="page-fr-board-{_ROWID}-code">
                        <template>
                            <webui-page-segment>
                                Add this to a page of the board's domain, or of another domain of the same company. Set `base` to the page's address, and add that address to `dynNavRoutes` in your site's `appConfig.json`, so each request's own address opens the same page.
                            </webui-page-segment>
                            <webui-code language="html" label="Feature request board">&lt;webui-feature-requests key="{TEMPLATE_KEY}" base="/feature-requests"&gt;&lt;/webui-feature-requests&gt;</webui-code>
                        </template>
                    </webui-dialog-action>
                    <webui-dialog-action title="Edit {TEMPLATE_NAME}" confirm="Save Board" api="patch|/user/featurerequests/board" data-subscribe="page-fr-board-{_ROWID}-update" data-success="refresh-fr-boards">
                        <template>
                            <input type="hidden" name="boardId" value="{TEMPLATE_ID}" />
                            <input type="hidden" name="paused" value="{TEMPLATE_PAUSED}" />
                            <webui-input-text label="Board Name" name="name" maxlength="100" data-subscribe="page-tr-{_ROWID}.name"></webui-input-text>
                            <webui-input-message label="Description" name="description" maxlength="1000" data-subscribe="page-tr-{_ROWID}.description"></webui-input-message>
                        </template>
                    </webui-dialog-action>
                    <webui-dialog-action title="Pause {TEMPLATE_NAME}" confirm="Pause Board" api="patch|/user/featurerequests/board" data-subscribe="page-fr-board-{_ROWID}-pause" data-success="refresh-fr-boards">
                        <template>
                            <input type="hidden" name="boardId" value="{TEMPLATE_ID}" />
                            <input type="hidden" name="paused" value="true" />
                            <input type="hidden" name="name" data-subscribe="page-tr-{_ROWID}.name" />
                            <input type="hidden" name="description" data-subscribe="page-tr-{_ROWID}.description" />
                            <webui-page-segment>
                                While it is paused, visitors can still read the board, but can't post, vote, or comment. Everything on it is kept.
                            </webui-page-segment>
                        </template>
                    </webui-dialog-action>
                    <webui-dialog-action title="Resume {TEMPLATE_NAME}" confirm="Resume Board" api="patch|/user/featurerequests/board" data-subscribe="page-fr-board-{_ROWID}-resume" data-success="refresh-fr-boards">
                        <template>
                            <input type="hidden" name="boardId" value="{TEMPLATE_ID}" />
                            <input type="hidden" name="paused" value="false" />
                            <input type="hidden" name="name" data-subscribe="page-tr-{_ROWID}.name" />
                            <input type="hidden" name="description" data-subscribe="page-tr-{_ROWID}.description" />
                            <webui-page-segment>
                                Visitors can post, vote, and comment on the board again.
                            </webui-page-segment>
                        </template>
                    </webui-dialog-action>
                    <webui-dialog-action title="Delete {TEMPLATE_NAME}" confirm="Delete Board" api="delete|/user/featurerequests/board" data-subscribe="page-fr-board-{_ROWID}-delete" data-success="refresh-fr-boards">
                        <template>
                            <input type="hidden" name="boardId" value="{TEMPLATE_ID}" />
                            <webui-quote theme="danger">
                                This deletes {TEMPLATE_NAME} with all of its requests, comments, and votes. It can't be undone, and the board disappears from your site. To stop new posts and keep everything, pause it instead.
                            </webui-quote>
                        </template>
                    </webui-dialog-action>
                </template>
                </webui-report>
            </webui-content>
            <webui-button align="left" slot="tabs">Requests</webui-button>
            <webui-content slot="content" theme="default">
                <webui-page-segment>
                    The requests on a board, hidden ones included. **Review** shows links waiting for you, reports, and whether a request is hidden. **Member** is the author's number on this board. Manage opens a request to answer and moderate it.
                </webui-page-segment>
                <webui-page-segment>
                    <webui-flex gap="3" wrap-at="600">
                        <webui-dropdown label="Board" data-subscribe="session-fr-board-id|filter-fr.domainId:loadData|refresh-fr-boards:loadData" data-trigger="session-fr-board-id|filter-fr-requests.boardId|filter-fr-queue.boardId" data-api="filter-fr" api="user/featurerequests/boards/options" data-fields="domainId"></webui-dropdown>
                        <webui-dropdown label="Show" options="All requests:all,Needing review:review,Hidden:hidden" data-subscribe="session-fr-filter" data-trigger="session-fr-filter|filter-fr-requests.filter"></webui-dropdown>
                    </webui-flex>
                </webui-page-segment>
                <webui-report label="Requests" api="/user/featurerequests" filters="filter-fr-requests" required-filters="boardId;filter" sort-column="votes" sort-order="desc" bordered theme="info" data-subscribe="filter-fr-requests:loadData|refresh-fr-requests:loadData" append-columns=":Actions:" sortable="number;title;status;votes;comments;review;member;created;updated">
                <template slot="column" name="actions">
                    <webui-button theme="info" start-icon="gear" title="Manage request {TEMPLATE_NUMBER}" data-trigger="page-fr-open" data-value="{TEMPLATE_NUMBER}"></webui-button>
                </template>
                </webui-report>
            </webui-content>
            <webui-button align="left" slot="tabs">Review Queue</webui-button>
            <webui-content slot="content" theme="default">
                <webui-page-segment>
                    Posts that need a decision, oldest first: links waiting for approval, and posts visitors reported. **Why** says which. Read a post's full text, links and all, with the view button, or open its request with Manage.
                </webui-page-segment>
                <webui-page-segment>
                    <webui-dropdown label="Board" data-subscribe="session-fr-board-id|filter-fr.domainId:loadData|refresh-fr-boards:loadData" data-trigger="session-fr-board-id|filter-fr-requests.boardId|filter-fr-queue.boardId" data-api="filter-fr" api="user/featurerequests/boards/options" data-fields="domainId"></webui-dropdown>
                </webui-page-segment>
                <webui-report label="Review Queue" api="/user/featurerequests/queue" filters="filter-fr-queue" required-filters="boardId" sort-column="created" bordered theme="info" data-subscribe="filter-fr-queue:loadData|refresh-fr-requests:loadData" append-columns=":Actions:">
                <template slot="column" name="actions">
                    <webui-button theme="tertiary" start-icon="eye" title="Read this {TEMPLATE_KIND}" data-trigger="page-fr-queue-{_ROWID}-read"></webui-button>
                    <webui-button theme="info" start-icon="gear" title="Manage request {TEMPLATE_NUMBER}" data-trigger="page-fr-open" data-value="{TEMPLATE_NUMBER}"></webui-button>
                    <webui-dialog-action title="{TEMPLATE_KIND} on request {TEMPLATE_NUMBER}" confirm="Close" data-subscribe="page-fr-queue-{_ROWID}-read">
                        <template>
                            <webui-page-segment>
                                Exactly as member {TEMPLATE_MEMBER} wrote it. Check where each link goes before approving it, with Manage.
                            </webui-page-segment>
                            <pre style="white-space:pre-wrap;overflow-wrap:anywhere;">{TEMPLATE_FULL_TEXT}</pre>
                        </template>
                    </webui-dialog-action>
                </template>
                </webui-report>
            </webui-content>
            <webui-button align="left" slot="tabs">Manage Request</webui-button>
            <webui-content slot="content" theme="default">
                <webui-page-segment>
                    One request with its comments. Set its status, merge it, post the team's response, and decide on its links and reports. Everything visitors wrote shows exactly as typed.
                </webui-page-segment>
                <app-feature-request-admin data-subscribe="session-fr-board-id:setBoard|page-fr-open" data-refresh="refresh-fr-requests" data-tab-key="session-fr-tab-index" data-tab-index="3"></app-feature-request-admin>
            </webui-content>
        </webui-tabs>
        <app-feature-request-admin data-subscribe="session-fr-board-id:setBoard|page-fr-open" data-refresh="refresh-fr-requests"></app-feature-request-admin>
    </template>
    <template slot="invalid">
        <webui-quote theme="warning">
            You must be signed in to use this service.
        </webui-quote>
    </template>
</webui-restrict-to-role>
