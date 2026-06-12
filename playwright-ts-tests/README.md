# Playwright TypeScript Tests

> **Note:** The original solution provided with the assignment uses C#/NUnit/Playwright. An additional Playwright TypeScript test suite has been added in the `playwright-ts-tests` folder.

## Overview

The TypeScript test suite contains:

- API tests covering the core betting flows
- UI tests executed across multiple browsers
- Additional observations and findings documented separately

## Prerequisites

The Betting Service application should already be running locally and accessible at:

```text
http://localhost:5000
```

Node.js and npm are required.

## Setup

Navigate to the test project:

```bash
cd playwright-ts-tests
```

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

## Execute Tests

Run all tests:

```bash
npm test
```

Run API tests only:

```bash
npm run test:api
```

Alternatively:

```bash
npx playwright test --project=api
```

Run UI tests on all configured browsers:

```bash
npm run test:ui
```

Alternatively:

```bash
npx playwright test --project=ui-chromium --project=ui-firefox --project=ui-webkit
```

## Test Report

Open the HTML report:

```bash
npm run report
```

or:

```bash
npx playwright show-report
```

## Additional Notes

Additional scenarios, observations and potential issues discovered during testing are documented in the `observations.md` file.
