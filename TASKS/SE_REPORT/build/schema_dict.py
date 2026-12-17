"""Extracts a data dictionary from the Prisma schema: per model, its table and its stored columns.

Usage: python -I schema_dict.py <schema.prisma> <out.json>
Relation fields (another model, or a list of one) are left out: they are not columns.
"""
import json
import re
import sys

src = open(sys.argv[1], encoding="utf-8").read().splitlines()
models, enums = {}, set()
for line in src:
    m = re.match(r"^enum (\w+)", line)
    if m:
        enums.add(m.group(1))
names = {re.match(r"^model (\w+)", l).group(1) for l in src if re.match(r"^model (\w+)", l)}

out, cur, doc, table_doc = [], None, [], []
for line in src:
    s = line.strip()
    m = re.match(r"^model (\w+) \{", s)
    if m:
        cur = {"model": m.group(1), "table": None, "doc": " ".join(table_doc), "fields": [], "unique": []}
        table_doc, doc = [], []
        continue
    if cur is None:
        if s.startswith("//"):
            table_doc.append(s.lstrip("/ ").strip())
        elif not s:
            table_doc = []
        continue
    if s == "}":
        out.append(cur)
        cur = None
        continue
    if s.startswith("///") or s.startswith("//"):
        doc.append(s.lstrip("/ ").strip())
        continue
    if not s:
        doc = []
        continue
    m = re.match(r'@@map\("([^"]+)"\)', s)
    if m:
        cur["table"] = m.group(1)
        continue
    if s.startswith("@@"):
        continue
    m = re.match(r"^(\w+)\s+(\w+)(\[\])?(\?)?\s*(.*)$", s)
    if not m:
        continue
    fname, ftype, is_list, optional, attrs = m.groups()
    if ftype in names or "@relation" in attrs:
        doc = []
        continue
    col = re.search(r'@map\("([^"]+)"\)', attrs)
    dflt = re.search(r"@default\(((?:[^()]|\([^()]*\))*)\)", attrs)
    dbt = re.search(r"@db\.(\w+(?:\([^)]*\))?)", attrs)
    cur["fields"].append({
        "name": fname,
        "column": col.group(1) if col else fname,
        "type": ftype + ("[]" if is_list else ""),
        "dbType": dbt.group(1) if dbt else "",
        "enum": ftype in enums,
        "nullable": bool(optional),
        "pk": "@id" in attrs,
        "unique": "@unique" in attrs,
        "default": dflt.group(1) if dflt else "",
        "updatedAt": "@updatedAt" in attrs,
        "doc": " ".join(doc),
    })
    doc = []

# Foreign keys: the fields a @relation names.
rel = {}
for line in src:
    m = re.search(r"@relation\((?:\"[^\"]*\",\s*)?fields:\s*\[([^\]]+)\],\s*references", line)
    if m:
        rel.setdefault("_", set()).update(x.strip() for x in m.group(1).split(","))
cur_model = None
fks = {}
for line in src:
    m = re.match(r"^model (\w+)", line)
    if m:
        cur_model = m.group(1)
    m2 = re.search(r"^\s*\w+\s+(\w+)\??\s+@relation\((?:\"[^\"]*\",\s*)?fields:\s*\[([^\]]+)\]", line)
    if m2 and cur_model:
        for f in m2.group(2).split(","):
            fks.setdefault(cur_model, {})[f.strip()] = m2.group(1)
for mdl in out:
    for f in mdl["fields"]:
        f["fk"] = fks.get(mdl["model"], {}).get(f["name"], "")
    if not mdl["table"]:
        mdl["table"] = mdl["model"]

json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "models,", sum(len(m["fields"]) for m in out), "columns,",
      sum(1 for m in out for f in m["fields"] if f["doc"]), "with a comment")
