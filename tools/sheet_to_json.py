"""Turn a downloaded copy of the "US Gumshoes - State Glossary" sheet (.xlsx) into data/sheet.json.

Usage: python3 -I tools/sheet_to_json.py path/to/sheet.xlsx
One sheet row per line, so a sheet correction shows up as a one-line change in GitHub.
"""
import json
import pathlib
import sys

import openpyxl

NEEDED = ["States", "Cities", "City Locations", "State Destinations", "Stolen Treasures",
          "Fact Details", "Buddy Facts", "Government", "Leaders", "Regions"]


def cell(value):
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer():
        return int(value)
    if isinstance(value, (int, float)):
        return value
    return str(value).strip()


def main():
    book = openpyxl.load_workbook(sys.argv[1], data_only=True)
    missing = [name for name in NEEDED if name not in book.sheetnames]
    if missing:
        sys.exit("Tabs missing from the sheet: " + ", ".join(missing))
    tabs = []
    for name in NEEDED:
        rows = [[cell(c) for c in row] for row in book[name].iter_rows(values_only=True)]
        rows = [row for row in rows if any(c != "" for c in row)]
        lines = ",\n".join("  " + json.dumps(row, ensure_ascii=False) for row in rows)
        tabs.append(f"{json.dumps(name)}: [\n{lines}\n]")
        print(f"{name}: {len(rows) - 1} rows")
    out = pathlib.Path(__file__).resolve().parent.parent / "data" / "sheet.json"
    out.write_text("{\n" + ",\n".join(tabs) + "\n}\n", encoding="utf-8")


if __name__ == "__main__":
    main()
