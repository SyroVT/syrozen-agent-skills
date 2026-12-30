# Websites, domains, email delivery and cloud

These systems often belong to a team or client. Read first, and get a clear yes before changing anything live. Note the old value of every record or setting.

## Website down
Work down the chain: domain expired? > DNS answer correct? > certificate valid? > server replies? > app error?
`nslookup`, `curl -I` and the browser's network tab show which. A 4xx error points to the request or permissions, a 5xx error to the server.

## DNS change not showing
Ask the domain's own name server directly. If that is right, it's caching, so wait out the TTL. If it's wrong, the record was changed in the wrong place, often at the old provider.

## Email
- **Not arriving:** message trace or log search first, then MX, spam, routing rules and quota.
- **Going to spam:** SPF, DKIM and DMARC. Read the headers of a real message.
- **Bounced:** the bounce code names the reason.

User accounts, licences and mail apps are in `workplace.md`.

## Cloud platforms (Google Cloud, AWS, Azure)
1. Confirm the account, project or subscription, and region. The wrong one causes many "not found" errors.
2. Read the full error in the platform's logs.
3. Permission denied: note the exact permission and which identity made the call, then grant the narrowest role.
4. Then check service enabled, billing, quota and organisation policy.
5. Worked yesterday: compare versions, and roll back while you investigate if users are affected.

## Live incident
Restore service first, find the cause second. Keep a short timeline, and tell affected people what is known and when the next update comes.
