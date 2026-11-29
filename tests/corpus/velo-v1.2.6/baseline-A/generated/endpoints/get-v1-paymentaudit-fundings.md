---
title: "V1 Get Fundings for Payor"
description: "Generated endpoint documentation for GET /v1/paymentaudit/fundings"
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
# Endpoint: V1 Get Fundings for Payor

## Summary

Deprecated (use /v4/paymentaudit/fundings)

## Endpoint

- Method: `GET`
- URL: `/v1/paymentaudit/fundings`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The account owner Payor ID. Format: uuid |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | The number of results to return in a page. Default: 25. Format: int32. Minimum: 1. Maximum: 100 |
| sort | string | no | List of sort fields. Example: ```?sort=destinationCurrency:asc,destinationAmount:asc``` Default is no sort. The supported sort fields are: dateTime and amount. |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v1/paymentaudit/fundings?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&page=1&pageSize=25" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "content": [
    {
      "amount": 120000,
      "currency": "USD",
      "dateTime": "2000-01-23T04:56:07.000+00:00",
      "events": [
        {
          "eventDateTime": "2000-01-23T04:56:07.000+00:00",
          "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "fundingEventType": "fundingEventType",
          "principal": "principal"
        },
        {
          "eventDateTime": "2000-01-23T04:56:07.000+00:00",
          "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "fundingEventType": "fundingEventType",
          "principal": "principal"
        }
      ],
      "fundingAccountName": "fundingAccountName",
      "fundingType": "fundingType",
      "sourceAccountName": "sourceAccountName",
      "status": "status",
      "topupType": "topupType"
    },
    {
      "amount": 120000,
      "currency": "USD",
      "dateTime": "2000-01-23T04:56:07.000+00:00",
      "events": [
        {
          "eventDateTime": "2000-01-23T04:56:07.000+00:00",
          "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "fundingEventType": "fundingEventType",
          "principal": "principal"
        },
        {
          "eventDateTime": "2000-01-23T04:56:07.000+00:00",
          "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "fundingEventType": "fundingEventType",
          "principal": "principal"
        }
      ],
      "fundingAccountName": "fundingAccountName",
      "fundingType": "fundingType",
      "sourceAccountName": "sourceAccountName",
      "status": "status",
      "topupType": "topupType"
    }
  ],
  "links": [
    {
      "href": "https://api.sandbox.velopayments.com/v1/paymentaudit/fundings?payorId=2a5d8af2-a1ed-4d7f-b9a7-ebe4b333be5a&page=1&pageSize=10",
      "rel": "first"
    },
    {
      "href": "https://api.sandbox.velopayments.com/v1/paymentaudit/fundings?payorId=2a5d8af2-a1ed-4d7f-b9a7-ebe4b333be5a&page=1&pageSize=10",
      "rel": "first"
    }
  ],
  "page": {
    "numberOfElements": 12,
    "page": 1,
    "pageSize": 25,
    "totalElements": 33,
    "totalPages": 2
  }
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Invalid request. See Error message payload for details of failure |
| 401 | Invalid access token. May be expired or invalid |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |
| 404 | The resource was not found or is no longer available |

Error response body (`400`):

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
  "httpStatusCode": 400
}
```

## Performance Notes

Needs SME input

## Deprecation

This endpoint is deprecated. The spec does not say since which version: Needs SME input.

## Migration

Needs SME input

Migration guide: Needs SME input.
