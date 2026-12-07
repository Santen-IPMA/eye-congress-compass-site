// Industry registration fees. Updated weekly by scripts/update-fees.mjs; safe to edit by hand.
// tiers: amount applies until "until" (inclusive); the last tier has no "until".
// edition: the meeting year the prices belong to. If it is not the 2027 meeting, the prices are last year's, shown for reference.
// kind: "industry" = a rate for company staff; "general" = no industry rate listed, so the closest general rate is shown.
window.FEE_DATA = {
  "lastRun": "2026-11-30",
  "fx": {
    "base": "EUR",
    "date": "2026-11-30",
    "rates": {
      "EUR": 1,
      "AUD": 0.606833,
      "BRL": 0.165117,
      "CAD": 0.642921,
      "CHF": 1.092538,
      "CNY": 0.137984,
      "CZK": 0.040968,
      "DKK": 0.133804,
      "GBP": 1.197748,
      "HKD": 0.117198,
      "HUF": 0.002705,
      "IDR": 0.00005,
      "ILS": 0.277246,
      "INR": 0.009944,
      "ISK": 0.007289,
      "JPY": 0.00575,
      "KRW": 0.00069,
      "MXN": 0.046599,
      "MYR": 0.222529,
      "NOK": 0.09334,
      "NZD": 0.498256,
      "PHP": 0.014399,
      "PLN": 0.223514,
      "RON": 0.187108,
      "SEK": 0.089031,
      "SGD": 0.710682,
      "THB": 0.027082,
      "TRY": 0.018065,
      "USD": 0.917936,
      "ZAR": 0.052601
    }
  },
  "fees": {
    "escrs-2027": {
      "edition": 2026,
      "kind": "industry",
      "category": "Corporate",
      "currency": "EUR",
      "vat": "Excl. VAT",
      "tiers": [
        {
          "label": "Early",
          "until": "2026-06-24",
          "amount": 1340
        },
        {
          "label": "Regular",
          "until": "2026-09-08",
          "amount": 1810
        },
        {
          "label": "Late & onsite",
          "amount": 2025
        }
      ],
      "note": "For company staff with no booth. Staff of exhibiting or sponsoring companies register through their company. 2027 fees not published yet.",
      "url": "https://congress.2026.escrs.org/registrations/",
      "checked": "2026-11-13",
      "hash": "d80ecaa688feb24d"
    },
    "euretina-2027": {
      "edition": 2026,
      "kind": "industry",
      "category": "Corporate",
      "currency": "EUR",
      "vat": "Excl. VAT",
      "tiers": [
        {
          "label": "Early",
          "until": "2026-07-30",
          "amount": 1200
        },
        {
          "label": "Late",
          "until": "2026-09-30",
          "amount": 1400
        },
        {
          "label": "Onsite",
          "amount": 1600
        }
      ],
      "note": "Vienna 2026 rates; 2027 fees not published yet.",
      "url": "https://euretina.org/vienna-2026/general/",
      "checked": "2026-11-13",
      "hash": "ae7820d4081fa2f3"
    },
    "apao-2027": {
      "edition": 2027,
      "kind": "industry",
      "category": "Trade delegate",
      "currency": "USD",
      "vat": "",
      "tiers": [
        {
          "label": "Early bird",
          "until": "2026-10-12",
          "amount": 450
        },
        {
          "label": "Advance",
          "until": "2027-02-25",
          "amount": 500
        },
        {
          "label": "Standard",
          "amount": 600
        }
      ],
      "note": "Trade delegate badges are bought through the Exhibitor Center.",
      "url": "https://2027.apaophth.org/?p=58",
      "checked": "2026-11-13",
      "hash": "14a9846d2fada915",
      "pageChanged": "2026-11-23"
    },
    "wgc-2027": {
      "edition": 2027,
      "kind": "general",
      "category": "Non-member",
      "currency": "USD",
      "vat": "No VAT",
      "tiers": [
        {
          "label": "Early bird",
          "until": "2027-01-18",
          "amount": 750
        },
        {
          "label": "Regular",
          "until": "2027-03-15",
          "amount": 875
        },
        {
          "label": "Late",
          "amount": 995
        }
      ],
      "note": "No industry category listed. Ask the congress registration team (MCI) how company staff register.",
      "url": "https://worldglaucomacongress.org/registration/",
      "checked": "2026-11-13",
      "hash": "46b8e5add2470de1"
    },
    "aao-2027": {
      "edition": 2026,
      "kind": "industry",
      "category": "Commercial representative",
      "currency": "USD",
      "vat": "",
      "tiers": [
        {
          "label": "Onsite",
          "amount": 2225
        }
      ],
      "note": "2026 onsite rate (earlier tiers no longer shown); Subspecialty Day is $800 per day extra. For staff of non-exhibiting companies; exhibitor staff register as exhibitor representatives. 2027 fees not published yet.",
      "url": "https://www.aao.org/annual-meeting/registration",
      "checked": "2026-11-18",
      "hash": "2b79ba92202166f2"
    },
    "arvo-2027": {
      "edition": 2026,
      "kind": "general",
      "category": "Non-member",
      "currency": "USD",
      "vat": "",
      "tiers": [
        {
          "label": "Early",
          "until": "2026-03-11",
          "amount": 670
        },
        {
          "label": "Standard",
          "until": "2026-04-24",
          "amount": 830
        },
        {
          "label": "Late",
          "amount": 885
        }
      ],
      "note": "ARVO has no industry category; company staff who are not exhibiting use the non-member rate. 2027 fees not published yet.",
      "url": "https://www.arvo.org/annual-meeting/",
      "checked": "2026-11-18"
    },
    "ispor-2027": {
      "edition": 2027,
      "kind": "industry",
      "category": "Standard (non-member)",
      "currency": "USD",
      "vat": "",
      "tiers": [
        {
          "label": "Locked 2026 rate",
          "until": "2027-01-07",
          "amount": 1730
        }
      ],
      "note": "Standard is the rate for industry. Members pay $1,385. Rates after 7 Jan not published yet (ISPOR 2026 went up to $2,035 for non-members).",
      "url": "https://www.ispor.org/conferences-education/conferences/upcoming-conferences/ispor-2027/about/registration-information",
      "checked": "2026-11-13",
      "hash": "835695469c82bf5b"
    },
    "epa-eu-2027": {
      "edition": 2027,
      "kind": "industry",
      "category": "Pharma / Biotech (full app access)",
      "currency": "EUR",
      "vat": "Excl. tax",
      "tiers": [
        {
          "label": "Early discount",
          "until": "2026-12-04",
          "amount": 1100
        },
        {
          "label": "Standard",
          "amount": 1895
        }
      ],
      "note": "Limited-app pharma pass is €800 to 4 Dec, then €1,595. Groups of 3+ get a further discount. HTA, payer and patient-group delegates attend free on approval.",
      "url": "https://secure.terrapinn.com/V5/step1.aspx?E=11119",
      "checked": "2026-11-18",
      "hash": "6d1f1bcd8e02f3a3"
    },
    "dia-eu-2027": {
      "edition": 2027,
      "kind": "industry",
      "category": "Industry, non-member (conference only)",
      "currency": "EUR",
      "vat": "Excl. VAT",
      "tiers": [
        {
          "label": "Early bird",
          "until": "2026-11-12",
          "amount": 2750
        },
        {
          "label": "Advanced",
          "until": "2027-01-14",
          "amount": 3000
        },
        {
          "label": "Standard",
          "amount": 3410
        }
      ],
      "note": "DIA members pay €250–260 less. The package with the networking evening costs €200 more. Member/non-member columns are not labelled on the page; this reading follows DIA's note that members pay less.",
      "url": "https://www.diaglobal.org/en/flagship/dia-europe-2027/about/register",
      "checked": "2026-11-16",
      "hash": "387ba542b2898183"
    },
    "dggoe-2027": {
      "edition": 2027,
      "kind": "general",
      "category": "Non-member",
      "currency": "EUR",
      "vat": "Incl. 19% VAT",
      "tiers": [
        {
          "label": "Early bird (from 4 Jan)",
          "until": "2027-01-15",
          "amount": 375
        },
        {
          "label": "Late",
          "until": "2027-03-01",
          "amount": 460
        },
        {
          "label": "On site",
          "amount": 575
        }
      ],
      "note": "No industry category. Members pay €185 / €230 / €290. Conference dinner €50–70 extra.",
      "url": "https://dggoe.de/files/konferenzen/2027_en.html",
      "checked": "2026-11-16",
      "hash": "8cc8a5cfc7ecdb3c"
    },
    "access-eu-2027": {
      "edition": 2027,
      "kind": "general",
      "category": "Main programme",
      "currency": "EUR",
      "vat": "",
      "tiers": [
        {
          "label": "Super early bird",
          "until": "2027-03-31",
          "amount": 1300
        },
        {
          "label": "Later rate",
          "amount": 1700
        }
      ],
      "note": "One rate for all delegates. With the pre-forum course: €1,550, later €1,950. Groups of 3–5 get 20% off, 6+ get 30%. The page does not label the €1,700 rate or say whether VAT applies.",
      "url": "https://theaccessforum.org/forums/access-forum-eu-27/",
      "checked": "2026-11-17",
      "hash": "744e12090d0d0afd"
    },
    "dia-japan-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "2027 meeting not announced yet.",
      "url": "https://diaglobal.org/en/conference-listing/annual-meetings",
      "checked": "2026-11-17",
      "hash": "ca3be1cf524198e3"
    },
    "ehfg-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "2027 registration not open yet.",
      "url": "https://www.ehfg.org",
      "checked": "2026-11-16",
      "hash": "e3b0c44298fc1c14"
    },
    "ispor-eu-2027": {
      "edition": 2026,
      "kind": "industry",
      "category": "Standard (non-member)",
      "currency": "USD",
      "vat": "Excl. 20% VAT",
      "tiers": [
        {
          "label": "Standard",
          "amount": 1990
        }
      ],
      "note": "Vienna 2026 rate; members paid $1,595. 2027 fees not published yet.",
      "url": "https://www.ispor.org/conferences-education/conferences/past-conferences/ispor-europe-2026",
      "checked": "2026-11-18",
      "hash": "e3b0c44298fc1c14"
    },
    "htai-2027": {
      "edition": 2026,
      "kind": "industry",
      "category": "For-profit, non-member",
      "currency": "USD",
      "vat": "Incl. 20% VAT",
      "tiers": [
        {
          "label": "Early bird",
          "until": "2026-03-26",
          "amount": 1930.8
        },
        {
          "label": "Regular",
          "until": "2026-05-28",
          "amount": 2266.56
        },
        {
          "label": "Last minute",
          "amount": 2669.47
        }
      ],
      "note": "Istanbul 2026 rates (2027 not published yet; registration usually opens in February). HTAi members pay $252 less ($1,678.80 / $2,014.56 / $2,417.47). Prices include Turkish VAT; a 3.3% card fee is added.",
      "url": "https://htai.eventsair.com/htai-2026-istanbul-annual-meeting/annual-meeting-registration",
      "checked": "2026-11-18",
      "hash": "1d694dd298e3242d"
    },
    "escrs-winter-2027": {
      "edition": 2026,
      "kind": "industry",
      "category": "Corporate",
      "currency": "EUR",
      "vat": "Excl. VAT",
      "tiers": [
        {
          "label": "Early bird",
          "until": "2026-02-04",
          "amount": 535
        },
        {
          "label": "Regular",
          "amount": 645
        }
      ],
      "note": "Helsinki 2026 rates; Cairo 2027 registration opens December 2026. Staff of exhibiting companies register through their company.",
      "url": "https://wintermeeting.2026.escrs.org/?p=828",
      "checked": "2026-11-13",
      "hash": "e3d85774cb47ce76"
    },
    "euretina-ird-2027": {
      "edition": 2026,
      "kind": "industry",
      "category": "Corporate",
      "currency": "EUR",
      "vat": "Excl. 20% VAT",
      "tiers": [
        {
          "label": "In person",
          "amount": 750
        }
      ],
      "note": "Rate from the 2026 Special Focus Meeting (AI in Retina, London). The 2027 meeting's fees are not published yet.",
      "url": "https://euretina.org/sfm-2026/registration/",
      "checked": "2026-11-13",
      "hash": "3822914d30f9a863"
    },
    "dog-2027": {
      "edition": 2026,
      "kind": "general",
      "category": "Non-member consultant",
      "currency": "EUR",
      "vat": "",
      "tiers": [
        {
          "label": "Early",
          "until": "2026-07-20",
          "amount": 550
        },
        {
          "label": "Normal",
          "until": "2026-09-23",
          "amount": 590
        },
        {
          "label": "Onsite",
          "amount": 640
        }
      ],
      "note": "DOG lists no industry category. Berlin 2026 rates; 2027 fees not published yet.",
      "url": "https://en.dog-kongress.de/registrierung/registration-fees/",
      "checked": "2026-11-13",
      "hash": "f8bbe5fd4a68d7ef",
      "pageChanged": "2026-11-23"
    },
    "rcophth-2027": {
      "edition": 2024,
      "kind": "industry",
      "category": "Delegates from commercial companies (4 days)",
      "currency": "GBP",
      "vat": "",
      "tiers": [
        {
          "label": "Early bird",
          "amount": 1180
        },
        {
          "label": "Regular",
          "amount": 1360
        },
        {
          "label": "Onsite",
          "amount": 1460
        }
      ],
      "note": "Latest fee table found is for 2024 (the College has since removed that PDF). Priced per day: £295 / £340 / £390 for one day. 2027 registration not open yet (2024 opened mid-January).",
      "url": "https://www.rcophth.ac.uk/events-courses/annual-congress/",
      "checked": "2026-11-18",
      "hash": "a23359f39ce19efa"
    },
    "eaaci-2027": {
      "edition": 2026,
      "kind": "general",
      "category": "Non-member",
      "currency": "EUR",
      "vat": "",
      "tiers": [
        {
          "label": "Extra early",
          "until": "2025-12-16",
          "amount": 850
        },
        {
          "label": "Early",
          "until": "2026-01-29",
          "amount": 980
        },
        {
          "label": "Standard",
          "until": "2026-04-16",
          "amount": 1080
        },
        {
          "label": "Late",
          "until": "2026-05-29",
          "amount": 1180
        },
        {
          "label": "Onsite",
          "amount": 1280
        }
      ],
      "note": "EAACI lists no industry category. Istanbul 2026 rates; 2027 fees not published yet.",
      "url": "https://eaaci.org/events_congress/eaaci-congress-2026/registration/",
      "checked": "2026-11-13",
      "hash": "ceee7003707ed01b"
    },
    "aapos-2027": {
      "edition": 2027,
      "kind": "general",
      "category": "Non-physician (no CME)",
      "currency": "USD",
      "vat": "",
      "tiers": [
        {
          "label": "Early",
          "until": "2027-01-14",
          "amount": 575
        },
        {
          "label": "Regular",
          "until": "2027-02-19",
          "amount": 650
        },
        {
          "label": "Late & onsite",
          "amount": 725
        }
      ],
      "note": "AAPOS lists no industry category. Non-member physicians pay $900 / $1,000 / $1,100.",
      "url": "https://www.aapos.org/education-and-events/annual-meeting2027/annual-meeting-fees2026979",
      "checked": "2026-11-18",
      "hash": "472df39a5a3d7a17",
      "pageChanged": "2026-11-30"
    },
    "ags-2027": {
      "edition": 2027,
      "kind": "general",
      "category": "Non-member",
      "currency": "USD",
      "vat": "",
      "tiers": [
        {
          "label": "Pre-registration",
          "until": "2027-01-29",
          "amount": 850
        },
        {
          "label": "Onsite",
          "amount": 950
        }
      ],
      "note": "No separate rate for non-exhibiting industry. Exhibitors can buy extra badges at $575.",
      "url": "https://higherlogicdownload.s3.amazonaws.com/AMERICANGLAUCOMASOCIETY/9f15f56c-64ed-4e90-ab3e-9bc3fb0c245e/UploadedImages/2027_AM/AGS_2027_Prospectus_Web.pdf",
      "checked": "2026-11-13",
      "hash": "a4b383bdffd3c855"
    },
    "seo-2027": {
      "edition": 2025,
      "kind": "general",
      "category": "Non-member (No socio)",
      "currency": "EUR",
      "vat": "",
      "tiers": [
        {
          "label": "Full congress",
          "amount": 520
        }
      ],
      "note": "SEO lists no industry category. Latest public fee table is for 2025 (Santiago de Compostela); the 2026 page needs a member login.",
      "url": "https://www.oftalmoseo.com/wp-content/uploads/2025/09/11-Informacion-interes-general.pdf",
      "checked": "2026-11-18"
    },
    "sfo-2027": {
      "edition": 2026,
      "kind": "general",
      "category": "Senior",
      "currency": "EUR",
      "vat": "",
      "tiers": [
        {
          "label": "Before 1 March",
          "until": "2026-03-01",
          "amount": 400
        }
      ],
      "note": "From a third-party listing of the 2026 congress; SFO's own site no longer shows the fees and lists no industry rate. 2027 fees not published yet.",
      "url": "https://www.lonasante.com/?p=1875",
      "checked": "2026-11-18",
      "hash": "589bd91ca72b0228",
      "pageChanged": "2026-11-23"
    },
    "apacrs-2027": {
      "edition": 2023,
      "kind": "general",
      "category": "Non-member full delegate",
      "currency": "USD",
      "vat": "Incl. GST",
      "tiers": [
        {
          "label": "1st early bird",
          "amount": 490
        },
        {
          "label": "2nd early bird",
          "amount": 590
        },
        {
          "label": "Standard",
          "amount": 690
        }
      ],
      "note": "Latest fee table found is for 2023 (Singapore); no industry category listed.",
      "url": "https://apacrs.org/registration-2023.asp",
      "checked": "2026-11-18",
      "hash": "18913f35436bf911"
    },
    "eumys-2027": {
      "edition": 2027,
      "kind": "industry",
      "category": "Non-partner industry",
      "currency": "EUR",
      "vat": "Incl. VAT",
      "tiers": [
        {
          "label": "Single rate",
          "amount": 1200
        }
      ],
      "note": "Members pay €320 early (until 9 Mar 2027), €380 late, €420 on site. Registration needs free EuMyS membership.",
      "url": "https://www.eumys.com/congress/registration",
      "checked": "2026-11-16",
      "hash": "8f1eb6cad1d637ca"
    },
    "eudec-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "Fees not on the site yet.",
      "url": "https://www.dryeye-society.com/eudec-2027",
      "checked": "2026-11-18",
      "hash": "e3b0c44298fc1c14"
    },
    "eucornea-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "Registration opening soon; fees not published.",
      "url": "https://eucornea.org/budapest-2027-general-information/",
      "checked": "2026-11-18",
      "hash": "bacc3b061af91066",
      "pageChanged": "2026-11-30"
    },
    "bcla-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "GBP",
      "vat": "",
      "tiers": [],
      "note": "Fees not published yet; they will be in GBP. Online registration closes 17 June 2027.",
      "url": "https://www.bcla.org.uk/Public/Public/Events/2027-Conference/BCLA-2027-Save-the-Date.aspx",
      "checked": "2026-11-18",
      "hash": "e3b0c44298fc1c14"
    },
    "epos-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "Fees not published yet.",
      "url": "https://epos.wildapricot.org/Future-Meetings",
      "checked": "2026-11-17",
      "hash": "e3b0c44298fc1c14"
    },
    "ob-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "Fees not published yet.",
      "url": "https://ophthalmologia.be/x.php?top=3",
      "checked": "2026-11-17",
      "hash": "e3b0c44298fc1c14"
    },
    "spo-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "2027 congress not announced yet.",
      "url": "https://spoftalmologia.pt",
      "checked": "2026-11-17",
      "hash": "e3b0c44298fc1c14"
    },
    "ihea-2027": {
      "edition": 2027,
      "kind": "general",
      "category": "Non-member, high-income country",
      "currency": "USD",
      "vat": "",
      "tiers": [
        {
          "label": "Early bird",
          "amount": 1100
        },
        {
          "label": "Regular",
          "amount": 1300
        }
      ],
      "note": "No industry category. Registration opens late February 2027; early-bird end date not given yet.",
      "url": "https://www.healtheconomics.org/congress/",
      "checked": "2026-11-17"
    },
    "soe-2027": {
      "edition": 2027,
      "kind": "industry",
      "category": "Corporate (incl. senior executives)",
      "currency": "EUR",
      "vat": "Excl. 24% VAT",
      "tiers": [
        {
          "label": "Early bird",
          "until": "2027-03-23",
          "amount": 945
        },
        {
          "label": "Standard",
          "until": "2027-05-04",
          "amount": 1100
        },
        {
          "label": "Late",
          "amount": 1400
        }
      ],
      "note": "For staff of non-exhibiting companies; exhibitor staff register through their company. HR/admin corporate staff pay €740 / €815 / €900. Ophthalmologists pay €650 / €760 / €880.",
      "url": "https://soe2027.soevision.org/registration",
      "checked": "2026-11-18",
      "hash": "cbbbc221f8c6bcdd"
    },
    "ascrs-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "Industry representative",
      "currency": "USD",
      "vat": "",
      "tiers": [],
      "note": "2027 registration not open yet (fees page is offline). ASCRS has an Industry Representative category for non-exhibiting company staff.",
      "url": "https://www.ascrs.org/Meetings/Next-Year",
      "checked": "2026-11-18",
      "hash": "c4e996f00ef2db46"
    },
    "jos-2027": {
      "edition": 2024,
      "kind": "industry",
      "category": "Non-member (physicians, companies)",
      "currency": "JPY",
      "vat": "",
      "tiers": [
        {
          "label": "Pre-registration",
          "amount": 15000
        },
        {
          "label": "Late",
          "amount": 20000
        }
      ],
      "note": "Latest published table found is for 2024 (Tokyo); companies pay the non-member rate. 2027 (Sapporo) fees not published yet.",
      "url": "https://webview.isho.jp/journal/detail/pdf/10.11477/mf.1410215080",
      "checked": "2026-11-18",
      "hash": "7da0cd37894df71a",
      "pageChanged": "2026-11-30"
    },
    "apspos-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://apaophth.org/congress/calendar/",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "ccos-2027": {
      "edition": 2026,
      "kind": "general",
      "category": "Full delegate",
      "currency": "CNY",
      "vat": "",
      "tiers": [
        {
          "label": "Early (online)",
          "amount": 800
        },
        {
          "label": "Late / on site",
          "amount": 1200
        }
      ],
      "note": "2026 rates: ¥800 until 1 Aug, ¥1,200 after and on site; members and students ¥600. No industry category listed.",
      "url": "https://ccos2026.sciconf.cn/",
      "checked": "2026-11-18",
      "hash": "e3b0c44298fc1c14"
    },
    "jco-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://convention.jtbcom.co.jp/80ringan/data/sponsor/prospectus.pdf",
      "checked": "2026-11-13",
      "hash": "acb58ae6d63a4d36"
    },
    "kos-fall-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://www.ophthalmology.org",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "aacgc-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://apaophth.org/congress/calendar/",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "sso-wco6-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://worldcouncilofoptometry.info/?p=6973",
      "checked": "2026-11-13",
      "hash": "ce8124a5f294fb9d"
    },
    "sos-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://sos-conferences.com",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "nog-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://www.oogheelkunde.org",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "sog-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://swiss-congress.ch/?p=16478",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "ever-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://evercongress.org",
      "checked": "2026-11-13",
      "hash": "368721334ac0bcb0",
      "pageChanged": "2026-11-23"
    },
    "soi-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://www.congressisoi.com",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "doc-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://www.doc-nuernberg.de",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "egs-ags-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://eugs.org/events",
      "checked": "2026-11-13",
      "hash": "e3b0c44298fc1c14"
    },
    "wcpos-2027": {
      "edition": 2027,
      "kind": "unpublished",
      "category": "",
      "currency": "EUR",
      "vat": "",
      "tiers": [],
      "note": "No public fee table found yet.",
      "url": "https://wspos.org/wcpos-vi/",
      "checked": "2026-11-13",
      "hash": "2ed5b0e9098ab6d1"
    },
    "imc-2027": {
      "edition": 2027,
      "kind": "general",
      "category": "Full conference (7–10 Mar)",
      "currency": "USD",
      "vat": "",
      "tiers": [
        {
          "label": "Early bird",
          "until": "2027-01-05",
          "amount": 685
        },
        {
          "label": "Regular",
          "amount": 835
        }
      ],
      "note": "No industry or non-member category listed. With the 6 March clinical CE day: $985 early, $1,185 regular.",
      "url": "https://imc2027.org/registration/",
      "checked": "2026-11-19",
      "hash": "7a3b01631b93c689"
    }
  }
};
