---
title: "Export a CSV report"
description: "Generated endpoint documentation for GET /reports/export"
service: "acme-inventory-api"
component: "endpoint"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# Endpoint: Export a CSV report

## Summary

Exports the inventory as CSV.

## Endpoint

- Method: `GET`
- URL: `/reports/export`

## Authentication Requirements

Authentication is required. Use API key in query `api_key`.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| from | string | yes | First day of the report. Format: date |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://inventory.acme.test/v2/reports/export?from=2026-01-01&api_key=<api-key>" \
  -H "Accept: text/csv"
```

## Response Example

Status: `200`

```text
sku,name
ABC-1234,Steel bolt
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
