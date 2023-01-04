#!/bin/bash

ENVIRONMENT=$1

NOW=`date +'%s'`
RELEASE_ID="$ENVIRONMENT-$NOW"

echo "export const RELEASE_ID = \"$RELEASE_ID\";" > ./src/environments/release.ts
echo $RELEASE_ID > ./sentry_release_id