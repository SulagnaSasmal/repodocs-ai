---
title: "Get Payee Invitation Status"
description: "Generated endpoint documentation for GET /v3/payees/payors/{payorId}/invitationStatus"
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
# Endpoint: Get Payee Invitation Status

## Summary

Use v4 instead

Returns a filtered, paginated list of payees associated with a payor, along with invitation status and grace period end date.

## Endpoint

- Method: `GET`
- URL: `/v3/payees/payors/{payorId}/invitationStatus`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The account owner Payor ID. Format: uuid |

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payeeId | string | no | The UUID of the payee. Format: uuid |
| invitationStatus | string | no | The invitation status of the payees. |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | Page size. Default is 25. Max allowable is 100. Format: int32 |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v3/payees/payors/9ac75325-5dcd-42d5-b992-175d7e0a035e/invitationStatus?payeeId=2aa5d7e0-2ecb-403f-8494-1865ed0454e9&page=1&pageSize=25" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

The spec's own example gives `content[].gracePeriodEndDate` as a date-time, but its schema says date, so it is shown as a date here.

```json
{
  "content": [
    {
      "gracePeriodEndDate": "2019-01-20",
      "invitationStatus": "invitationStatus",
      "payeeId": "2aa5d7e0-2ecb-403f-8494-1865ed0454e9"
    },
    {
      "gracePeriodEndDate": "2019-01-20",
      "invitationStatus": "invitationStatus",
      "payeeId": "2aa5d7e0-2ecb-403f-8494-1865ed0454e9"
    }
  ],
  "links": [
    {
      "href": "href",
      "rel": "rel"
    },
    {
      "href": "href",
      "rel": "rel"
    }
  ],
  "page": {
    "numberOfElements": 0,
    "page": 5,
    "pageSize": 5,
    "totalElements": 6,
    "totalPages": 1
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
