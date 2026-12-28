#!/bin/bash
set -e

mkdir -p html/data/datasets
cp data/datasets/MT_DATA_MASTER_Maedchengymnasium_Vienna_1893-1903.csv html/data/datasets/
cp data/datasets/MT_DATA_DataDictionary_Maedchengymnasium_Vienna_1893-1903.csv html/data/datasets/
python3 pyscripts/make_explorer_data.py \
    data/datasets/MT_DATA_MASTER_Maedchengymnasium_Vienna_1893-1903.csv \
    html/data/explorer-master.json
