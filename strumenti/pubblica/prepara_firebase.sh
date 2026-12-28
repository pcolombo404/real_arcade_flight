#!/usr/bin/env bash
# Da lanciare UNA volta in Google Cloud Shell (dal browser), con l'account che gestisce Firebase.
# Permette al ramo main di questa repo GitHub di pubblicare su Firebase Hosting, senza chiavi da scaricare.
# Si può rilanciare: quello che c'è già resta com'è. Non tocca regole, funzioni, dati o siti esistenti.
set -euo pipefail

P=youandme-b3b4c
SITO=tuijo-gioco
REPO_ID=1515647293            # pcolombo404/real_arcade_flight: l'id resta lo stesso anche se la repo cambia nome
POOL=github-gioco
PROV=github
SA=pubblica-gioco@$P.iam.gserviceaccount.com

echo "1/5 Controllo l'accesso al progetto $P"
NUM=$(gcloud projects describe "$P" --format='value(projectNumber)')

echo "2/5 Accendo i servizi che servono"
gcloud services enable firebasehosting.googleapis.com iam.googleapis.com iamcredentials.googleapis.com \
  sts.googleapis.com cloudresourcemanager.googleapis.com serviceusage.googleapis.com --project "$P" --quiet

echo "3/5 Controllo il sito $SITO"
api() {
  curl -sS -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "x-goog-user-project: $P" \
    -H 'Content-Type: application/json' "$@"
}
BASE=https://firebasehosting.googleapis.com/v1beta1/projects/$P/sites
COD=$(api -o /dev/null -w '%{http_code}' "$BASE/$SITO")
if [ "$COD" = 200 ]; then
  echo "    c'è già"
elif [ "$COD" = 404 ]; then
  echo "    non c'è: lo creo"
  api --fail-with-body -X POST -d '{}' "$BASE?siteId=$SITO"
else
  echo "    Firebase ha risposto $COD: mi fermo."; api "$BASE/$SITO"; exit 1
fi
echo "    domini collegati al sito:"
api "$BASE/$SITO/customDomains" | grep -oE '"name": *"[^"]*"' | sed 's/.*customDomains\//      /; s/"$//' || echo "      nessuno"

echo "4/5 Creo l'account che pubblica"
gcloud iam service-accounts describe "$SA" --project "$P" >/dev/null 2>&1 ||
  gcloud iam service-accounts create pubblica-gioco --project "$P" --display-name "Pubblica il gioco da GitHub"
riprova() { for i in 1 2 3 4 5 6; do "$@" >/dev/null && return 0; sleep 10; done; return 1; }
for R in roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer roles/serviceusage.apiKeysViewer; do
  riprova gcloud projects add-iam-policy-binding "$P" --member "serviceAccount:$SA" --role "$R" --condition None --quiet
done

echo "5/5 Collego la repo GitHub (solo il ramo main)"
gcloud iam workload-identity-pools describe "$POOL" --location global --project "$P" >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create "$POOL" --location global --project "$P" --display-name "GitHub gioco"
riprova gcloud iam workload-identity-pools describe "$POOL" --location global --project "$P"
gcloud iam workload-identity-pools providers describe "$PROV" --workload-identity-pool "$POOL" --location global --project "$P" >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools providers create-oidc "$PROV" --workload-identity-pool "$POOL" \
    --location global --project "$P" --issuer-uri https://token.actions.githubusercontent.com \
    --attribute-mapping 'google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' \
    --attribute-condition "assertion.repository_id=='$REPO_ID' && assertion.ref=='refs/heads/main'"
riprova gcloud iam service-accounts add-iam-policy-binding "$SA" --project "$P" --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/$NUM/locations/global/workloadIdentityPools/$POOL/attribute.repository_id/$REPO_ID" \
  --condition None --quiet

echo
echo "FATTO. Manda a Claude questa riga (non è un segreto):"
echo "numero progetto: $NUM"
