# Operations

Use the separate admin build. The demo routes /admin and /admin/{section} on the same loopback origin, with independent server authorization for each request. Production routing still needs review.

|Route|Available operation|
|---|---|
|/admin|Registered accounts and accounts with login in seven days|
|/admin/players|Search exact Player ID or page through accounts. Owner can suspend or restore a nonstaff account.|
|/admin/stories|Owner can archive or publish an existing story, change release flags and configure manual products|
|/admin/payments|Orders and review, or aggregate approved gross revenue by three-letter currency|
|/admin/entitlements|Look up Player ID, grant, revoke or verify completion with independent evidence|
|/admin/audit-logs|Page through administrative records|
|/admin/settings|Owner controls manual order intake|

Use Next page for document-ID cursors. Each change requires a reason and confirmation. Review the document ID, actor, target and evidence before acting. The displayed raw timestamps and record fields are operational data. No fabricated KPIs, conversion estimates or currency conversions are used. Staff cannot grant themselves access or review their own order. Manual staff role changes remain outside the browser.
