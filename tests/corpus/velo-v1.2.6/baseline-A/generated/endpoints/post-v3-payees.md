---
title: "Initiate Payee Creation"
description: "Generated endpoint documentation for POST /v3/payees"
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
# Endpoint: Initiate Payee Creation

## Summary

Use v4 instead

Initiate the process of creating 1 to 2000 payees in a batch Use the response location header to query
for status (201 - Created, 400 - invalid request body. In addition to standard semantic validations, a
400 will also result if there is a duplicate remote id within the batch / if there is a duplicate email
within the batch, i.e. if there is a conflict between the data provided for one payee within the batch and
that provided for another payee within the same batch). The validation at this stage is intra-batch only.
Validation against payees who have already been invited occurs subsequently during processing of the batch.

## Endpoint

- Method: `POST`
- URL: `/v3/payees`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Request body is optional. The spec also accepts `multipart/form-data` for this body; the fields and example below are for `application/json`. For nested fields, Required means required when the parent field is sent.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| payees | `array<object>` | yes | Needs SME input |
| payees[].address | object | yes | Needs SME input for field semantics. Example value: `{"city":"Key West","country":"US","countyOrProvince":"FL","line1":"500 Duval St","line2":"line2","line3":"line3","line4":"line4","zipOrPostcode":"33945"}` |
| payees[].address.city | string | yes | Needs SME input for field semantics. Example value: `Key West`. Minimum length: 2. Maximum length: 50 |
| payees[].address.country | string | yes | 2 letter ISO 3166-1 country code. Minimum length: 2. Maximum length: 2 |
| payees[].address.countyOrProvince | string | no | Needs SME input for field semantics. Example value: `FL`. Nullable. Minimum length: 2. Maximum length: 50 |
| payees[].address.line1 | string | yes | Needs SME input for field semantics. Example value: `500 Duval St`. Minimum length: 1. Maximum length: 100 |
| payees[].address.line2 | string | no | Needs SME input for field semantics. Nullable. Minimum length: 0. Maximum length: 100 |
| payees[].address.line3 | string | no | Needs SME input for field semantics. Nullable. Minimum length: 0. Maximum length: 100 |
| payees[].address.line4 | string | no | Needs SME input for field semantics. Nullable. Minimum length: 0. Maximum length: 100 |
| payees[].address.zipOrPostcode | string | no | Needs SME input for field semantics. Example value: `33945`. Nullable. Minimum length: 2. Maximum length: 60 |
| payees[].challenge | object | no | Needs SME input for field semantics. Example value: `{"description":"challenge description","value":"challenge test"}` |
| payees[].challenge.description | string | yes | Needs SME input for field semantics. Example value: `challenge description`. Minimum length: 1. Maximum length: 255 |
| payees[].challenge.value | string | yes | Needs SME input for field semantics. Example value: `challenge test`. Minimum length: 3. Maximum length: 20 |
| payees[].company | object | no | Needs SME input for field semantics. Example value: `{"name":"ABC Group Plc","operatingName":"ABC Co","taxId":"123123123"}`. Nullable |
| payees[].company.name | string | yes | Needs SME input for field semantics. Example value: `ABC Group Plc`. Minimum length: 3. Maximum length: 40 |
| payees[].company.operatingName | string | no | Needs SME input for field semantics. Example value: `ABC Co`. Nullable. Minimum length: 1. Maximum length: 100 |
| payees[].company.taxId | string | no | Company Tax Id must be between 6 and 30 characters long. Nullable. Minimum length: 6. Maximum length: 30 |
| payees[].email | string | yes | Needs SME input for field semantics. Example value: `bob@example.com`. Minimum length: 3. Maximum length: 255. Format: email |
| payees[].individual | object | no | Needs SME input for field semantics. Example value: `{"dateOfBirth":"1970-05-20T00:00:00.000+0000","name":{"firstName":"Bob","lastName":"Smith","otherNames":"H","title":"Mr"},"nationalIdentification":"SA211123K"}` |
| payees[].individual.dateOfBirth | string | yes | Must not be date in future. Example - 1970-05-20. Format: date |
| payees[].individual.name | object | yes | Needs SME input for field semantics. Example value: `{"firstName":"Bob","lastName":"Smith","otherNames":"H","title":"Mr"}` |
| payees[].individual.name.firstName | string | yes | Needs SME input for field semantics. Example value: `Bob`. Minimum length: 1. Maximum length: 40 |
| payees[].individual.name.lastName | string | yes | Needs SME input for field semantics. Example value: `Smith`. Minimum length: 1. Maximum length: 40 |
| payees[].individual.name.otherNames | string | no | Needs SME input for field semantics. Example value: `H`. Minimum length: 1. Maximum length: 40 |
| payees[].individual.name.title | string | no | Needs SME input for field semantics. Example value: `Mr`. Minimum length: 1. Maximum length: 10 |
| payees[].individual.nationalIdentification | string | no | Needs SME input for field semantics. Example value: `SA211123K`. Minimum length: 6. Maximum length: 30 |
| payees[].language | string | no | An IETF BCP 47 language code which has been configured for use within this Velo environment. See the /v1/supportedLanguages endpoint to list the available codes for an environment. |
| payees[].paymentChannel | object | no | Needs SME input for field semantics. Example value: `{"accountName":"My account","accountNumber":"XXXXXX5678","countryCode":"US","currency":"USD","iban":"XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX1234","paymentChannelName":"My Payment Channel","routingNumber":"XXXXX6789"}` |
| payees[].paymentChannel.accountName | string | yes | Needs SME input for field semantics. Example value: `My account` |
| payees[].paymentChannel.accountNumber | string | no | Either routing number and account number or only iban must be set. Minimum length: 6. Maximum length: 17 |
| payees[].paymentChannel.countryCode | string | yes | Valid ISO 3166 2 character country code. See the [ISO specification](https://www.iso.org/iso-3166-country-codes.html) for details. Minimum length: 2. Maximum length: 2. Pattern: `^[A-Z]{2}$` |
| payees[].paymentChannel.currency | string | yes | Valid ISO 4217 3 letter currency code. See the [ISO specification](https://www.iso.org/iso-4217-currency-codes.html) for details. Minimum length: 3. Maximum length: 3. Pattern: `^[A-Z]{3}$` |
| payees[].paymentChannel.iban | string | no | Must match the regular expression ```^[A-Za-z0-9]+$```. Minimum length: 15. Maximum length: 34. Pattern: `^[A-Za-z0-9]+$` |
| payees[].paymentChannel.paymentChannelName | string | no | Needs SME input for field semantics. Example value: `My Payment Channel` |
| payees[].paymentChannel.routingNumber | string | no | Either routing number and account number or only iban must be set. Minimum length: 9. Maximum length: 9 |
| payees[].remoteId | string | yes | Needs SME input for field semantics. Example value: `Remote ID`. Minimum length: 1. Maximum length: 100 |
| payees[].type | string | yes | Type of Payee. One of the following values: Individual, Company |
| payorId | string | yes | Needs SME input for field semantics. Example value: `9ac75325-5dcd-42d5-b992-175d7e0a035e` |

## Request Example

The spec's own request example sends readOnly fields `payees[].payeeId`, `payees[].payorRefs`, which the server sets. They are left out here.

The spec's own example gives `payees[].individual.dateOfBirth` as a date-time, but its schema says date, so it is shown as a date here.

```bash
curl -X POST "https://api.sandbox.velopayments.com/v3/payees" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"payees":[{"address":{"city":"Key West","country":"US","countyOrProvince":"FL","line1":"500 Duval St","line2":"line2","line3":"line3","line4":"line4","zipOrPostcode":"33945"},"challenge":{"description":"challenge description","value":"challenge test"},"company":{"name":"ABC Group Plc","operatingName":"ABC Co","taxId":"123123123"},"email":"bob@example.com","individual":{"dateOfBirth":"1970-05-20","name":{"firstName":"Bob","lastName":"Smith","otherNames":"H","title":"Mr"},"nationalIdentification":"SA211123K"},"language":"en-US","paymentChannel":{"accountName":"My account","accountNumber":"XXXXXX5678","countryCode":"US","currency":"USD","iban":"XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX1234","paymentChannelName":"My Payment Channel","routingNumber":"XXXXX6789"},"remoteId":"Remote ID","type":"type"},{"address":{"city":"Key West","country":"US","countyOrProvince":"FL","line1":"500 Duval St","line2":"line2","line3":"line3","line4":"line4","zipOrPostcode":"33945"},"challenge":{"description":"challenge description","value":"challenge test"},"company":{"name":"ABC Group Plc","operatingName":"ABC Co","taxId":"123123123"},"email":"bob@example.com","individual":{"dateOfBirth":"1970-05-20","name":{"firstName":"Bob","lastName":"Smith","otherNames":"H","title":"Mr"},"nationalIdentification":"SA211123K"},"language":"en-US","paymentChannel":{"accountName":"My account","accountNumber":"XXXXXX5678","countryCode":"US","currency":"USD","iban":"XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX1234","paymentChannelName":"My Payment Channel","routingNumber":"XXXXX6789"},"remoteId":"Remote ID","type":"type"}],"payorId":"9ac75325-5dcd-42d5-b992-175d7e0a035e"}'
```

## Response Example

Status: `201`

```json
{
  "batchId": "cb6ff8c6-85e9-45a6-b7d9-d05305db67f3",
  "rejectedCsvRows": [
    {
      "lineNumber": 3,
      "message": "rejected message 1",
      "rejectedContent": "unable,to,process,csv,line"
    },
    {
      "lineNumber": 3,
      "message": "rejected message 1",
      "rejectedContent": "unable,to,process,csv,line"
    }
  ]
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
