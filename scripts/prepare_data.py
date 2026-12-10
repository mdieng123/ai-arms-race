# prepare_data.py
# Cleans Epoch AI's "Data on AI models" and makes the one file every chart loads.
#
# Input:  data/raw/all_ai_models.csv, data/raw/notable_ai_models.csv  (from epoch.ai/data/ai-models)
# Output: data/ai_models_clean.csv
#
# Run from the main project folder:  python scripts/prepare_data.py

import pandas as pd

df = pd.read_csv("data/raw/all_ai_models.csv")
notable = pd.read_csv("data/raw/notable_ai_models.csv")
print("Models:", len(df))


# Some columns list the same value once per organization, like "China,China" or
# "Industry,Academia,Academia". This turns them into a list with each value once.
def unique_parts(text):
    if pd.isna(text):
        return []
    parts = []
    for part in str(text).split(","):
        part = part.strip()
        if part and part not in parts:
            parts.append(part)
    return parts


# ---- Country ----
# One group per model so every chart can use one fixed color per country.
def get_country_group(text):
    parts = unique_parts(text)
    if len(parts) == 0:
        return "Unknown"
    if len(parts) > 1:
        return "Multinational"  # made by organizations in more than one country
    if parts[0] == "United States of America":
        return "United States"
    if parts[0] in ["China", "United Kingdom"]:
        return parts[0]
    return "Other countries"


# ---- Organization type ----
def get_org_type(text):
    parts = set(unique_parts(text))
    if len(parts) == 0:
        return "Unknown"
    if parts == {"Industry"}:
        return "Industry"
    if parts == {"Academia"}:
        return "Academia"
    if parts == {"Industry", "Academia"}:
        return "Industry and academia"
    return "Other"  # government, research collectives and other mixes


# ---- Accessibility ----
# Epoch has 7 kinds. We group them into 3 (plus Unknown).
def get_access(text):
    if pd.isna(text):
        return "Unknown"
    if text.startswith("Open weights"):
        return "Open weights"
    if text == "Unreleased":
        return "Unreleased"
    return "API or hosted"  # API access, Hosted access (no API), Limited access


dates = pd.to_datetime(df["Publication date"], errors="coerce")

clean = pd.DataFrame({
    "model": df["Model"],
    "organization": df["Organization"],
    "date": dates.dt.strftime("%Y-%m-%d"),
    "year": dates.dt.year,
    "country": df["Country (of organization)"].apply(get_country_group),
    "countries": df["Country (of organization)"].apply(lambda t: "; ".join(unique_parts(t))),
    "org_type": df["Organization categorization"].apply(get_org_type),
    "domain": df["Domain"].apply(lambda t: unique_parts(t)[0] if unique_parts(t) else "Unknown"),
    "compute": df["Training compute (FLOP)"],
    "parameters": df["Parameters"],
    "cost": df["Training compute cost (2023 USD)"],
    "access": df["Model accessibility"].apply(get_access),
    "access_detail": df["Model accessibility"].fillna("Unknown"),
    "notable": df["Model"].isin(notable["Model"]).astype(int),
    "frontier": (df["Frontier model"] == True).astype(int),
})

# Drop the few models with no publication date, since every chart is over time
clean = clean[clean["date"].notna()].copy()
clean["year"] = clean["year"].astype(int)
clean = clean.sort_values("date")

clean.to_csv("data/ai_models_clean.csv", index=False)


# ---- Check the results ----
print("Rows written:", len(clean), "(dropped", len(df) - len(clean), "with no date)")
print("Years:", clean["year"].min(), "to", clean["year"].max())
print("With compute:", clean["compute"].notna().sum(), " with parameters:", clean["parameters"].notna().sum(),
      " with cost:", clean["cost"].notna().sum())
print("Notable:", clean["notable"].sum(), " Frontier:", clean["frontier"].sum())
for col in ["country", "org_type", "access"]:
    print(clean[col].value_counts().to_string(), "\n")
