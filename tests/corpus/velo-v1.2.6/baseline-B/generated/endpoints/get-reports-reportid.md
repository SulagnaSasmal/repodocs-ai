---
title: "Download a report"
description: "Generated endpoint documentation for GET /reports/{reportId}"
service: "ledger-features-test-api"
component: "endpoint"
owner: "payments-eng"
api_version: "3.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Download a report

## Summary

Download a report

## Endpoint

- Method: `GET`
- URL: `/reports/{reportId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `ledger:read`).

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| reportId | integer | yes | Needs SME input. Minimum: 1 |

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| format | string | yes | Needs SME input. Allowed values: `csv`, `pdf` |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.ledger.example.com/v3/reports/42?format=csv" \
  -H "Authorization: Bearer <token>" \
  -H "Accept: text/csv"
```

## Response Example

Status: `200`

The response can also be `application/pdf`; the example shows `text/csv`.

```text
id,amount
pay_1,100
```

## Error Codes

| Code | Description |
| --- | --- |
| 404 | Not found |

## Performance Notes

Needs SME input
