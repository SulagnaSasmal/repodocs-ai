---
title: "Get Funding Accounts"
description: "Generated endpoint documentation for GET /v2/fundingAccounts"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get Funding Accounts

## Summary

Get the funding accounts.

## Endpoint

- Method: `GET`
- URL: `/v2/fundingAccounts`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | no | Needs SME input. Format: uuid |
| name | string | no | The descriptive funding account name |
| country | string | no | The 2 letter ISO 3166-1 country code (upper case) |
| currency | string | no | The ISO 4217 currency code |
| type | string | no | The type of funding account. |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | The number of results to return in a page. Default: 25. Format: int32. Minimum: 1. Maximum: 100 |
| sort | string | no | List of sort fields (e.g. ?sort=accountName:asc,name:asc) Default is accountName:asc The supported sort fields are - accountName, name. Pattern: `[a-zA-Z]+[:desc\|:asc]` |
| sensitive | boolean | no | Needs SME input. Default: false |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v2/fundingAccounts?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&country=US&currency=USD&type=FBO&page=1&pageSize=25&sort=accountName%3Aasc&sensitive=false" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

The spec's own example gives `content[].routingNumber` as a integer, but its schema says string, so it is shown as a string here.

```json
{
  "content": [
    {
      "accountName": "Payor Corp",
      "accountNumber": "7001001234",
      "archived": true,
      "country": "US",
      "currency": "USD",
      "id": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "name": "My Funding Account",
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "routingNumber": "12345678",
      "type": "FBO"
    },
    {
      "accountName": "Payor Corp",
      "accountNumber": "7001001234",
      "archived": true,
      "country": "US",
      "currency": "USD",
      "id": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "name": "My Funding Account",
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "routingNumber": "12345678",
      "type": "FBO"
    }
  ],
  "links": [
    {
      "href": "https://api.sandbox.velopayments.com/v1/sourceAccounts?payorId=a2967711-df07-41e5-b5ea-f563088911c6&page=1&pageSize=0&sort=fundingRef:asc",
      "rel": "first"
    },
    {
      "href": "https://api.sandbox.velopayments.com/v1/sourceAccounts?payorId=a2967711-df07-41e5-b5ea-f563088911c6&page=1&pageSize=0&sort=fundingRef:asc",
      "rel": "first"
    }
  ],
  "page": {
    "numberOfElements": 1,
    "page": 1,
    "pageSize": 25,
    "totalElements": 1,
    "totalPages": 2
  }
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Invalid request. See Error message payload for details of failure |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |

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
