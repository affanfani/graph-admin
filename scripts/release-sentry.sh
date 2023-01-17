#!/bin/bash

RELEASE=`cat ./sentry_release_id` # Release identifier
ARGS="--org $SENTRY_ORGANIZATION -p $SENTRY_PROJECT"

sentrycli="npm run sentry-cli -- --auth-token $SENTRY_AUTH_TOKEN"

rm ./sentry_release_id

# Create a new sentry release
eval "$sentrycli releases $ARGS new $RELEASE"
# Upload source maps to sentry
eval "$sentrycli releases $ARGS files $RELEASE upload-sourcemaps dist/*"
# Finalize the release
eval "$sentrycli releases $ARGS finalize $RELEASE"
