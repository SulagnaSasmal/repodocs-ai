---
title: "Get Funding"
description: "Generated endpoint documentation for GET /v1/fundings/{fundingId}"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get Funding

## Summary

Get Funding by Id

## Endpoint

- Method: `GET`
- URL: `/v1/fundings/{fundingId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| fundingId | string | yes | Needs SME input. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v1/fundings/3fa85f64-5717-4562-b3fc-2c963f66afa6" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "allocationDate": "2000-01-23T04:56:07.000+00:00",
  "allocationType": "allocationType",
  "amount": 0,
  "currency": "USD",
  "detectedFundingRef": "detectedFundingRef",
  "fundingAccountType": "FBO",
  "fundingId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "hiddenDate": "2000-01-23T04:56:07.000+00:00",
  "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "physicalAccountName": "physicalAccountName",
  "reason": "reason",
  "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "status": "ALLOCATED",
  "text": "text"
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
