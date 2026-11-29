---
title: "List Supported Countries"
description: "Generated endpoint documentation for GET /v2/supportedCountries"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: List Supported Countries

## Summary

List the supported countries.

## Endpoint

- Method: `GET`
- URL: `/v2/supportedCountries`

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
curl -X GET "https://api.sandbox.velopayments.com/v2/supportedCountries"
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
      "isoCountryCode": "US",
      "regions": [
        {
          "abbreviation": "CA",
          "name": "California"
        },
        {
          "abbreviation": "CA",
          "name": "California"
        }
      ]
    },
    {
      "currencies": [
        "USD",
        "USD"
      ],
      "isoCountryCode": "US",
      "regions": [
        {
          "abbreviation": "CA",
          "name": "California"
        },
        {
          "abbreviation": "CA",
          "name": "California"
        }
      ]
    }
  ]
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
