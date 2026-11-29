---
title: "Velo Payments Platform Overview"
description: "Hand-written overview of the Velo Payments platform"
service: "velo-payments-apis"
component: "api"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-20"
security_impact: "medium"
---
# API Overview

## Purpose

The Velo Payments API lets a payor pay many payees in many currencies.

## Intended Consumers

Finance engineering teams at payors.

## Authentication

OAuth 2.0 client credentials. Get a token from `/v1/authenticate` with your API key and secret.

## Base URL

`https://api.sandbox.velopayments.com/`

## Versioning Strategy

Paths carry a major version (`/v1/` to `/v4/`).

## Rate Limits

Ask your Velo account manager.

## Error Handling

Errors return an `errors` array with an `errorCode`.

```bash
curl -X GET "https://api.sandbox.velopayments.com/v2/currencies"
```

## SDK Support

Velo publishes SDKs for several languages.

## Example Use Case

A marketplace pays its sellers every Friday.
