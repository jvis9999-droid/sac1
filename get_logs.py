import json
import urllib.request
import urllib.error
import os
import subprocess

# Try to read token from .env
token = None
for env_path in ['.env', r'C:\Users\iskan\.config\opencode\.env']:
    try:
        with open(env_path, 'r') as f:
            for line in f:
                line = line.strip()
                if line.startswith('GITHUB_TOKEN') or line.startswith('GH_TOKEN'):
                    parts = line.split('=', 1)
                    if len(parts) == 2:
                        token = parts[1].strip().strip('"').strip("'")
                        break
    except FileNotFoundError:
        pass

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

run_id = '47911565145'

# Get job logs
api_url = f'https://api.github.com/repos/{owner}/{repo}/actions/runs/{run_id}/jobs'
headers = {
    'Accept': 'application/vnd.github+json',
}
if token:
    headers['Authorization'] = f'token {token}'

req = urllib.request.Request(api_url, headers=headers)
try:
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    for job in data.get('jobs', []):
        if job.get('conclusion') == 'failure':
            print(f"FAILED JOB: {job.get('name')}")
            for step in job.get('steps', []):
                if step.get('conclusion') == 'failure':
                    print(f"  FAILED STEP: {step.get('name')}")
                    # Get step logs
                    step_log_url = f'https://api.github.com/repos/{owner}/{repo}/actions/jobs/{job["id"]}/logs'
                    log_req = urllib.request.Request(step_log_url, headers=headers)
                    try:
                        with urllib.request.urlopen(log_req) as log_resp:
                            logs = log_resp.read().decode('utf-8')
                            print(logs)
                    except urllib.error.HTTPError as e:
                        print(f"  Could not fetch step logs: {e.code} - {e.read().decode()}")
                    except Exception as e:
                        print(f"  Could not fetch step logs: {e}")
                    break
except urllib.error.HTTPError as e:
    print(f'Error: {e.code} - {e.read().decode()}')
