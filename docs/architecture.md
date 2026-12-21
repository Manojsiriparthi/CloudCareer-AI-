# Phase 1 architecture

```mermaid
flowchart TB
  viewer([Browser]) -->|HTTPS| waf[AWS WAF]
  waf --> cf[CloudFront]
  cf -->|OAC, signed requests| site[(Private S3 site bucket)]
  waf --> waflogs[CloudWatch Logs]
  cf --> logs[(Private S3 log bucket)]
  cf --> alarms[CloudWatch alarms]
  waf --> alarms
  alarms --> sns[SNS email]
  gh[GitHub Actions] -->|OIDC, short-lived credentials| role[Deployer IAM role]
  role --> site
  role --> cf
```

The site bucket is in Mumbai (`ap-south-1`). WAF, CloudFront logs, alarms and the log bucket are in `us-east-1`, because AWS offers them for CloudFront only there.

## A request

1. WAF checks the request against a rate limit, an IP reputation list and two AWS managed rule groups.
2. CloudFront redirects HTTP to HTTPS.
3. For a path such as `/labs/linux-triage`, a CloudFront Function asks for `/index.html` instead, and React Router shows the page.
4. On a cache miss, CloudFront signs the request to S3. The bucket policy accepts only this distribution.
5. The response carries a Content-Security-Policy, HSTS and other security headers.

## Decisions

**A function for SPA routes, not error mapping.** The common approach turns every 403 and 404 into `index.html` with status 200. That also hides requests blocked by WAF, and returns HTML when a script is missing. Here routes are rewritten before S3 is asked, and errors keep their status.

**No VPC.** Nothing in Phase 1 runs inside a network.

**SSE-S3, not KMS.** The buckets hold public web files and logs. A customer-managed key would add cost and policy work for little benefit. Decide again for resumes in Phase 2.

**`PriceClass_200`.** It is the cheapest class with edge locations in India.

**A generous rate limit.** 3,000 requests per IP in 5 minutes. Indian mobile carriers put many people behind one address.

**Only blocked and counted requests are logged by WAF.** CloudFront logs already cover the rest. `Authorization` and `Cookie` headers are redacted.

**A composition module.** Dev, uat and prod all call `frontend-site`, and differ only in their tfvars files.

**One state bucket, one key per environment.** This is simple to run. Anyone who can write to the whole bucket can change prod's state, so limit people who only need dev to the `dev/` prefix.

**Terraform runs from a signed-in session.** GitHub can publish the site but not change infrastructure, so no pipeline holds broad AWS permissions.

## Accepted limits

- With the default `cloudfront.net` address, CloudFront sets the minimum TLS version. A custom domain enforces TLS 1.2.
- Alarm messages on SNS are not encrypted with a customer-managed key. They hold no user data.
- The site is served from one S3 region. CloudFront keeps serving cached files during an outage, but only until they expire.

## Later phases

Pages reach data only through `frontend/src/services/`, so APIs and Cognito can replace the browser storage without page changes. Labs are plain data addressed by ID, so a lab engine can later add sessions to the same records.
