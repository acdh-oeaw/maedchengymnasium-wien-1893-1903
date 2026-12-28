import csv
import json
import re
import sys
from pathlib import Path


POINT = re.compile(r"POINT\s*\(\s*([-+\d.eE]+)\s+([-+\d.eE]+)\s*\)")
REQUIRED_FIELDS = {
    "Role", "ID", "Year", "FirstName", "LastName", "DigitizedObject",
    "SHAPE", "image_download", "thumb_download",
}


def convert(source, destination):
    with source.open(encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file, delimiter=";")
        missing = REQUIRED_FIELDS - set(reader.fieldnames or [])
        if missing:
            raise ValueError(f"Missing CSV columns: {', '.join(sorted(missing))}")

        records = []
        for line, row in enumerate(reader, start=2):
            if None in row or any(value is None for value in row.values()):
                raise ValueError(f"Malformed CSV row {line}")
            if row["Role"] != "pupil":
                continue
            row = {key: "" if value == "NA" else value for key, value in row.items()}
            row["digitized_object"] = row["DigitizedObject"]
            row["image_url"] = row["image_download"]
            row["thumbnail_url"] = row["thumb_download"]
            if row["SHAPE"]:
                point = POINT.fullmatch(row["SHAPE"])
                if point is None:
                    raise ValueError(f"Invalid coordinate in CSV row {line}: {row['SHAPE']}")
                row["longitude"], row["latitude"] = map(float, point.groups())
            records.append(row)

    if not records:
        raise ValueError("The master CSV contains no pupil records")
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open("w", encoding="utf-8") as file:
        json.dump({"example": False, "records": records}, file, ensure_ascii=False)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: make_explorer_data.py MASTER.csv OUTPUT.json")
    convert(Path(sys.argv[1]), Path(sys.argv[2]))
