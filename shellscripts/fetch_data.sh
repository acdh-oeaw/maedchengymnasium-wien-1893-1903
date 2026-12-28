#!/bin/bash

set -e

#echo "fetching transkriptions from data_repo"
#rm -rf data/
#git clone --depth=1 --branch main --single-branch https://github.com/acdh-oeaw/dse-static-data.git
#dataHash=$(git -C ./dse-static-data rev-parse HEAD)
#echo -n "${dataHash}" > ./datahash.txt
#mv ./dse-static-data/datasets .
#rm -rf ./dse-static-data
mkdir -p data/datasets
download_dataset() {
    local url="$1"
    local destination="$2"
    local temporary
    temporary=$(mktemp "data/datasets/.download.XXXXXX")
    if ! curl --fail --location --retry 3 --output "$temporary" "$url"; then
        rm -f "$temporary"
        echo "Failed to download $destination" >&2
        return 1
    fi
    mv -f "$temporary" "data/datasets/$destination"
}

echo "fetch master dataset and data dictionary"
download_dataset "https://osf.io/download/ucmj5/" "MT_DATA_MASTER_Maedchengymnasium_Vienna_1893-1903.csv"
download_dataset "https://osf.io/download/4v7kc/" "MT_DATA_DataDictionary_Maedchengymnasium_Vienna_1893-1903.csv"

echo "fetch imprint"
./shellscripts/dl_imprint.sh


