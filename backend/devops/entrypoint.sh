#!/bin/bash

cp /etc/mode_tmp/mode.${ENV}.json /etc/mode.json
cp /etc/mode_tmp/smart_modules/*.json /etc/mode_smod/
cp /etc/mode_tmp/smart_modules/services.${ENV}.json /etc/mode_smod/services.json

${DOCKER_BINARY}
