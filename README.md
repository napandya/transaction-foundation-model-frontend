# transaction-foundation-model-frontend

Experiments on transaction foundation model paradigm

A web app that shows how a transaction foundation model is trained and tested, in words anyone can
follow. React, TypeScript and Vite.

- **Runs**: a plain summary of each training run, with tabs for training, compute, checkpoints and data
- **Evals**: 14 proposed tests for an encoder trained by masking, in the order to run them
- **Present or export**: turns a run or its evals into PowerPoint, PDF or HTML, in the browser
- **Learn**, **Executive brief** and **Team** pages

**All data in this repository is invented.** The app says so on screen until an API is connected.

## Start

Needs Node 22.12 or later.

```sh
npm ci
npm run dev      # http://localhost:5173, with demo data
npm run check    # format, lint, types, tests and build: the same checks as CI
```

## Connect the API

```sh
cp .env.example .env.local
```

`VITE_API_BASE_URL` points at the API. The app calls `GET {base}/runs` and expects a JSON array, newest
run first. `src/data/schema.ts` is the contract, and every response is checked against it. In
development, Vite sends `/api` to `http://localhost:8000`.

## Private content

This repository is public. Keep real names, program facts, run data and infrastructure details out of it.

Git ignores every `*.local.*` file. Two are picked up when present:

| File                            | Export    | Replaces                                     |
| ------------------------------- | --------- | -------------------------------------------- |
| `src/content/program.local.ts`  | `content` | Program facts, teams and the executive brief |
| `src/data/sample-runs.local.ts` | `runs`    | The demo runs, when no API is set            |

They are built into the bundle, so do not publish a build made with them.

## Layout

```
src/app         routes, layout, loading of runs
src/features    one folder for each page
src/components  shared parts
src/data        API contract, loading, demo data
src/lib         eval list, and the rules that turn a run into headlines and alerts
src/export      slides, and the PowerPoint, PDF and HTML makers
src/content     wording that people edit
```

## Deploy

```sh
docker build -t tfm-web .
docker run -p 8080:8080 -e API_UPSTREAM=http://host.docker.internal:8000 tfm-web
```

The image runs as a non-root user on port 8080, and nginx passes `/api` to `API_UPSTREAM`. The app has
no sign-in of its own, so put it behind one before connecting real data.

## License

See [LICENSE](LICENSE).
