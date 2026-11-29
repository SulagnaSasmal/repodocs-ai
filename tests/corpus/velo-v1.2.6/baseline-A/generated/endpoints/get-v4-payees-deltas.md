---
title: "List Payee Changes"
description: "Generated endpoint documentation for GET /v4/payees/deltas"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: List Payee Changes

## Summary

Get a paginated response listing payee changes (updated since a particular time) to a limited set of fields:

- dbaName
- displayName
- email
- onboardedStatus
- payeeCountry
- payeeId
- remoteId

## Endpoint

- Method: `GET`
- URL: `/v4/payees/deltas`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The Payor ID to find associated Payees. Format: uuid |
| updatedSince | string | yes | The updatedSince filter in the format YYYY-MM-DDThh:mm:ss+hh:mm. Format: date-time |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | Page size. Default is 100. Max allowable is 1000. Format: int32 |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v4/payees/deltas?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&updatedSince=2026-01-01T00%3A00%3A00Z&page=1&pageSize=100" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "content": [
    {
      "dbaName": "Payee DBA Name",
      "displayName": "Payee1",
      "email": "payee1@example.com",
      "onboardedStatus": "onboardedStatus",
      "payeeCountry": "US",
      "payeeId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "remoteId": "payee_1"
    },
    {
      "dbaName": "Payee DBA Name",
      "displayName": "Payee1",
      "email": "payee1@example.com",
      "onboardedStatus": "onboardedStatus",
      "payeeCountry": "US",
      "payeeId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "remoteId": "payee_1"
    }
  ],
  "links": [
    {
      "href": "http://api.sandbox.velopayments.com/v4/payees/deltas?payorId=0a818933-087d-47f2-ad83-2f986ed087eb&updatedSince=2019-01-20T09:00:00+00:00&page=1&pageSize=1000",
      "rel": "first"
    },
    {
      "href": "http://api.sandbox.velopayments.com/v4/payees/deltas?payorId=0a818933-087d-47f2-ad83-2f986ed087eb&updatedSince=2019-01-20T09:00:00+00:00&page=1&pageSize=1000",
      "rel": "first"
    }
  ],
  "page": {
    "numberOfElements": 2,
    "page": 1,
    "pageSize": 25,
    "totalElements": 2,
    "totalPages": 1
  }
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Bad Request |

## Performance Notes

Needs SME input
