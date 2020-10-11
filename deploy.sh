#!/bin/bash
set -exou pipefail

BUCKET_NAME=$1
RELEASE="v1.0.5-rc-6"
rm -rf workdir
mkdir -p workdir
FE=$(cd cumulus/ && pwd)

rsync -av --progress ${FE} ./workdir --exclude node_modules
cp -r ${FE} ./workdir/

cd ./workdir/cumulus

echo installing dependencies...
npm install

export REACT_APP_ENV="production"
echo creating production build...
npm run-script build

aws s3 sync ./build/ s3://${BUCKET_NAME}/${RELEASE} --acl public-read --exact-timestamps --delete --profile mattthewong