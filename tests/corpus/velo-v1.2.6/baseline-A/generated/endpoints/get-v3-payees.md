---
title: "List Payees"
description: "Generated endpoint documentation for GET /v3/payees"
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
# Endpoint: List Payees

## Summary

Use v4 instead

Get a paginated response listing the payees for a payor.

## Endpoint

- Method: `GET`
- URL: `/v3/payees`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The account owner Payor ID. Format: uuid |
| watchlistStatus | string | no | The watchlistStatus of the payees. |
| disabled | boolean | no | Payee disabled |
| onboardedStatus | string | no | The onboarded status of the payees. |
| email | string | no | Email address. Format: email |
| displayName | string | no | The display name of the payees. |
| remoteId | string | no | The remote id of the payees. |
| payeeType | string | no | The onboarded status of the payees. |
| payeeCountry | string | no | The country of the payee - 2 letter ISO 3166-1 country code (upper case) |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | Page size. Default is 25. Max allowable is 100. Format: int32 |
| sort | string | no | List of sort fields (e.g. ?sort=onboardedStatus:asc,name:asc) Default is name:asc 'name' is treated as company name for companies - last name + ',' + firstName for individuals The supported sort fields are - payeeId, displayName, payoutStatus, onboardedStatus. Default: displayName:asc. Pattern: `[a-zA-Z]+[:desc\|:asc]` |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v3/payees?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&disabled=true&email=bob%40example.com&displayName=Bob%20Smith&remoteId=remoteId123&payeeCountry=US&page=1&pageSize=25&sort=displayName%3Aasc" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "content": [
    {
      "company": {
        "name": "ABC Group Plc",
        "operatingName": "ABC Co"
      },
      "country": "US",
      "created": "2019-01-20T09:00:00Z",
      "disabled": true,
      "disabledComment": "reason for disabled",
      "disabledUpdatedTimestamp": "2019-01-20T09:00:00Z",
      "displayName": "ABC",
      "email": "bob@example.com",
      "individual": {
        "name": {
          "firstName": "Bob",
          "lastName": "Smith",
          "otherNames": "H",
          "title": "Mr"
        }
      },
      "language": "en-US",
      "onboardedStatus": "onboardedStatus",
      "payeeId": "2aa5d7e0-2ecb-403f-8494-1865ed0454e9",
      "payeeType": "payeeType",
      "payorRefs": [
        {
          "invitationStatus": "invitationStatus",
          "invitationStatusTimestamp": "2019-01-20T09:00:00Z",
          "payableIssues": [
            {
              "code": "3",
              "message": "payee-disabled"
            },
            {
              "code": "3",
              "message": "payee-disabled"
            }
          ],
          "payableStatus": true,
          "paymentChannelId": "70faaff7-2c32-4b44-b27f-f0b6c484e6f3",
          "payorId": "ba08877f-9d96-41e4-9c26-44a872d856ae",
          "remoteId": "uniqueIdForRemoteEntity"
        },
        {
          "invitationStatus": "invitationStatus",
          "invitationStatusTimestamp": "2019-01-20T09:00:00Z",
          "payableIssues": [
            {
              "code": "3",
              "message": "payee-disabled"
            },
            {
              "code": "3",
              "message": "payee-disabled"
            }
          ],
          "payableStatus": true,
          "paymentChannelId": "70faaff7-2c32-4b44-b27f-f0b6c484e6f3",
          "payorId": "ba08877f-9d96-41e4-9c26-44a872d856ae",
          "remoteId": "uniqueIdForRemoteEntity"
        }
      ],
      "watchlistOverrideComment": "Example reason for the watchlist status being overridden",
      "watchlistStatus": "watchlistStatus",
      "watchlistStatusUpdatedTimestamp": "2019-01-20T09:00:00+00:00"
    },
    {
      "company": {
        "name": "ABC Group Plc",
        "operatingName": "ABC Co"
      },
      "country": "US",
      "created": "2019-01-20T09:00:00Z",
      "disabled": true,
      "disabledComment": "reason for disabled",
      "disabledUpdatedTimestamp": "2019-01-20T09:00:00Z",
      "displayName": "ABC",
      "email": "bob@example.com",
      "individual": {
        "name": {
          "firstName": "Bob",
          "lastName": "Smith",
          "otherNames": "H",
          "title": "Mr"
        }
      },
      "language": "en-US",
      "onboardedStatus": "onboardedStatus",
      "payeeId": "2aa5d7e0-2ecb-403f-8494-1865ed0454e9",
      "payeeType": "payeeType",
      "payorRefs": [
        {
          "invitationStatus": "invitationStatus",
          "invitationStatusTimestamp": "2019-01-20T09:00:00Z",
          "payableIssues": [
            {
              "code": "3",
              "message": "payee-disabled"
            },
            {
              "code": "3",
              "message": "payee-disabled"
            }
          ],
          "payableStatus": true,
          "paymentChannelId": "70faaff7-2c32-4b44-b27f-f0b6c484e6f3",
          "payorId": "ba08877f-9d96-41e4-9c26-44a872d856ae",
          "remoteId": "uniqueIdForRemoteEntity"
        },
        {
          "invitationStatus": "invitationStatus",
          "invitationStatusTimestamp": "2019-01-20T09:00:00Z",
          "payableIssues": [
            {
              "code": "3",
              "message": "payee-disabled"
            },
            {
              "code": "3",
              "message": "payee-disabled"
            }
          ],
          "payableStatus": true,
          "paymentChannelId": "70faaff7-2c32-4b44-b27f-f0b6c484e6f3",
          "payorId": "ba08877f-9d96-41e4-9c26-44a872d856ae",
          "remoteId": "uniqueIdForRemoteEntity"
        }
      ],
      "watchlistOverrideComment": "Example reason for the watchlist status being overridden",
      "watchlistStatus": "watchlistStatus",
      "watchlistStatusUpdatedTimestamp": "2019-01-20T09:00:00+00:00"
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
    "numberOfElements": 10,
    "page": 10,
    "pageSize": 10,
    "totalElements": 10,
    "totalPages": 10
  },
  "summary": {
    "totalInvitedCount": 10,
    "totalOnboardedCount": 10,
    "totalPayeesCount": 10,
    "totalRegisteredCount": 10,
    "totalWatchlistFailedCount": 0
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
