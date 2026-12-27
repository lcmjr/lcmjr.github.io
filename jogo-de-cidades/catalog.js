// GENERATED from data/catalog.json by scripts/catalog.mjs — do not edit.
export const PILLARS = [
  {
    "id": "roads",
    "label": "Vias",
    "shortcut": "1",
    "group": "roads",
    "subTabs": [
      {
        "id": "roads",
        "label": "Ruas",
        "tools": [
          "street",
          "Avenida",
          "MaoUnica",
          "Calcadao"
        ]
      },
      {
        "id": "roads-intersections",
        "label": "Cruzamentos",
        "tools": [
          "Rotatoria",
          "Semaforo"
        ]
      }
    ]
  },
  {
    "id": "zones",
    "label": "Zonas",
    "shortcut": "2",
    "group": "zones",
    "subTabs": [
      {
        "id": "zones",
        "label": "Zoneamento",
        "tools": [
          "Moradia",
          "MoradiaAlta",
          "Comercio",
          "ComercioAlta",
          "Industria"
        ]
      },
      {
        "id": "zones-especializadas",
        "label": "Especializadas",
        "tools": [
          "ComercioEscritorio",
          "ComercioHotel",
          "IndustriaFazenda",
          "IndustriaAlimentos",
          "IndustriaMadeireira",
          "IndustriaMoveis"
        ]
      },
      {
        "id": "districts",
        "label": "Distritos",
        "tools": [
          "Bairro1",
          "Bairro2",
          "Bairro3",
          "Bairro4",
          "Bairro5",
          "Bairro6",
          "Bairro7",
          "Bairro8",
          "BairroApagar"
        ]
      }
    ]
  },
  {
    "id": "infra",
    "label": "Infra",
    "shortcut": "3",
    "group": "infra",
    "subTabs": [
      {
        "id": "infra",
        "label": "Energia",
        "tools": [
          "Power",
          "Coal",
          "Wind",
          "Substation"
        ]
      },
      {
        "id": "infra-water",
        "label": "Água",
        "tools": [
          "Water",
          "Intake",
          "Reservoir",
          "Upkeep",
          "Adutora"
        ]
      },
      {
        "id": "infra-sewage",
        "label": "Esgoto",
        "tools": [
          "Despejo",
          "Tratamento"
        ]
      },
      {
        "id": "infra-waste",
        "label": "Lixo",
        "tools": [
          "Waste",
          "Landfill",
          "Incinerator",
          "Recycling"
        ]
      }
    ]
  },
  {
    "id": "services",
    "label": "Serviços",
    "shortcut": "4",
    "group": "services",
    "subTabs": [
      {
        "id": "services-health",
        "label": "Saúde",
        "tools": [
          "PostHealth",
          "Health",
          "Cemetery",
          "Crematorium"
        ]
      },
      {
        "id": "services-education",
        "label": "Educação",
        "tools": [
          "Educacao",
          "EnsinoMedio",
          "Faculdade"
        ]
      },
      {
        "id": "services-seguranca",
        "label": "Segurança",
        "tools": [
          "PostPolicial",
          "Police",
          "PostFirefighters",
          "Firefighters"
        ]
      },
      {
        "id": "services-lazer",
        "label": "Lazer",
        "tools": [
          "Park",
          "Square"
        ]
      }
    ]
  },
  {
    "id": "transport",
    "label": "Transporte",
    "shortcut": "5",
    "group": "transport",
    "subTabs": [
      {
        "id": "transporte-bus",
        "label": "Ônibus",
        "tools": [
          "Garage"
        ]
      },
      {
        "id": "transporte-cargo",
        "label": "Carga",
        "tools": [
          "TerminalOfCargo"
        ]
      },
      {
        "id": "transporte-rails",
        "label": "Trilhos",
        "tools": [
          "Trilho",
          "Metro"
        ]
      }
    ]
  },
  {
    "id": "demolish",
    "label": "Demolir",
    "shortcut": "6",
    "tool": "Demolir",
    "subTabs": []
  }
];
export const LAYERS = [
  {
    "id": "normal",
    "label": "Normal",
    "category": "general"
  },
  {
    "id": "power",
    "label": "Energia",
    "category": "infra"
  },
  {
    "id": "water",
    "label": "Água",
    "category": "infra"
  },
  {
    "id": "traffic",
    "label": "Trânsito",
    "category": "roads"
  },
  {
    "id": "pollution",
    "label": "Poluição",
    "category": "environment"
  },
  {
    "id": "value",
    "label": "Valor",
    "category": "zones"
  }
];
export const SHORTCUTS = {
  "pillars": [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6"
  ],
  "demolish": "b",
  "streets": "r",
  "withoutHud": "h",
  "undo": "ctrl+z",
  "eyedropper": "alt+click",
  "night": "n",
  "mute": "m"
};
