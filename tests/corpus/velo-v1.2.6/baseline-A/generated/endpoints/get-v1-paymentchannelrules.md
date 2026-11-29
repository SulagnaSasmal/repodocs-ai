---
title: "List Payment Channel Country Rules"
description: "Generated endpoint documentation for GET /v1/paymentChannelRules"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: List Payment Channel Country Rules

## Summary

List the country specific payment channel rules.

## Endpoint

- Method: `GET`
- URL: `/v1/paymentChannelRules`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v1/paymentChannelRules" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "bank": [
    {
      "isoCountryCode": "US",
      "rules": [
        {
          "displayName": "Account Name",
          "displayOrder": 0,
          "element": "accountName",
          "maxLength": 50,
          "minLength": 5,
          "required": true,
          "validation": "^[0-9]{6,11}$"
        },
        {
          "displayName": "Account Name",
          "displayOrder": 0,
          "element": "accountName",
          "maxLength": 50,
          "minLength": 5,
          "required": true,
          "validation": "^[0-9]{6,11}$"
        }
      ]
    },
    {
      "isoCountryCode": "US",
      "rules": [
        {
          "displayName": "Account Name",
          "displayOrder": 0,
          "element": "accountName",
          "maxLength": 50,
          "minLength": 5,
          "required": true,
          "validation": "^[0-9]{6,11}$"
        },
        {
          "displayName": "Account Name",
          "displayOrder": 0,
          "element": "accountName",
          "maxLength": 50,
          "minLength": 5,
          "required": true,
          "validation": "^[0-9]{6,11}$"
        }
      ]
    }
  ]
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 401 | Invalid access token. May be expired or invalid |

Error response body (`401`):

```json
{
  "correlationId": "ee53e01d-c078-43fd-abd4-47e92f4a06cf",
  "errors": [
    {
      "errorCode": "20110003",
      "errorData": {
        "content": {},
        "description": "The rejected CSV rows"
      },
      "errorMessage": "size must be between 0 and 10",
      "localisationDetails": {
        "parameters": {
          "max": "10",
          "min": "0"
        },
        "template": "size must be between {min} and {max}"
      },
      "location": "firstName",
      "locationType": "requestBody",
      "reasonCode": "validationError"
    }
  ],
  "httpStatusCode": 401
}
```

## Performance Notes

Needs SME input
