# syntax=docker/dockerfile:1

ARG DOTNET_VERSION=11.0

# Only what the restore reads: with no project file changed the output is byte for byte the same, so
# the COPY of it below keeps its cache key and the restore stays cached.
FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION} AS projects
COPY src/ /projects/
RUN find /projects -type f \
        ! -name '*.csproj' \
        ! -name 'Directory.*.props' \
        ! -name 'global.json' \
        -delete \
    && find /projects -depth -type d -empty -delete

# <The stage that builds the frontend, where it needs Node.js.>

FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION} AS build

# The SDK is resolved from the working directory, so it must hold global.json; elsewhere the pin is
# silently ignored and the image builds on the base image's SDK.
WORKDIR /source/src

# The runtime identifier of the final image; with it the host project turns on PublishReadyToRun. The
# property stays out of the command line, where it would reach a WebAssembly frontend and fail its build.
ARG TARGETARCH
COPY --from=projects /projects ./
RUN dotnet restore @@NAME@@.Host/@@NAME@@.Host.csproj \
        --os linux-musl \
        --arch ${TARGETARCH}

COPY src/ ./
# <COPY of the built frontend into the wwwroot of the host.>

ARG VERSION=0.0.0
ARG SOURCE_REVISION=
ARG SOURCE_DATE=
ARG BUILD_DATE=
RUN dotnet publish @@NAME@@.Host/@@NAME@@.Host.csproj \
        --configuration Release \
        --os linux-musl \
        --arch ${TARGETARCH} \
        --no-self-contained \
        --no-restore \
        --output /app \
        -p:OpenApiGenerateDocuments=false \
        -p:Version=${VERSION} \
        -p:SourceRevisionId=${SOURCE_REVISION} \
        -p:SourceDate=${SOURCE_DATE} \
        -p:BuildDate=${BUILD_DATE}

FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION}-alpine AS final

# The Alpine image turns globalization off and carries no ICU, which silently makes every culture aware
# comparison ordinal, and it carries no time zones.
RUN apk add --no-cache icu-data-full icu-libs tzdata
ENV DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=false

WORKDIR /app
COPY --from=build /app .

# The image is published to a public registry and travels without the repository around it
COPY LICENSE.txt .

USER $APP_UID
EXPOSE 8080

# busybox wget: the runtime image ships no other HTTP client. -Y off: it would send the probe through
# http_proxy and ignores no_proxy.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD wget -Y off --quiet --spider http://localhost:8080/health/live || exit 1

ENTRYPOINT ["dotnet", "<host assembly>.dll"]
