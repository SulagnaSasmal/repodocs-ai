---
title: "Getting Started With Payouts"
description: "Authenticate, create a payee and submit a payout"
service: "velo-payments-apis"
component: "guides"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-20"
security_impact: "medium"
---
# Getting Started With Payouts

## Overview

This guide walks through the first three calls a payor makes.

## Step 1: Authenticate

Exchange your API key and secret for an access token.

```bash
curl -X POST "https://api.sandbox.velopayments.com/v1/authenticate?grant_type=client_credentials" \
  -u "<api-key>:<api-secret>"
```

## Step 2: Check Your Source Accounts

```bash
curl -X GET "https://api.sandbox.velopayments.com/v3/sourceAccounts?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6" \
  -H "Authorization: Bearer <token>"
```

## Step 3: Submit a Payout

```bash
curl -X POST "https://api.sandbox.velopayments.com/v3/payouts" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d @payout.json
```

## Next Steps

Poll the payout with `GET /v3/payouts/{payoutId}` until it completes.
