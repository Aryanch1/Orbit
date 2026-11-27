# Orbit backend

Spring Boot 3.3.5 (Java 17) service that suggests captions and hashtags
for a social media photo post. Endpoints:

- `POST /api/caption` — `{ "topic": "sunset at the beach", "mood": "peaceful", "photoDescription": "golden hour over the water" }` →
  `{ "captions": ["…", "…", "…"], "hashtags": ["#sunset", "#beach", "#orbit"], "source": "demo" | "live" }`.
  `topic` is required (missing or blank returns 400); `mood` and
  `photoDescription` are optional.
- `GET /health` (and `GET /api/health`) — `{ "status": "ok", "demo": true }`.

## Live vs demo

- **Live** (`source: "live"`): when `GEMINI_API_KEY` is set, the
  request goes to Google Gemini (`gemini-3.5-flash-lite`) through the
  OpenAI-compatible endpoint
  `https://generativelanguage.googleapis.com/v1beta/openai/`.
  The key comes from the environment only — never from code, the repo,
  or docs — and it is never logged or returned. Optional overrides:
  `ORBIT_GEMINI_MODEL`, `ORBIT_GEMINI_BASE_URL` (also see
  `application.properties`).
- **Demo** (`source: "demo"`): when no key is set, or the AI call
  fails, the endpoint still answers with the built-in on-device demo
  logic: three captions built from the caller's own topic, mood and
  photo-description words, and 3-5 hashtags derived from the topic
  words. Nothing is invented. The app always says which mode the
  answer came from.

## Run

```sh
cd backend
JAVA_HOME=/home/hatch/tools/jdk-17.0.21+9 ./mvnw spring-boot:run   # serves on http://localhost:8080
```

On a normal machine `./mvnw spring-boot:run` just works: the wrapper
downloads Maven 3.9.9 and all dependencies from Maven Central.

Example calls:

```sh
curl -s http://localhost:8080/health
curl -s -X POST http://localhost:8080/api/caption \
  -H 'Content-Type: application/json' \
  -d '{"topic":"sunset at the beach"}'
curl -s -X POST http://localhost:8080/api/caption \
  -H 'Content-Type: application/json' \
  -d '{"topic":"sunset at the beach","mood":"peaceful","photoDescription":"golden hour over the water"}'
```

With a key, start with `GEMINI_API_KEY` set in the environment
(`GEMINI_API_KEY=... ./mvnw spring-boot:run`); never put the key in a
file, in code, or in this README.

## Tests

```sh
JAVA_HOME=/home/hatch/tools/jdk-17.0.21+9 ./mvnw -o -Dmaven.repo.local=/home/hatch/.m2/repository test
# 13 tests: CaptionWriter (7), CaptionController (5), context load (1)
```

`OrbitApplicationTests` boots the whole context with no API key set,
so a wiring mistake (e.g. an ambiguous `GeminiClient` constructor)
fails the suite instead of failing at first real boot.

## Status

This backend is **build-verified only — it is NOT hosted**. The jar
builds and boots locally and the endpoints above were verified with
`curl` against a locally started jar; there is no deployed URL.

## Offline build in this sandbox

This VM blocks all TCP from Java processes, so plain `mvn` cannot reach
Maven Central — even through the egress proxy, and even to localhost.
Dependencies are therefore resolved by a Python helper that downloads
them with `curl` (which does go through the proxy) into the local repo:

```sh
python3 ~/tools/mvn-resolve.py pom.xml \
  commons-io:commons-io:2.15.1 \
  org.apache.maven.surefire:surefire-junit-platform:3.2.5 \
  org.junit.platform:junit-platform-launcher:1.10.5 \
  org.apache.maven.plugins:maven-wrapper-plugin:3.2.0 \
  org.apache.maven.plugins:maven-jar-plugin:3.4.2 \
  org.tomlj:tomlj:1.0.0 \
  org.apache.maven.plugins:maven-shade-plugin:3.5.0
JAVA_HOME=/home/hatch/tools/jdk-17.0.21+9 ./mvnw -o -Dmaven.repo.local=/home/hatch/.m2/repository test
```

The extra roots are artifacts Maven resolves at runtime rather than from
a POM edge: the Surefire JUnit Platform provider + launcher, the
Maven-core 3.9.9 transitive `commons-io`, the wrapper/jar plugins, and
the `repackage` goal's `tomlj` + `maven-shade-plugin`. On a normal
machine none of this is needed. (The Orbit POM has the same
dependencies as BillBeacon's, so the artifacts above are already in
the shared local repo from the BillBeacon build; the resolve step is
only needed if the repo is ever wiped.)

Three environment notes, all specific to this sandbox:

- The default `java` in this VM is a JRE-only install, so the compiler
  plugin fails with "release version 17 not supported" unless the
  Temurin 17 JDK is used: prefix every `./mvnw` call with
  `JAVA_HOME=/home/hatch/tools/jdk-17.0.21+9` (and run the jar with
  that JDK's `java` too). On a normal machine with a JDK 17 on PATH
  none of this is needed.
- This shell runs as root, so Java's `user.home` is `/root` and the
  wrapper looks for its Maven distribution under
  `/root/.m2/wrapper/dists/`, while the resolved dependency repo lives
  under `/home/hatch/.m2/repository`. Pass the repo explicitly on every
  `./mvnw` call: `-Dmaven.repo.local=/home/hatch/.m2/repository`.
- The wrapper needs its Maven distribution zip pre-seeded, because the
  Java downloader cannot use the network: if
  `/root/.m2/wrapper/dists/` does not exist yet, copy the already-seeded
  distribution over from the hatch home:
  `cp -r /home/hatch/.m2/wrapper/dists/* /root/.m2/wrapper/dists/`
  (apache-maven-3.9.9-bin, hash dir `33b4b2b4`). On a normal machine the
  wrapper downloads the distribution on first run.
