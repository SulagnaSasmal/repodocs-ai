---
title: "Get list of source accounts"
description: "Generated endpoint documentation for GET /v2/sourceAccounts"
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
# Endpoint: Get list of source accounts

## Summary

List source accounts.

## Endpoint

- Method: `GET`
- URL: `/v2/sourceAccounts`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| physicalAccountName | string | no | Physical Account Name |
| physicalAccountId | string | no | The physical account ID. Format: uuid |
| payorId | string | no | The account owner Payor ID. Format: uuid |
| fundingAccountId | string | no | The funding account ID. Format: uuid |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | The number of results to return in a page. Default: 25. Format: int32. Minimum: 1. Maximum: 100 |
| sort | string | no | List of sort fields e.g. ?sort=name:asc Default is name:asc The supported sort fields are - fundingRef, name, balance. Default: fundingRef:asc. Pattern: `[fundingRef\|name\|balance]+[:desc\|:asc]` |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v2/sourceAccounts?physicalAccountId=3fa85f64-5717-4562-b3fc-2c963f66afa6&payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&fundingAccountId=3fa85f64-5717-4562-b3fc-2c963f66afa6&page=1&pageSize=25&sort=fundingRef%3Aasc" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "content": [
    {
      "accountType": "FBO",
      "autoTopUpConfig": {
        "enabled": true,
        "minBalance": 10000,
        "targetBalance": 300000
      },
      "balance": 1203489,
      "balanceVisible": true,
      "currency": "USD",
      "customerId": "Joe Customer",
      "fundingAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "fundingRef": "a1b2c3d4",
      "id": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "name": "MyAccountName",
      "notifications": {
        "minimumBalance": 120000
      },
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "physicalAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "physicalAccountName": "VELO_FBO_MYBANKA_USD",
      "pooled": true,
      "railsId": "BOA_RAIL"
    },
    {
      "accountType": "FBO",
      "autoTopUpConfig": {
        "enabled": true,
        "minBalance": 10000,
        "targetBalance": 300000
      },
      "balance": 1203489,
      "balanceVisible": true,
      "currency": "USD",
      "customerId": "Joe Customer",
      "fundingAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "fundingRef": "a1b2c3d4",
      "id": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "name": "MyAccountName",
      "notifications": {
        "minimumBalance": 120000
      },
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "physicalAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "physicalAccountName": "VELO_FBO_MYBANKA_USD",
      "pooled": true,
      "railsId": "BOA_RAIL"
    }
  ],
  "links": [
    {
      "href": "https://api.sandbox.velopayments.com/v2/sourceAccounts?payorId=a2967711-df07-41e5-b5ea-f563088911c6&page=1&pageSize=0&sort=fundingRef:asc",
      "rel": "first"
    },
    {
      "href": "https://api.sandbox.velopayments.com/v2/sourceAccounts?payorId=a2967711-df07-41e5-b5ea-f563088911c6&page=1&pageSize=0&sort=fundingRef:asc",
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
