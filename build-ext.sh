#!/usr/bin/env bash

set -uex pipefail

cd extension/
echo "Building ZIP..."
zip -- -r -FS ../aci-ext.zip *
cd ../
