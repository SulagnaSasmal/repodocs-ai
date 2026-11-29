---
title: "Query Batch Status"
description: "Generated endpoint documentation for GET /v3/payees/batch/{batchId}"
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
# Endpoint: Query Batch Status

## Summary

Use v4 instead

Fetch the status of a specific batch of payees. The batch is fully processed when status is ACCEPTED and pendingCount is 0 ( 200 - OK, 404 - batch not found ).

## Endpoint

- Method: `GET`
- URL: `/v3/payees/batch/{batchId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| batchId | string | yes | Batch Id. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v3/payees/batch/3fa85f64-5717-4562-b3fc-2c963f66afa6" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

The spec's own example gives `failures[].failedSubmission.individual.dateOfBirth` as a date-time, but its schema says date, so it is shown as a date here.

```json
{
  "failureCount": 2,
  "failures": [
    {
      "failedSubmission": {
        "address": {
          "city": "Key West",
          "country": "US",
          "countyOrProvince": "FL",
          "line1": "500 Duval St",
          "line2": "line2",
          "line3": "line3",
          "line4": "line4",
          "zipOrPostcode": "33945"
        },
        "challenge": {
          "description": "challenge description",
          "value": "challenge test"
        },
        "company": {
          "name": "ABC Group Plc",
          "operatingName": "ABC Co",
          "taxId": "123123123"
        },
        "email": "bob@example.com",
        "individual": {
          "dateOfBirth": "1970-05-20",
          "name": {
            "firstName": "Bob",
            "lastName": "Smith",
            "otherNames": "H",
            "title": "Mr"
          },
          "nationalIdentification": "SA211123K"
        },
        "language": "en-US",
        "payeeId": "2aa5d7e0-2ecb-403f-8494-1865ed0454e9",
        "paymentChannel": {
          "accountName": "My account",
          "accountNumber": "XXXXXX5678",
          "countryCode": "US",
          "currency": "USD",
          "iban": "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX1234",
          "paymentChannelName": "My Payment Channel",
          "routingNumber": "XXXXX6789"
        },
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
        "remoteId": "Remote ID",
        "type": "type"
      },
      "failureMessage": "failure reason"
    },
    {
      "failedSubmission": {
        "address": {
          "city": "Key West",
          "country": "US",
          "countyOrProvince": "FL",
          "line1": "500 Duval St",
          "line2": "line2",
          "line3": "line3",
          "line4": "line4",
          "zipOrPostcode": "33945"
        },
        "challenge": {
          "description": "challenge description",
          "value": "challenge test"
        },
        "company": {
          "name": "ABC Group Plc",
          "operatingName": "ABC Co",
          "taxId": "123123123"
        },
        "email": "bob@example.com",
        "individual": {
          "dateOfBirth": "1970-05-20",
          "name": {
            "firstName": "Bob",
            "lastName": "Smith",
            "otherNames": "H",
            "title": "Mr"
          },
          "nationalIdentification": "SA211123K"
        },
        "language": "en-US",
        "payeeId": "2aa5d7e0-2ecb-403f-8494-1865ed0454e9",
        "paymentChannel": {
          "accountName": "My account",
          "accountNumber": "XXXXXX5678",
          "countryCode": "US",
          "currency": "USD",
          "iban": "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX1234",
          "paymentChannelName": "My Payment Channel",
          "routingNumber": "XXXXX6789"
        },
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
        "remoteId": "Remote ID",
        "type": "type"
      },
      "failureMessage": "failure reason"
    }
  ],
  "pendingCount": 2,
  "status": "status"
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
