# Dataset (Person A, for the PDF)

## Source
We use Epoch AI's "Data on AI models" (retrieved December 2026 from https://epoch.ai/data/ai-models). Epoch AI is a research group that tracks the inputs behind machine learning models: who made them, when, where, how much compute and data went into training, and how they were released. The data is shared under the Creative Commons Attribution 4.0 license, which lets us use and republish it as long as we credit Epoch AI.

The download has four files. We use two of them:
- `all_ai_models.csv`: every model in the database (3,735 models, 58 columns).
- `notable_ai_models.csv`: the 1,104 models Epoch marks as notable (state of the art, highly cited, historically important, widely used or expensive to train). We only use it to flag which models are notable.

The other two files (frontier models and large scale models) are subsets of the full file, so we did not need them. The frontier flag is already a column in the full file.

## Size
- Raw: 3,735 models, 58 columns, publication dates from July 1950 to December 2026.
- Clean: 3,722 models, 15 columns, one file of about 600 KB (`data/ai_models_clean.csv`). We dropped 13 models with no publication date, since every chart is over time.

## Transformations
All cleaning is done by one Python script (`scripts/prepare_data.py`) so anyone can rerun it and get the same file.

1. **Repeated values.** When several organizations made a model, the raw data lists the country and organization type once per organization, like "China,China" or "Industry,Academia,Academia". We split these lists and keep each value once.
2. **Country groups.** So every chart can give each country one fixed color, each model gets one country group: United States, China, United Kingdom, Other countries, Multinational (organizations in more than one country, such as a US and French collaboration), or Unknown. The full list of countries is kept in a second column.
3. **Organization type.** Industry, Academia, Industry and academia (a collaboration), Other (government, research collectives and other mixes), or Unknown.
4. **Accessibility.** Epoch uses seven kinds. We grouped them into three: Open weights (unrestricted, restricted use and non commercial), API or hosted (API access, hosted access and limited access), and Unreleased. Missing values are Unknown. The original value is kept in `access_detail`.
5. **Dates.** We parsed the publication date and added a year column.
6. **Flags.** `notable` is 1 if the model is in Epoch's notable list. `frontier` is 1 if Epoch marks it as a frontier model (one of the most compute intensive models when it came out).
7. **Domain.** Some models list several domains. We keep the first one.

## Schema (clean file)
| Column | Type | Meaning |
|---|---|---|
| model | text | Model name |
| organization | text | Organization(s) that made it |
| date | date | Publication date |
| year | integer | Publication year |
| country | text | Country group (one of 6, used for color) |
| countries | text | Every country involved, separated by semicolons |
| org_type | text | Industry, Academia, Industry and academia, Other, Unknown |
| domain | text | Main domain (Language, Vision, Biology, ...) |
| compute | number | Training compute in FLOP (blank if not reported) |
| parameters | number | Number of parameters (blank if not reported) |
| cost | number | Training compute cost in 2023 US dollars (blank if not reported) |
| access | text | Open weights, API or hosted, Unreleased, Unknown |
| access_detail | text | Epoch's original accessibility value |
| notable | 0 or 1 | In Epoch's notable models list |
| frontier | 0 or 1 | Marked as a frontier model by Epoch |

## Sample rows
| model | organization | date | country | org_type | compute (FLOP) | parameters | cost (USD) | access | notable | frontier |
|---|---|---|---|---|---|---|---|---|---|---|
| Theseus | Bell Laboratories | 1950-07-02 | United States | Industry | 40 | 40 | | Unknown | 1 | 1 |
| AlexNet | University of Toronto | 2012-09-30 | Other countries (Canada) | Academia | 4.7 × 10¹⁷ | 60 million | 16 | Unknown | 1 | 1 |
| GPT-4 (Mar 2023) | OpenAI | 2023-03-15 | United States | Industry | 2.1 × 10²⁵ | 1.8 trillion | 37.3 million | API or hosted | 1 | 1 |
| DeepSeek-V3 | DeepSeek | 2024-12-24 | China | Industry | 3.3 × 10²⁴ | 671 billion | 5.4 million | Open weights | 1 | 0 |

## Gaps and limitations
- **Compute is often missing.** Training compute is reported for only 1,430 of the 3,735 models (38%). The Escalation chart only shows those 1,430. Of them, 598 are from the United States and 269 from China.
- **Cost is rare.** Training cost is reported for only 225 models, so most tooltips say "Not reported".
- **Parameters** are reported for 2,378 models. Models without them are drawn as hollow circles.
- **Accessibility** is missing for 839 models.
- **Estimates.** Many compute and cost values are Epoch's estimates, not numbers the companies published. Recent closed models in particular are estimated from outside information.
- **Coverage.** Epoch adds models it can find and document, so the database likely misses many models, especially unreleased ones and ones not published in English. Recent years may also be less complete than older ones.
- **Country grouping.** About 15% of models are "Multinational". Epoch lists Hong Kong separately from China, and we kept it that way, so Hong Kong models count as "Other countries".
