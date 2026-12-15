// Testdaten für die automatischen Tests (neutral, frei gewählt — keine Vorgabe eines Betreibers).
// Bis v7.3 waren diese Werte als Beispielwerte in der App eingebaut. Seit v7.4 zeigt die App ohne
// Datenpaket nur noch den Einzelleiter Cu 95; die Tests laden diese Werte wie ein Datenpaket
// (beispiel: true — die App behandelt sie weiter als Beispielwerte). Die eingefrorenen
// Rechenfälle (tests/browser/rechenfaelle_referenz.json) beruhen auf diesen Werten.
// Alle 14 Leiter sind freigegeben (wie in einem vollständigen Paket); eigene Reglagetabellen nur
// für Cu 95 und Aldrey 300, die übrigen rechnen mit der Basiskraft (vorgabe_N).
'use strict';
const TESTDATEN = {
  "format": "durchhang-betreiberdaten",
  "version": 1,
  "titel": "Beispielwerte",
  "betreiber": "",
  "stand": "",
  "beispiel": true,
  "quellen": {
    "reglage": "",
    "starr": "",
    "spannweite": "",
    "hf": ""
  },
  "einzelleiter": {
    "vorgabe_N": 5000,
    "leiter": {
      "cu95": {
        "L_ref": 45,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": {
              "de": "Beispiel 5 kN bei −20 °C",
              "fr": "Exemple 5 kN à −20 °C",
              "it": "Esempio 5 kN a −20 °C"
            },
            "werte": [
              5000,
              4600,
              4200,
              3900,
              3700,
              3400,
              3200,
              3000,
              2900,
              2800,
              2600,
              2500,
              2400
            ]
          },
          {
            "bezeichnung": "7 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": {
              "de": "Beispiel 7 kN bei −20 °C",
              "fr": "Exemple 7 kN à −20 °C",
              "it": "Esempio 7 kN a −20 °C"
            },
            "werte": [
              7000,
              6400,
              5800,
              5300,
              4900,
              4500,
              4100,
              3800,
              3600,
              3400,
              3200,
              3000,
              2900
            ]
          }
        ]
      },
      "aldrey300": {
        "L_ref": null,
        "nach_spannweite": true,
        "varianten": [
          {
            "bezeichnung": "c ≤ 35 m",
            "c_max": 35,
            "L_ref": 30,
            "notiz": {
              "de": "Beispiel 5 kN (c ≤ 35 m)",
              "fr": "Exemple 5 kN (c ≤ 35 m)",
              "it": "Esempio 5 kN (c ≤ 35 m)"
            },
            "werte": [
              5000,
              4000,
              3300,
              2800,
              2500,
              2200,
              2000,
              1900,
              1800,
              1700,
              1600,
              1500,
              1400
            ]
          },
          {
            "bezeichnung": "c > 35 m",
            "c_max": null,
            "L_ref": 45,
            "notiz": {
              "de": "Beispiel 5 kN (c > 35 m)",
              "fr": "Exemple 5 kN (c > 35 m)",
              "it": "Esempio 5 kN (c > 35 m)"
            },
            "werte": [
              5000,
              4300,
              3800,
              3500,
              3200,
              2900,
              2700,
              2500,
              2400,
              2300,
              2200,
              2100,
              2000
            ]
          }
        ]
      },
      "cu107": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "cu150": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "cu240": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "cu300": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "cusn95": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "stcu50": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "stcu92": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "bziii50": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "aldrey240": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "aldrey400": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "aldrey550": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      },
      "alum191": {
        "L_ref": null,
        "nach_spannweite": false,
        "varianten": [
          {
            "bezeichnung": "5 kN",
            "c_max": null,
            "L_ref": null,
            "notiz": { "de": "Basiskraft 5 kN bei −20 °C", "fr": "Force de base 5 kN à −20 °C", "it": "Forza base 5 kN a −20 °C" },
            "werte": null
          }
        ]
      }
    }
  },
  "kettenwerke": [
    {
      "schluessel": "bsp_nfl_stcu50_cu107",
      "system": "nfl",
      "bezeichnung": "StCu 50 + Cu 107 · Beispiel",
      "tragseil": "stcu50",
      "fahrdraht": "cu107",
      "sh": 2,
      "H_Fd": 9000,
      "T1": 10,
      "abnutzung_max": 30,
      "normal": {
        "H_Ts": 4200,
        "quelle": "",
        "werte_ub": [
          2000,
          1900,
          1800,
          1700,
          1600,
          1500,
          1500,
          1400,
          1400,
          1300,
          1300,
          1200,
          1200
        ]
      },
      "starr": {
        "H_Ts": 3600,
        "quelle": "",
        "werte_ub": [
          3500,
          3100,
          2800,
          2400,
          2100,
          1900,
          1700,
          1500,
          1400,
          1300,
          1200,
          1100,
          1000
        ]
      }
    },
    {
      "schluessel": "bsp_nfl_stcu92_cu150",
      "system": "nfl",
      "bezeichnung": "StCu 92 + Cu 150 · Beispiel",
      "tragseil": "stcu92",
      "fahrdraht": "cu150",
      "sh": 2.2,
      "H_Fd": 10000,
      "T1": 10,
      "abnutzung_max": 25,
      "normal": {
        "H_Ts": 5600,
        "quelle": "",
        "werte_ub": [
          3000,
          2900,
          2700,
          2600,
          2500,
          2400,
          2300,
          2200,
          2200,
          2100,
          2000,
          2000,
          1900
        ]
      },
      "starr": {
        "H_Ts": 4700,
        "quelle": "",
        "werte_ub": [
          4500,
          3900,
          3400,
          3000,
          2700,
          2400,
          2200,
          2000,
          1900,
          1700,
          1600,
          1600,
          1500
        ]
      }
    },
    {
      "schluessel": "bsp_rfl_stcu92_cu107",
      "system": "rfl",
      "bezeichnung": "StCu 92 + Cu 107 · Beispiel",
      "tragseil": "stcu92",
      "fahrdraht": "cu107",
      "sh": 1.4,
      "H_Fd": 9000,
      "T1": 10,
      "abnutzung_max": 20,
      "normal": {
        "H_Ts": 10000,
        "quelle": "",
        "werte_ub": null
      }
    },
    {
      "schluessel": "bsp_rfl_stcu92_cu150",
      "system": "rfl",
      "bezeichnung": "StCu 92 + Cu 150 · Beispiel",
      "tragseil": "stcu92",
      "fahrdraht": "cu150",
      "sh": 1.5,
      "H_Fd": 11000,
      "T1": 10,
      "abnutzung_max": 25,
      "normal": {
        "H_Ts": 11000,
        "quelle": "",
        "werte_ub": null
      }
    }
  ],
  "hf": {
    "grenzlinie": {
      "ebv1": 4500,
      "ebv2": 4600,
      "ebv3": 4600,
      "ebv4": 4800
    },
    "sicherheit": {
      "ebv1": 50,
      "ebv2": 0,
      "ebv3": 0,
      "ebv4": 0
    },
    "elektr_abstand": {
      "un25": 250,
      "andere": 150
    },
    "gleishebung": {
      "schotter": 80,
      "ohne_schotter": 50,
      "bue": 0
    },
    "montagetoleranz": {
      "v_grenze": 160,
      "schnell": 10,
      "langsam": 20
    },
    "vordurchhang": {
      "v_max": 160,
      "c_grenze": 40,
      "gross": 40,
      "klein": 20
    },
    "rfl_zug": {
      "H_Ts": 10000,
      "H_Fd": 9000
    },
    "bue_min": 5500,
    "hf_max_absolut": {
      "lrp_ja": 6000,
      "lrp_nein": 6200
    },
    "anhub": 80,
    "schwingung_oben_faktor": 0.8,
    "t_hinweis": 60
  },
  // Quersaiten: neutrale, frei gewählte Werte (keine Vorgabe eines Betreibers)
  "quersaiten": {
    "quelle": "Beispiel Quersaiten",
    "regulieren_ab": 4,
    "zuschlag_einfach_buendel": 10,
    "zuschlag_buendel_buendel": 20,
    "lastfaelle": [
      { "T": 0, "schnee": 6, "text": "Schneeklasse A" },
      { "T": 0, "schnee": 14, "text": "Schneeklasse B" }
    ],
    "seiltypen": [
      { "leiter": "cu95", "H_m20": 1200 },
      { "leiter": "cu150", "H_m20": 1900 },
      { "leiter": "aldrey300", "H_m20": 1400 }
    ],
    "abstand": {
      "spannweiten": [5, 10, 20, 40, 60],
      "cu95": [30, 38, 55, 85, 120],
      "cu150": [30, 38, 55, 85, 120],
      "aldrey300": [32, 40, 57, 88, 118]
    }
  }
};
module.exports = { TESTDATEN };
