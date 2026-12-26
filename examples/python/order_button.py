"""An independent describe-final-button-action check. Python standard library only, no shared code.

Supports documents with one native <button>. Other cases are reported as skipped.
Usage: python3 order_button.py [path to conformance.json]
"""
from html.parser import HTMLParser
from pathlib import Path
import json
import sys


class Buttons(HTMLParser):
    def __init__(self):
        super().__init__()
        self.found = []
        self.open = False
        self.language = ""

    def handle_starttag(self, name, attrs):
        attrs = dict(attrs)
        if name == "html":
            self.language = (attrs.get("lang") or "").lower()
        if name == "button":
            self.open = True
            self.found.append([attrs.get("type", "submit"), ""])

    def handle_endtag(self, name):
        if name == "button":
            self.open = False

    def handle_data(self, data):
        if self.open:
            self.found[-1][1] += data


def evaluate(html, facts):
    parser = Buttons()
    parser.feed(html)
    kind, text = parser.found[0]
    effect = facts.get("effect")
    if kind != "submit" or effect in ("next-step", "not-applicable"):
        return "na"
    if effect is None:
        return "untested"
    english = parser.language in ("", "en") or parser.language.startswith("en-")
    caption = " ".join(text.lower().split()) if english else ""
    if caption in ("continue", "next"):
        return "fail"
    return "pass" if caption in ("place order", "place your order") else "review"


def main():
    default = Path(__file__).parents[2] / "generated/public/api/conformance.json"
    pack = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else default).read_text("utf-8"))
    cases = [case for case in pack if case["id"] == "describe-final-button-action"]
    assert cases, "The pack has no describe-final-button-action cases."
    matched, skipped, wrong = [], [], []
    for case in cases:
        if case["selector"] != "button" or case.get("also"):
            skipped.append(case["caseId"])
            continue
        actual = evaluate(case["html"], case["facts"])
        (matched if actual == case["expected"] else wrong).append(f"{case['caseId']} ({actual})")
    print(f"Matched {len(matched)}: {', '.join(matched)}")
    print(f"Skipped {len(skipped)}, more than one button: {', '.join(skipped) or 'none'}")
    if wrong:
        sys.exit(f"Mismatched: {', '.join(wrong)}")


if __name__ == "__main__":
    main()
