# iVIEC Careerhub Affiliate

## Installation

- Make sure that you have Node.js v20.17.0, yarn v1, Docker v20, docker-compose v1 or above installed.

- Setup in order to install dependencies :

```bash
yarn install
```

- Move to the appropriate directory: cd <YOUR_PROJECT_NAME>.

- Environment:

```bash
cp .env.example .env.development
```

## Quick Start

```bash
yarn dev
```

- See the example app at:

```bash
http://localhost:3335
```

## Build and Deploy

- Move to the appropriate directory: cd <YOUR_PROJECT_NAME>.

- Environment:

```bash
cp .env.example .env.production
```

- Build:

```bash
yarn build:production
```

## Quick Start with Docker

- The first Build and start container staging:

```bash
docker-compose up --build
```

- Start container staging:

```bash
docker-compose up
```

- Stop container staging:

```bash
docker-compose down
```

- See the example app at:

```bash
http://localhost:${PORT}
```

## Build and Deploy with docker

- Move to the appropriate directory: cd <YOUR_PROJECT_NAME>.

- Environment:

```bash
cp .env.example .env.production
```

- Build images:

```bash
docker build -t base-copilot:latest .
```

- Run images:

```bash
docker run -p 3335:3335 -d --name base-copilot base-copilot:latest
```

- See the example app at:

```bash
http://localhost:3335
```

## Build and Deploy To Dev

```bash
docker build -t base-copilot:dev -f Dockerfile.dev .
```

```bash
docker tag base-copilot:dev iviec.dev:2096/duyetnn/base-copilot:dev
```

```bash
docker push iviec.dev:2096/duyetnn/base-copilot:dev
```

## Build and Deploy To Staging

```bash
docker build -t base-copilot:staging -f Dockerfile.staging .
```

```bash
docker tag base-copilot:staging iviec.dev:2096/duyetnn/base-copilot:staging
```

```bash
docker push iviec.dev:2096/duyetnn/base-copilot:staging
```

## Build and Deploy To Production 

```bash
docker build -t base-copilot:production -f Dockerfile.prod .
```

```bash
docker tag base-copilot:production iviec.dev:2096/duyetnn/base-copilot:production
```

```bash
docker push iviec.dev:2096/duyetnn/base-copilot:production
```

## Run image docker

```bash
docker run -p 3335:3335 -d base-copilot:production
docker run -p 3335:3335 -d base-copilot:dev
```

## Prompt Optimize feature for AI 
Review and optimize the authentication feature implementation.

Authentication pages already implemented:
  - RegisterPage
  - LoginPage

Locations:
  src/views/pages/auth/register-page/
  src/views/pages/auth/login-page/
  src/store/services/authService
  src/routes/AuthRoute.tsx
  src/hooks/useFormSubmitDisabled.ts
  src/utils/helperFunction.tsx
  src/libs/antd/antdValidate.ts

Goal:
Improve code quality and performance without changing behavior.

Optimization tasks:
  Component optimization
  Avoid unnecessary re-renders
  Use React.memo if appropriate
  Extract inline functions if needed

Form optimization:
  Ensure Ant Design Form usage is correct
  Avoid unnecessary state
  Use Form instance properly

API calls
  Ensure authService methods are reused
  Avoid duplicate API calls

Code structure
  Move interfaces to types.ts if not already
  Remove unused imports
  Remove unused state variables
  Typescript improvements
  Ensure interfaces are properly typed

UI optimization
  Ensure Ant Design components are used correctly
  Tailwind used only for spacing/layout

Constraints:
  Do NOT change API contract
  Do NOT change routing
  Do NOT break register/login flow

Allowed modifications:
  RegisterPage.tsx
  LoginPage.tsx
  related types.ts files

Expected output:
  list of improvements
  updated files
  explanation of optimizations