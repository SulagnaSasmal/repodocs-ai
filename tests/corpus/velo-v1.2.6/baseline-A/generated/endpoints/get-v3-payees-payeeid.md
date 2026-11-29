---
title: "Get Payee by Id"
description: "Generated endpoint documentation for GET /v3/payees/{payeeId}"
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
# Endpoint: Get Payee by Id

## Summary

Use v4 instead

Get Payee by Id

## Endpoint

- Method: `GET`
- URL: `/v3/payees/{payeeId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payeeId | string | yes | The UUID of the payee. Format: uuid |

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| sensitive | boolean | no | Optional. If omitted or set to false, any Personal Identifiable Information (PII) values are returned masked. If set to true, and you have permission, the PII values will be returned as their original unmasked values. |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v3/payees/2aa5d7e0-2ecb-403f-8494-1865ed0454e9?sensitive=true" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

The spec's own example gives `gracePeriodEndDate` as a date-time, but its schema says date, so it is shown as a date here.

```json
{
  "acceptTermsAndConditionsTimestamp": "2019-01-20T09:00:00Z",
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
  "cellphoneNumber": "1234567890",
  "challenge": {
    "description": "challenge description",
    "value": "challenge test"
  },
  "company": {
    "name": "ABC Group Plc",
    "operatingName": "ABC Co",
    "taxId": "123123123"
  },
  "country": "US",
  "created": "2019-01-20T09:00:00Z",
  "disabled": true,
  "disabledComment": "reason for disabled",
  "disabledUpdatedTimestamp": "2019-01-20T09:00:00Z",
  "displayName": "Bob",
  "email": "bob@example.com",
  "enhancedKycCompleted": true,
  "gracePeriodEndDate": "2019-01-20",
  "individual": {
    "dateOfBirth": "1985-01-01",
    "name": {
      "firstName": "Bob",
      "lastName": "Smith",
      "otherNames": "A",
      "title": "Mr"
    },
    "nationalIdentification": "AB123456C"
  },
  "kycCompletedTimestamp": "2019-01-20T09:00:00+00:00",
  "language": "en-US",
  "marketingOptInDecision": true,
  "marketingOptInTimestamp": "2019-01-20T09:00:00+00:00",
  "onboardedStatus": "onboardedStatus",
  "pausePayment": true,
  "pausePaymentTimestamp": "2019-01-20T09:00:00+00:00",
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
  "watchlistOverrideComment": "watchlist override comment",
  "watchlistOverrideExpiresAtTimestamp": "2019-01-20T09:00:00Z",
  "watchlistStatus": "watchlistStatus",
  "watchlistStatusUpdatedTimestamp": "2019-01-20T09:00:00+00:00"
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 404 | Payee Not found |

## Performance Notes

Needs SME input

## Deprecation

This endpoint is deprecated. The spec does not say since which version: Needs SME input.

## Migration

Needs SME input

Migration guide: Needs SME input.
