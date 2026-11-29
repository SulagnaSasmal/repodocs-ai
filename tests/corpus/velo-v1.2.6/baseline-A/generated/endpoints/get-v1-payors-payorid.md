---
title: "Get Payor"
description: "Generated endpoint documentation for GET /v1/payors/{payorId}"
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
# Endpoint: Get Payor

## Summary

Get a Single Payor by Id.

deprecated since v2.10 - Use /v2/payors

## Endpoint

- Method: `GET`
- URL: `/v1/payors/{payorId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The Payor Id. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v1/payors/3fa85f64-5717-4562-b3fc-2c963f66afa6" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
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
  "allowsLanguageChoice": true,
  "collectiveAlias": "Payee",
  "dbaName": "Some Biz",
  "fundingAccountAccountName": "Example Corp BOA",
  "fundingAccountAccountNumber": "1234567890123",
  "fundingAccountRoutingNumber": "123456789",
  "includesReports": true,
  "kycState": "PASSED_KYC",
  "language": "EN",
  "manualLockout": true,
  "maxMasterPayorAdmins": 6,
  "payeeGracePeriodDays": 0,
  "payeeGracePeriodProcessingEnabled": true,
  "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "payorName": "Example, Corp",
  "primaryContactEmail": "joe.buck@example.com",
  "primaryContactName": "Joe Buck",
  "primaryContactPhone": "123-123-1234",
  "reminderEmailsOptOut": true,
  "supportContact": "support@example.com",
  "transmissionTypes": {
    "ACH": true,
    "SAME_DAY_ACH": true,
    "WIRE": true
  }
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |
| 404 | Payor Id Not Found |

Error response body (`403`):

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
  "httpStatusCode": 403
}
```

## Performance Notes

Needs SME input

## Deprecation

This endpoint is deprecated. The spec does not say since which version: Needs SME input.

## Migration

Needs SME input

Migration guide: Needs SME input.
