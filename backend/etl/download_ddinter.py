import csv
import re
from pathlib import Path
from urllib.parse import urljoin, urlparse
import httpx

DOWNLOAD_PAGE = "https://ddinter2.scbdd.com/download/"
RAW_DIR = Path("data/raw")


def download_ddinter_csvs() -> list[Path]:
    """Download all DDInter 2.0 interaction CSV files into data/raw/."""
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    print(f"Fetching download page: {DOWNLOAD_PAGE}")
    with httpx.Client(follow_redirects=True, timeout=60.0) as client:
        resp = client.get(DOWNLOAD_PAGE)
        resp.raise_for_status()

        hrefs = sorted(
            set(re.findall(r'href=["\']([^"\']+\.csv)["\']', resp.text, re.IGNORECASE))
        )
        if not hrefs:
            raise RuntimeError(
                "No direct .csv links found in page HTML. "
                "Download the CSVs manually from https://ddinter2.scbdd.com/download/ into data/raw/."
            )

        print(f"Found {len(hrefs)} CSV file(s) on DDInter 2.0.")
        saved_files: list[Path] = []

        for href in hrefs:
            file_url = urljoin(DOWNLOAD_PAGE, href)
            filename = Path(urlparse(file_url).path).name
            out_path = RAW_DIR / filename

            if out_path.exists() and out_path.stat().st_size > 0:
                print(f"  [skip] {filename} already exists ({out_path.stat().st_size:,} bytes)")
                saved_files.append(out_path)
                continue

            print(f"  [downloading] {filename} ...")
            file_resp = client.get(file_url)
            file_resp.raise_for_status()
            out_path.write_bytes(file_resp.content)
            print(f"  [saved] {out_path} ({out_path.stat().st_size:,} bytes)")
            saved_files.append(out_path)

    return saved_files


def inspect_first_csv(files: list[Path]) -> None:
    """Print the header and first 3 rows of the first CSV to verify schema."""
    first = files[0]
    print(f"\nInspecting: {first}")
    with first.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        for _ in range(4):
            row = next(reader, None)
            if row is not None:
                print(row)


if __name__ == "__main__":
    csv_files = download_ddinter_csvs()
    inspect_first_csv(csv_files)