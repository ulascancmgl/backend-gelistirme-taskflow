![TaskFlow](docs/images/banner.svg)

[![CI](https://github.com/ulascancmgl/backend-gelistirme-taskflow/actions/workflows/ci.yml/badge.svg)](https://github.com/ulascancmgl/backend-gelistirme-taskflow/actions/workflows/ci.yml)
[![Security](https://github.com/ulascancmgl/backend-gelistirme-taskflow/actions/workflows/security.yml/badge.svg)](https://github.com/ulascancmgl/backend-gelistirme-taskflow/actions/workflows/security.yml)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2022.13-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

[Türkçe](README.md) · **English**

TaskFlow is a REST API for distributing work in a software team that builds mobile apps. Managers create and assign
tasks, developers update the status of their own, and reports show where things stand.

It is the final project of a Node.js backend course. API messages and the detailed documents are in Turkish.

## Features

- **Task management:** create, list, detail, update, delete
- **Logger middleware:** timestamp, method, path, status code and duration of every request
- **JWT login:** manager and developer roles, scrypt password hashes, limited login attempts
- **Validation:** 400 responses that name every invalid field
- **Queries:** filters, Turkish-aware search, sorting, pagination
- **Reports:** completed and pending counts, overall summary
- **JSON data file:** no database server needed

## Quick start

Requires [Node.js](https://nodejs.org) 22.13 or later.

```bash
git clone https://github.com/ulascancmgl/backend-gelistirme-taskflow.git
cd backend-gelistirme-taskflow
npm install
npm run setup   # creates .env with a random signing key
npm run seed    # adds demo accounts and sample tasks
npm start
```

The API runs at `http://localhost:3000`, with Swagger UI at `http://localhost:3000/api-docs`.

Demo accounts: `yonetici` (manager), `musa` and `elif` (developers), all with the password `taskflow-demo`. The
password is public, so use these accounts only locally. For real use, skip `npm run seed` and, with the server
stopped, run `npm run create-manager -- <username> "<Full Name>"`.

![Swagger UI](docs/images/swagger.png)

## Architecture

```mermaid
flowchart LR
    I[Client] --> L[Logger] --> R[Routes] --> M[Auth and validation] --> C[Controllers] --> S[Services] --> P[Repositories] --> D[(JSON file)]
```

Each layer only talks to the next one, and CI enforces the main boundaries. Business rules and permissions live in
the services, so storage can be replaced by changing only the repositories.

## Quality

- API tests cover CRUD, permissions, forged and expired tokens, rate limits and damaged data files.
- CI runs lint and tests on Node 22 and 24, starts the Docker image, and scans for secrets and vulnerable packages.
- A test checks that every documented endpoint exists and has the documented login requirement.

```bash
npm test
npm run lint
```

A [Postman collection](<postman/Backend Geliştirme - TaskFlow.postman_collection.json>) is included; its first request
logs in and the token is reused by the rest.

Postman results ([all 26 requests](docs/ekran-goruntuleri/README.md)): [Create](docs/ekran-goruntuleri/01-gorev-ekleme.png) · [List](docs/ekran-goruntuleri/02-gorev-listeleme.png) · [Detail](docs/ekran-goruntuleri/03-gorev-detayi.png) · [Update](docs/ekran-goruntuleri/04-gorev-guncelleme.png) · [Delete](docs/ekran-goruntuleri/05-gorev-silme.png)

## Docker

```bash
docker build -t taskflow .
docker run -p 3000:3000 --env-file .env -v taskflow-data:/app/data taskflow
```

## Limits

- The JSON file suits a single server process and a small team.
- Registration is open, and every registered user can see all tasks.
- Tokens last one hour and cannot be revoked earlier.

## License

[MIT](LICENSE)
