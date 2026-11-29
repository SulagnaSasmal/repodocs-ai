---
title: "Update Payee Details"
description: "Generated endpoint documentation for POST /v3/payees/{payeeId}/payeeDetailsUpdate"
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
# Endpoint: Update Payee Details

## Summary

Use v4 instead

Update payee details for the given Payee Id.

## Endpoint

- Method: `POST`
- URL: `/v3/payees/{payeeId}/payeeDetailsUpdate`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payeeId | string | yes | The UUID of the payee. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Request body is required. The schema does not declare which individual fields are required. For nested fields, Required means required when the parent field is sent.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| address | object | unspecified | Needs SME input for field semantics. Example value: `{"city":"Key West","country":"US","countyOrProvince":"FL","line1":"500 Duval St","line2":"line2","line3":"line3","line4":"line4","zipOrPostcode":"33945"}` |
| address.city | string | yes | Needs SME input for field semantics. Example value: `Key West`. Minimum length: 2. Maximum length: 100 |
| address.country | string | yes | Valid ISO 3166 2 character country code. See the [ISO specification](https://www.iso.org/iso-3166-country-codes.html) for details. Minimum length: 2. Maximum length: 2. Pattern: `^[A-Z]{2}$` |
| address.countyOrProvince | string | no | Needs SME input for field semantics. Example value: `FL`. Nullable. Minimum length: 2. Maximum length: 100 |
| address.line1 | string | yes | Needs SME input for field semantics. Example value: `500 Duval St`. Minimum length: 2. Maximum length: 255 |
| address.line2 | string | no | Needs SME input for field semantics. Nullable. Minimum length: 0. Maximum length: 255 |
| address.line3 | string | no | Needs SME input for field semantics. Nullable. Minimum length: 0. Maximum length: 255 |
| address.line4 | string | no | Needs SME input for field semantics. Nullable. Minimum length: 0. Maximum length: 255 |
| address.zipOrPostcode | string | no | Needs SME input for field semantics. Example value: `33945`. Nullable. Minimum length: 2. Maximum length: 30 |
| challenge | object | unspecified | Needs SME input for field semantics. Example value: `{"description":"challenge description","value":"challenge test"}` |
| challenge.description | string | yes | Needs SME input for field semantics. Example value: `challenge description`. Minimum length: 1. Maximum length: 255 |
| challenge.value | string | yes | Needs SME input for field semantics. Example value: `challenge test`. Minimum length: 3. Maximum length: 20 |
| company | object | unspecified | Needs SME input for field semantics. Example value: `{"name":"ABC Group Plc","operatingName":"ABC Co","taxId":"123123123"}`. Nullable |
| company.name | string | yes | Needs SME input for field semantics. Example value: `ABC Group Plc`. Minimum length: 3. Maximum length: 40 |
| company.operatingName | string | no | Needs SME input for field semantics. Example value: `ABC Co`. Nullable. Minimum length: 1. Maximum length: 100 |
| company.taxId | string | no | Company Tax Id must be between 6 and 30 characters long. Nullable. Minimum length: 6. Maximum length: 30 |
| email | string | unspecified | Needs SME input for field semantics. Example value: `bob@example.com`. Nullable. Format: email |
| individual | object | unspecified | Needs SME input for field semantics. Example value: `{"dateOfBirth":"1985-01-01","name":{"firstName":"Bob","lastName":"Smith","otherNames":"A","title":"Mr"},"nationalIdentification":"AB123456C"}` |
| individual.name | object | yes | Needs SME input for field semantics. Example value: `{"firstName":"Bob","lastName":"Smith","otherNames":"A","title":"Mr"}` |
| individual.name.firstName | string | yes | Needs SME input for field semantics. Example value: `Bob`. Minimum length: 1. Maximum length: 40 |
| individual.name.lastName | string | yes | Needs SME input for field semantics. Example value: `Smith`. Minimum length: 1. Maximum length: 40 |
| individual.name.otherNames | string | no | Needs SME input for field semantics. Example value: `A`. Minimum length: 1. Maximum length: 40 |
| individual.name.title | string | no | Needs SME input for field semantics. Example value: `Mr`. Minimum length: 1. Maximum length: 10 |
| language | string | unspecified | An IETF BCP 47 language code which has been configured for use within this Velo environment. See the /v1/supportedLanguages endpoint to list the available codes for an environment. |
| payeeType | string | unspecified | The type of the payee. Allowed values: `Individual`, `Company` |

## Request Example

The spec's own request example sends readOnly fields `individual.dateOfBirth`, `individual.nationalIdentification`, which the server sets. They are left out here.

```bash
curl -X POST "https://api.sandbox.velopayments.com/v3/payees/2aa5d7e0-2ecb-403f-8494-1865ed0454e9/payeeDetailsUpdate" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"address":{"city":"Key West","country":"US","countyOrProvince":"FL","line1":"500 Duval St","line2":"line2","line3":"line3","line4":"line4","zipOrPostcode":"33945"},"challenge":{"description":"challenge description","value":"challenge test"},"company":{"name":"ABC Group Plc","operatingName":"ABC Co","taxId":"123123123"},"email":"bob@example.com","individual":{"name":{"firstName":"Bob","lastName":"Smith","otherNames":"A","title":"Mr"}},"language":"en-US"}'
```

## Response Example

This operation returns `204` with no response body.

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
