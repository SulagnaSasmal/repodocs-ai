---
title: "Health check"
description: "Generated endpoint documentation for GET /health"
service: "acme-inventory-api"
component: "endpoint"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# Endpoint: Health check

## Summary

Public health check.

## Endpoint

- Method: `GET`
- URL: `/health`

## Authentication Requirements

No authentication requirements are defined in the OpenAPI specification.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://inventory.acme.test/v2/health"
```

## Response Example

Status: `200`

```json
{
  "status": "ok"
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
