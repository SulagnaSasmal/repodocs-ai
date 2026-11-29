---
title: "List Supported Countries"
description: "Generated endpoint documentation for GET /v1/supportedCountries"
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
# Endpoint: List Supported Countries

## Summary

List the supported countries.

This version will be retired in March 2020. Use /v2/supportedCountries

## Endpoint

- Method: `GET`
- URL: `/v1/supportedCountries`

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
curl -X GET "https://api.sandbox.velopayments.com/v1/supportedCountries"
```

## Response Example

Status: `200`

```json
{
  "countries": [
    {
      "currencies": [
        "USD",
        "USD"
      ],
      "isoCountryCode": "US"
    },
    {
      "currencies": [
        "USD",
        "USD"
      ],
      "isoCountryCode": "US"
    }
  ]
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input

## Deprecation

This endpoint is deprecated. The spec does not say since which version: Needs SME input.

## Migration

Needs SME input

Migration guide: Needs SME input.
