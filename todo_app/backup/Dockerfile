FROM gcr.io/google.com/cloudsdktool/google-cloud-cli:slim AS sdk
FROM postgres:18-bookworm

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 ca-certificates gzip \
  && rm -rf /var/lib/apt/lists/*
COPY --from=sdk /usr/lib/google-cloud-sdk /usr/lib/google-cloud-sdk
ENV PATH="/usr/lib/google-cloud-sdk/bin:${PATH}" CLOUDSDK_PYTHON=/usr/bin/python3
WORKDIR /usr/src/app
COPY --chmod=755 backup.sh .
ENTRYPOINT []
CMD ["./backup.sh"]
