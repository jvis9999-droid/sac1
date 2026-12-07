import json
with open('run3_jobs.json', encoding='utf-16') as f:
    d = json.load(f)
j = d['jobs'][0]
print('Job status:', j['status'])
for s in j['steps']:
    print('Step', s['number'], ':', s['name'], '-', s['status'], s.get('conclusion', ''))
