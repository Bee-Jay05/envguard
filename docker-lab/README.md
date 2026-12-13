# docker-lab

Throwaway repo for the Env Guard Phase 1 Docker literacy sprint (roadmap 1.4).
Nothing here ships. The findings feed `docs/DOCKER-LEARNINGS.md` in the main repo.

## Mental model (1.4.1)

> Reference definitions. Rewrite each in your own words before copying them into DOCKER-LEARNINGS.md.

| Term | One sentence |
|---|---|
| **Image vs container** | An image is a read-only template (filesystem plus startup settings); a container is a running or stopped instance of that image with its own thin writable layer on top, the way a process is an instance of a program. |
| **Layer** | Each filesystem-changing Dockerfile instruction (`RUN`, `COPY`, `ADD`) produces an immutable layer recording the files it added, changed or deleted, and an image is a stack of these that can be shared between images. |
| **Build cache** | If an instruction and its inputs (command text, copied files) are unchanged since a previous build, Docker reuses that layer, but once one step changes, every step after it is rebuilt. |
| **Tag vs digest** | A tag like `node:22-slim` is a movable label that may point to a different image tomorrow; a digest like `node@sha256:...` is a content hash that always means exactly the same bytes. |
| **Build context** | The set of files sent to the builder by `docker build PATH`, filtered by `.dockerignore`, and the only files `COPY` can read. |
| **Registry** | A server (Docker Hub, GHCR) that stores images and serves them by name, tag and digest; it is what you `push` to and `pull` from. |

**Self-check:** Why doesn't deleting a file in a later `RUN` shrink the image? Why can a secret copied into the build leak even after `rm`?

## Exercises

For each exercise, write the prediction *before* running it.

| Exercise | Folder | Prediction | Result (measured) | Why |
|---|---|---|---|---|
| A: Naive | `a-naive/` | | size: · rebuild after 1-line change: | |
| B: Cache order | `b-cache-order/` | | size: · rebuild: | |
| C: Multi-stage | `c-multistage/` | | slim: · alpine: · distroless: | |
| D: Least privilege | `d-least-privilege/` | | | |
| E: State | `e-state/` | | | |
| F: Compose | `f-compose/` | | | |
| G: BuildKit | `g-buildkit/` | | | |

### D: one flag at a time

| Flag | What broke (or "nothing") | Why |
|---|---|---|
| `USER node` | | |
| `--read-only` | | |
| `--cap-drop ALL` | | |
| `--security-opt no-new-privileges` | | |
| `--network none` | | |

## Environment

Paste the output of the 1.3 version check here:

```
node -v / pnpm -v
docker version / docker compose version / docker buildx version
```

## Rules for this repo

- Fake values only. Never put a real secret in a build arg, secret mount or `.env`.
- Commit `.env.example`, never `.env`.
