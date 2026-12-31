#!/usr/bin/env python3
"""Send en oppgave til Gemini og skriv ut svaret.

    python3 verktoy/gemini.py "Lag fem oppgaver om brøk for 8. trinn"
    python3 verktoy/gemini.py --fil src/artikler/navn.md "Lag et kort sammendrag"
    python3 verktoy/gemini.py --ut utkast.md "Skriv et utkast om vulkaner"

Nøkkelen ligger i skymiljøet «Erik» og legges på automatisk underveis.
Den skal aldri stå i denne filen. Send aldri elevopplysninger.
"""
import argparse
import json
import sys
import urllib.error
import urllib.request

ADRESSE = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent"


RESERVE = "gemini-flash-lite-latest"


def spor(modell, tekst, frist):
    """Returnerer (svar, None), eller (None, årsak) når modellen er opptatt."""
    foresporsel = urllib.request.Request(
        ADRESSE.format(modell),
        data=json.dumps({"contents": [{"parts": [{"text": tekst}]}]}).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(foresporsel, timeout=frist) as svar:
            return json.load(svar), None
    except urllib.error.HTTPError as feil:
        if feil.code in (500, 503, 504):
            return None, f"opptatt ({feil.code})"
        sys.exit(f"Gemini svarte med feil {feil.code}: {feil.read().decode(errors='replace')[:800]}")
    except TimeoutError:
        return None, f"svarte ikke innen {frist} sekunder"
    except OSError as feil:
        sys.exit(f"Fikk ikke kontakt med Gemini: {feil}")


def main():
    p = argparse.ArgumentParser(description="Send en oppgave til Gemini.")
    p.add_argument("oppgave")
    p.add_argument("--fil", action="append", default=[], help="tekstfil som legges ved (kan gjentas)")
    p.add_argument("--ut", help="lagre svaret i denne filen i stedet for å vise det")
    p.add_argument("--modell", default="gemini-flash-latest")
    p.add_argument("--frist", type=int, default=45, help="sekunder å vente før reservemodellen prøves")
    a = p.parse_args()

    deler = [a.oppgave]
    for navn in a.fil:
        with open(navn, encoding="utf-8") as f:
            deler.append(f"--- {navn} ---\n{f.read()}")
    tekst = "\n\n".join(deler)
    data, arsak = spor(a.modell, tekst, a.frist)
    if arsak and a.modell != RESERVE:
        print(f"{a.modell}: {arsak}. Bruker den lettere modellen {RESERVE}.", file=sys.stderr)
        data, arsak = spor(RESERVE, tekst, a.frist)
    if arsak:
        sys.exit(f"Gemini er {arsak}. Prøv igjen senere." if arsak.startswith("opptatt") else f"Gemini {arsak}. Prøv igjen senere.")

    kandidat = (data.get("candidates") or [{}])[0]
    biter = kandidat.get("content", {}).get("parts", [])
    svar = "".join(b.get("text", "") for b in biter if not b.get("thought")).strip()
    if not svar:
        sys.exit(f"Gemini ga ikke noe svar: {json.dumps(data, ensure_ascii=False)[:800]}")
    if a.ut:
        with open(a.ut, "w", encoding="utf-8") as f:
            f.write(svar + "\n")
        print(f"Lagret i {a.ut}")
    else:
        print(svar)
    if kandidat.get("finishReason") != "STOP":
        print(f"Advarsel: svaret kan være ufullstendig ({kandidat.get('finishReason')}).", file=sys.stderr)
    print(f"[{data.get('modelVersion', a.modell)}, {data.get('usageMetadata', {}).get('totalTokenCount', '?')} tokens]", file=sys.stderr)


if __name__ == "__main__":
    main()
