#!/usr/bin/env python3
import os
import json
import urllib.request
import zipfile
import io

# Extract token from git remote URL
import subprocess
result = subprocess.run(["git", "remote", "get-url", "origin"], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__)) + "/..")
remote_url = result.stdout.strip()
print(f"Remote URL: {remote_url}")

token = None
if "@" in remote_url:
    creds = remote_url.split("://", 1)[-1].split("@", 1)[0]
    if ":" in creds:
        token = creds.split(":", 1)[1]
        print(f"Found token in remote URL")

owner = "jvis9999-droid"
repo = "sac1"
run_id = 47894256835

# Get artifacts for the run
url = f"https://api.github.com/repos/{owner}/{repo}/actions/runs/{run_id}/artifacts"
headers = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "sac1/1.0",
}
if token:
    headers["Authorization"] = f"token {token}"
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=60) as resp:
    artifacts_data = json.loads(resp.read().decode("utf-8"))

artifacts = artifacts_data.get("artifacts", [])
print(f"Found {len(artifacts)} artifacts:")
for a in artifacts:
    print(f"  - {a['name']} ({a['size_in_bytes']} bytes)")

# Download each artifact - try without auth on download URL (pre-signed)
out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
os.makedirs(out_dir, exist_ok=True)

for artifact in artifacts:
    name = artifact['name']
    download_url = artifact['archive_download_url']
    print(f"Downloading {name} from {download_url}...")
    # Try without auth header for the download URL
    req = urllib.request.Request(download_url, headers={"User-Agent": "sac1/1.0"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        zip_data = resp.read()
    
    # Extract zip
    with zipfile.ZipFile(io.BytesIO(zip_data)) as zf:
        zf.extractall(out_dir)
        print(f"  Extracted to {out_dir}")

print("Done!")