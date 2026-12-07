FROM google/cloud-sdk:slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends postgresql-client gzip \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app
COPY backup.sh .
RUN chmod +x backup.sh

CMD ["./backup.sh"]
