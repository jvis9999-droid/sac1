import json
import base64
import gzip
import urllib.request
import urllib.error
import os
import subprocess

# Read token from .env
token = None
try:
    with open('.env', 'r') as f:
        for line in f:
            line = line.strip()
            if line.startswith('GITHUB_TOKEN') or line.startswith('GH_TOKEN'):
                parts = line.split('=', 1)
                if len(parts) == 2:
                    token = parts[1].strip().strip('"').strip("'")
                break
except FileNotFoundError:
    pass

if not token:
    print('No GITHUB_TOKEN found in .env')
    exit(1)

# Get repo info
result = subprocess.run(['git', 'remote', 'get-url', 'origin'], capture_output=True, text=True)
url = result.stdout.strip()
if '@' in url:
    after_at = url.split('@', 1)[1]
else:
    after_at = url
host_path = after_at.split('://', 1)[-1] if '://' in after_at else after_at
parts = host_path.strip('/').split('/')
owner = parts[1]
repo = parts[2].replace('.git', '')

print(f'owner={owner}, repo={repo}')

# Read manifest b64
with open('manifest_b64.txt', 'r') as f:
    manifest_gz_b64 = f.read().strip()

# Trigger workflow_dispatch
api_url = f'https://api.github.com/repos/{owner}/{repo}/actions/workflows/render.yml/dispatches'
headers = {
    'Accept': 'application/vnd.github+json',
    'Authorization': f'token {token}',
    'Content-Type': 'application/json',
}
data = json.dumps({
    'ref': 'main',
    'inputs': {
        'manifest_gz_b64': manifest_gz_b64,
        'quality': '360p'
    }
}).encode('utf-8')

req = urllib.request.Request(api_url, data=data, headers=headers, method='POST')
try:
    with urllib.request.urlopen(req) as resp:
        print(f'Triggered workflow: {resp.status}')
except urllib.error.HTTPError as e:
    print(f'Error: {e.code} - {e.read().decode()}')
