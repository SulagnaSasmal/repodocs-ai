---
title: "Export Transactions"
description: "Generated endpoint documentation for GET /v4/paymentaudit/transactions"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Export Transactions

## Summary

Download a CSV file containing payments in a date range. Uses Transfer-Encoding - chunked to stream to the client. Date range is inclusive of both the start and end dates.

## Endpoint

- Method: `GET`
- URL: `/v4/paymentaudit/transactions`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | no | The Payor ID for whom you wish to run the report. For a Payor requesting the report, this could be their exact Payor, or it could be a child/descendant Payor. . Format: uuid |
| startDate | string | no | Start date, inclusive. Format is YYYY-MM-DD. Format: date |
| endDate | string | no | End date, inclusive. Format is YYYY-MM-DD. Format: date |
| include | string | no | Mode to determine whether to include other Payor's data in the results. May only be used if payorId is specified. Can be omitted or set to 'payorOnly' or 'payorAndDescendants'. payorOnly: Only include results for the specified Payor. This is the default if 'include' is omitted. payorAndDescendants: Aggregate results for all descendant Payors of the specified Payor. Should only be used if the Payor with the specified payorId has at least one child Payor. Note when a Payor requests the report and include=payorAndDescendants is used, the following additional columns are included in the CSV: Payor Name, Payor Id . Allowed values: `payorOnly`, `payorAndDescendants` |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v4/paymentaudit/transactions?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&startDate=2026-01-01&endDate=2026-01-01&include=payorOnly" \
  -H "Authorization: Bearer <token>" \
  -H "Accept: application/csv"
```

## Response Example

Status: `200`

The response body is `application/csv`. The spec gives no example of it: Needs SME input.

## Error Codes

| Code | Description |
| --- | --- |
| 400 | invalid Request |
| 401 | Not Authorized |
| 403 | Forbidden |

## Performance Notes

Needs SME input
