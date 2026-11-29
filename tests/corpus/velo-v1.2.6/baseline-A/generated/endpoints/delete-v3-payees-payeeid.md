---
title: "Delete Payee by Id"
description: "Generated endpoint documentation for DELETE /v3/payees/{payeeId}"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "deprecated"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
deprecated_since: "Needs SME input"
sunset_version: "Needs SME input"
replaced_by: "Needs SME input"
migration_guide: "Needs SME input"
---
# Endpoint: Delete Payee by Id

## Summary

Use v4 instead

This API will delete Payee by Id (UUID). Deletion by ID is not allowed if:

- Payee ID is not found

- If Payee has not been on-boarded

- If Payee is in grace period

- If Payee has existing payments

## Endpoint

- Method: `DELETE`
- URL: `/v3/payees/{payeeId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payeeId | string | yes | The UUID of the payee. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X DELETE "https://api.sandbox.velopayments.com/v3/payees/2aa5d7e0-2ecb-403f-8494-1865ed0454e9" \
  -H "Authorization: Bearer <token>"
```

## Response Example

This operation returns `204` with no response body.

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Bad Request. Payee Id failed validation for deletion. |
| 404 | Payee Id not found |

## Performance Notes

Needs SME input

## Deprecation

This endpoint is deprecated. The spec does not say since which version: Needs SME input.

## Migration

Needs SME input

Migration guide: Needs SME input.
