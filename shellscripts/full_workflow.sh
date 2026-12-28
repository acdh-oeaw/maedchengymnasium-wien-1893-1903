#!/bin/bash
set -e

./shellscripts/fetch_data.sh
./shellscripts/prepare_explorer_data.sh
ant
