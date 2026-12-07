---
title: "Reanalyzing My Genome with DRAGEN 4.6"
subtitle: "It's that time of the year again, where I reanalyze my genome with the newest version of DRAGEN."
summary: "I reran my genome through DRAGEN 4.6 with every caller turned on and found some interesting variants."
authors: []
tags: ["genomics", "type-1-diabetes", "dragen", "bioinformatics"]
categories: []
date: 2026-12-02
lastmod: 2026-12-02
featured: false
draft: false

image:
  caption: ""
  focal_point: ""
  preview_only: false

projects: []
---

# ⚡ TL;DR
Reanalyzed my genome with the latest and greatest version of DRAGEN (as of this writing that's [DRAGEN 4.6](https://developer.illumina.com/news-updates/dragen-v4-6-a-decade-of-genomic-software-innovation-now-available-where-your-data-lives)). 
The HLA calls and T1D variants from last time held up, as well as a couple new interesting insights related to drug metabolization and GLP-1 drugs.

# 🎯 The Goal

This is not the first time I have dove into my own genome:

| Post | DRAGEN | What I did |
|---|---|---|
| [My T1D Variants](/post/my-t1d-variants/) (2022) | n/a | Searched my VCF for 7 T1D variants |
| [HLA](/post/hla/) (2023) | 4.2 | HLA typing, and a confusing DRB1 result |
| [T1D Genomic Analysis Report](/post/t1d-genome-analysis-report/) (Jan 2026) | 4.4 | HLA + 25 GWAS variants + a report |
| This post | 4.6 | Everything turned on, compared against 4.4 |

The underlying reads are the same, but the software that looks for variants is now DRAGEN 4.6. With every new version of DRAGEN the accuracy gets better and the insights more interesting.

This time I wanted to learn:

1. Do any of my previous conclusions change?
2. Are there any new interesting insights that I have access to, that I didn't have before?

> Note: I help work on DRAGEN, so I am extremely biased on how awesome I think it is. Opinions here are my own.

---

# 🆕 What's Different This Time

1. **An updated pangenome reference** - Usually when doing genomic analysis we compare a patient's genome to a "reference" genome. This reference tends to be biased to a particular population. A pangenome reference attempts to lean into the genetic diversity that already exists in the world when comparing one person's genome against a reference.
2. **More callers turned on** - Last time I ran the main callers plus HLA. This time I added the specialized ones too, including targeted callers and pharmacogenomics.

The run itself took 1 hour 20 minutes on an AWS F2 instance, starting from a 67 GB BAM and realigning everything to hg38.
For some extra context that 67 GB BAM represents all the A's, G's, T's, and C's that make me, me.

```bash
dragen \
  --bam-input <my>.bam \
  --ref-dir <hg38 pangenome reference> \
  --output-directory output --output-file-prefix <output prefix> \
  --sample-sex male \
  --enable-map-align true --enable-map-align-output true --output-format CRAM \
  --enable-sort true --enable-duplicate-marking true \
  --enable-variant-caller true --vc-emit-ref-confidence GVCF --vc-enable-vcf-output true \
  --enable-sv true \
  --enable-cnv true --cnv-enable-self-normalization true \
  --repeat-genotype-enable true \
  --enable-hla true \
  --enable-targeted true --enable-star-allele true --enable-pgx true \
  --enable-mrjd true --mrjd-enable-high-sensitivity-mode true \
  --enable-variant-annotation true --variant-annotation-assembly GRCh38 \
  --variant-annotation-data <annotation data>
```

---

# 📊 Results

## HLA: the January result holds

HLA genes are how your immune system identifies self. This often goes sideways in autoimmune diseases, and HLA genes are some of the most unique genes in the human genome. 

My result from January still holds, my HLA Type is still DR4/DR13 and the same 25 T1D variants came back the same.

So now let's get to some of the more interesting stuff in this round.

## A GLP-1 surprise

GLP-1 drugs like Ozempic and Mounjaro are in the zeitgeist right now for weight loss, but something you might not know is that they are showing some very positive effects for people with Type 1 Diabetes in regard to insulin sensitivity.

As GLP-1s become more and more common for people with Type 1, I thought it might be useful to see if I have any variants that might interact with them.

It turns out, I do!

I carry one copy of a variant in a gene called **ARRB1** (Thr370Met, rs140226575).

**What the gene does.** ARRB1 makes beta-arrestin 1, a protein that helps dial back the GLP-1 receptor after a GLP-1 drug binds to it. A variant here can change how long that signal stays active.

**What a study found.** A [2023 study](https://doi.org/10.1016/S2213-8587(22)00340-0) (Dawed et al., Lancet Diabetes & Endocrinology) looked at 4,571 people with Type 2 Diabetes starting a GLP-1 drug. HbA1c is reported as a percentage that reflects average blood glucose over 3 months (for example, 8.0% down to 7.0%). GLP-1 drugs typically drop it by about 1 percentage point, and people carrying this variant saw an extra 0.25 percentage point drop per copy.

<div class="gx-widget" id="gx-hba1c"></div>

**Who carries it.** This part is interesting:

| Population | Share of gene copies with the variant |
|---|---|
| Admixed American | 5.9% |
| African | 0.24% |
| European (non-Finnish) | 0.02% |
| East Asian, South Asian | ~0% |

<div class="gx-widget" id="gx-carriers"></div>

This variant is rare in most of the world but more common in people with Indigenous American ancestry, including Hispanic and Latino populations. It is also another reminder that drug-response research done mostly in European populations can completely miss variants like this one. Another reason I am proud to have [participated in a few clinical trials](/post/clinical-trial-1/).

**Disclaimer Alert.** It is only one study, in Type 2 Diabetes (where much of the effect is tied to insulin secretion). I have Type 1 Diabetes, so it may not work the same way for me. Still worth keeping an eye on.

## Pharmacogenomics

This is all new to me and covers how I might metabolize certain drugs based on my genes.

The liver is what breaks down and metabolizes drugs. Your genes can affect how quickly certain drugs are broken down.

One gene in this area stood out: **CYP2B6**.

**My result.** I am a "poor metabolizer" for CYP2B6. 

**What that means.** Drugs that this enzyme breaks down may stick around in my body longer than expected, so a standard dose could act like a bigger one.

<div class="gx-widget" id="gx-metab"></div>

**Which drugs.** Clinical guidelines flag drugs like sertraline (an antidepressant) and efavirenz (an HIV medication) for CYP2B6 poor metabolizers. The same enzyme also processes methadone, ketamine, and bupropion. In bupropion's case it helps activate the drug, so a slower enzyme can work in the opposite direction, though clinical evidence on dosing changes is still mixed.

<link rel="stylesheet" href="widgets.css">
<script src="widgets.js" defer></script>

It is super interesting that this drug response information exists in my genome, yet that is rarely a part of the prescribing discussion. It is actually exciting to think that as we move closer to personalized medicine and genomics becoming more standard, this kind of data can help doctors make more informed decisions in the future.

---

# 📝 Notes

- **Not medical advice.** This is a personal experiment.
- **What's next.** Run it again on the next version of DRAGEN when it comes out.
- **Use of AI.** I used Claude Code to help run this analysis and edit this post.
