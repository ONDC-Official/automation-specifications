import argparse
import os
import re
from pathlib import Path

from ruamel.yaml import YAML


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    domain = os.environ["DOMAIN"]
    version = os.environ["VERSION"]
    branch = os.environ["GITHUB_REF_NAME"]
    version_suffix = re.search(r"-(\d+(?:\.\d+)+)$", branch)
    if version_suffix and version_suffix[1] != version:
        raise SystemExit(f"Branch {branch} declares a different version from spec {version}")
    values_file = Path("automation-iac/k8/aws/helm/domain-layer/values-uat.yaml")
    yaml = YAML()
    yaml.indent(mapping=2, sequence=4, offset=2)
    yaml.preserve_quotes = True
    yaml.width = 4096

    with values_file.open() as file:
        values = yaml.load(file)

    matches = [
        entry for entry in values.get("domains", [])
        if entry["domain"] == domain and str(entry["version"]) == version
    ]
    if len(matches) != 1 or not matches[0].get("enabled", True):
        raise SystemExit(f"Expected one enabled UAT entry for {domain} {version}")
    api = matches[0].get("api", {})
    if not api.get("enabled", True) or not api.get("image"):
        raise SystemExit(f"UAT API image is not configured for {domain} {version}")
    if args.check:
        return

    repository = os.environ["IMAGE"]
    tag = os.environ["TAG"]
    if not re.fullmatch(r"ghcr\.io/ondc-official/ondc-onix-[a-z0-9-]+", repository):
        raise SystemExit("Expected an ONIX image in the ONDC registry")
    if not re.fullmatch(r"uat-v[A-Za-z0-9_.-]+", tag):
        raise SystemExit("Expected a UAT image tag")
    if (api["image"]["repository"], api["image"]["tag"]) == (repository, tag):
        return
    api["image"].update(repository=repository, tag=tag)
    with values_file.open("w") as file:
        yaml.dump(values, file)


if __name__ == "__main__":
    main()
