import json
import yaml
import urllib.request
from jsonschema import Draft202012Validator

schema = json.loads(urllib.request.urlopen('https://render.com/schema/render.yaml.json', timeout=30).read().decode())
doc = yaml.safe_load(open('render.yaml'))
v = Draft202012Validator(schema)
errs = sorted(v.iter_errors(doc), key=lambda e: list(e.path))
if errs:
    print('SCHEMA_INVALID:', len(errs))
    for e in errs:
        print(list(e.path), '->', e.message)
else:
    print('SCHEMA_VALID: render.yaml passes Render official Draft 2020-12 schema!')
