---
title: "Acme Inventory API Overview"
description: "Generated API overview for acme-inventory-api"
service: "acme-inventory-api"
component: "api"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# API Overview

## Purpose

Hand-written test spec with mixed authentication (OAuth2 scopes, API keys in header, query and cookie, HTTP Basic, Bearer JWT).

## Intended Consumers

Needs SME input

## Authentication

The API uses these schemes; each endpoint's Authentication Requirements section says which one it needs:

- OAuth 2.0 (scopes: `inventory:read`).
- API key in header `X-API-Key`.
- All of these are required together:

- API key in header `X-API-Key`.
- HTTP Basic authentication.
- HTTP Bearer token (JWT).
- HTTP Basic authentication.
- API key in query `api_key`.
- API key in cookie `acme_session`.

One operation needs no authentication: `GET /health`.

## Base URL

`https://inventory.acme.test/v2`

## Versioning Strategy

Source specification version: 2.4.0

## Rate Limits

Needs SME input

## Error Handling

Generated from the source OpenAPI paths and responses. Validate response semantics with an SME before publishing.

## SDK Support

Needs SME input

## Example Use Case

Needs SME input
