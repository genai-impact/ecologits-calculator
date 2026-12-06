# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Individual AI practitioners and company teams assessing or comparing the environmental impacts of generative-AI inference.

## Product Purpose

EcoLogits Calculator makes the energy and environmental impacts of generative-AI inference visible through estimates for AI requests and model usage. It helps people understand and compare those impacts.

## Positioning

An open-source calculator developed by CodeCarbon that uses the public EcoLogits API for impact estimates, keeping the calculator aligned with EcoLogits' shared methodology rather than duplicating its calculations.

## Operating Context

Users select models and scenarios, review impact estimates and comparisons, and can explore the methodology and project information. Company workflows include grouped expert-company scenarios and Excel export.

## Capabilities and Constraints

- The web app supports basic and company impact estimates, expert-company scenarios with grouped totals and Excel export, model comparison, and About, Methodology, and Support pages.
- Estimates are for generative-AI inference and are based on public data and assumptions; they are not direct measurements of individual requests.
- Impact computations come from the public EcoLogits API. Client code must not reimplement or duplicate the upstream impact methodology.
- Video scenarios, expert overrides, and token estimation are not available in the current web app.
- The application is a static Next.js export; its API base URL can be configured for different environments.

## Brand Commitments

The product is EcoLogits Calculator, an open-source project developed by CodeCarbon. The project is licensed under CC BY-SA 4.0.

## Evidence on Hand

- Current product and deployment overview: `README.md` and `web/README.md`.
- Product routes and user-facing explanations: `web/app/`, including About and Methodology pages.
- Source assets: `web/public/assets/logo.png` and `web/public/assets/ecologits-logo.png`.
- The public EcoLogits API provides impact estimates. Estimates rely on public benchmarks, provider data, and documented assumptions; do not fabricate measurements, customer endorsements, or other proof.

## Product Principles

- Make inference impacts understandable to individuals and useful for company assessment.
- Preserve consistency with the EcoLogits API's shared methodology.
- Be transparent that estimates depend on assumptions and public data.
- Keep the tool open-source and useful without overstating what estimates prove.

## Accessibility & Inclusion

Target WCAG 2.2 AA.
