// GENERATED from data/catalog.json by scripts/catalog.mjs — do not edit.
export const PILLARS = [
  {
    "id": "roads",
    "labelKey": "catalog.pillar.roads",
    "shortcut": "1",
    "group": "roads",
    "subTabs": [
      {
        "id": "roads",
        "labelKey": "catalog.tab.roads",
        "tools": [
          "street",
          "Coletora",
          "Avenida",
          "MaoUnica",
          "RuaArborizada",
          "Ciclovia",
          "FaixaOnibus",
          "RuaFeira",
          "Calcadao"
        ]
      },
      {
        "id": "roads-intersections",
        "labelKey": "catalog.tab.roads-intersections",
        "tools": [
          "Rotatoria",
          "Semaforo",
          "Viaduto"
        ]
      }
    ]
  },
  {
    "id": "zones",
    "labelKey": "catalog.pillar.zones",
    "shortcut": "2",
    "group": "zones",
    "subTabs": [
      {
        "id": "zones",
        "labelKey": "catalog.tab.zones",
        "tools": [
          "Moradia",
          "MoradiaMedia",
          "MoradiaAlta",
          "Comercio",
          "ComercioAlta",
          "Industria"
        ]
      },
      {
        "id": "zones-specialized",
        "labelKey": "catalog.tab.zones-specialized",
        "tools": [
          "ComercioEscritorio",
          "ComercioHotel",
          "IndustriaFazenda",
          "IndustriaAlimentos",
          "IndustriaMadeireira",
          "IndustriaMoveis",
          "ComercioBairro",
          "UsoMisto",
          "CentroHistorico",
          "IndustriaPesada",
          "Logistica",
          "Preservacao"
        ]
      },
      {
        "id": "districts",
        "labelKey": "catalog.tab.districts",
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
    "labelKey": "catalog.pillar.infra",
    "shortcut": "3",
    "group": "infra",
    "subTabs": [
      {
        "id": "infra",
        "labelKey": "catalog.tab.infra",
        "tools": [
          "Power",
          "Coal",
          "Wind",
          "Substation",
          "Solar",
          "Battery",
          "SmartGrid"
        ]
      },
      {
        "id": "infra-water",
        "labelKey": "catalog.tab.infra-water",
        "tools": [
          "Water",
          "Intake",
          "Reservoir",
          "Upkeep",
          "WaterMain",
          "Drainage"
        ]
      },
      {
        "id": "infra-sewage",
        "labelKey": "catalog.tab.infra-sewage",
        "tools": [
          "Despejo",
          "Tratamento"
        ]
      },
      {
        "id": "infra-waste",
        "labelKey": "catalog.tab.infra-waste",
        "tools": [
          "Waste",
          "Landfill",
          "Incinerator",
          "Recycling",
          "EcoPoint",
          "Composting",
          "TransferStation"
        ]
      }
    ]
  },
  {
    "id": "services",
    "labelKey": "catalog.pillar.services",
    "shortcut": "4",
    "group": "services",
    "subTabs": [
      {
        "id": "services-health",
        "labelKey": "catalog.tab.services-health",
        "tools": [
          "PostHealth",
          "Health",
          "FamilyHealth",
          "UrgentCare",
          "UniversityHospital",
          "Cemetery",
          "Crematorium"
        ]
      },
      {
        "id": "services-education",
        "labelKey": "catalog.tab.services-education",
        "tools": [
          "Daycare",
          "Education",
          "Library",
          "HighSchool",
          "FullTimeSchool",
          "College",
          "TechPark"
        ]
      },
      {
        "id": "services-security",
        "labelKey": "catalog.tab.services-security",
        "tools": [
          "PolicePost",
          "Police",
          "PoliceStation",
          "TrafficGuard",
          "PostFirefighters",
          "Firefighters",
          "CivilDefense"
        ]
      },
      {
        "id": "services-leisure",
        "labelKey": "catalog.tab.services-leisure",
        "tools": [
          "Square",
          "Park",
          "SportsCourt",
          "StreetMarket",
          "CulturalCenter",
          "GymPool",
          "SocialHousing",
          "WaterfrontPark",
          "TheaterConvention"
        ]
      }
    ]
  },
  {
    "id": "transport",
    "labelKey": "catalog.pillar.transport",
    "shortcut": "5",
    "group": "transport",
    "subTabs": [
      {
        "id": "transport-bus",
        "labelKey": "catalog.tab.transport-bus",
        "tools": [
          "Garage",
          "RegulatedVan",
          "NeighborhoodTerminal",
          "BikeParking"
        ]
      },
      {
        "id": "transport-cargo",
        "labelKey": "catalog.tab.transport-cargo",
        "tools": [
          "TerminalOfCargo"
        ]
      },
      {
        "id": "transport-rails",
        "labelKey": "catalog.tab.transport-rails",
        "tools": [
          "Trilho",
          "Metro",
          "BrtStation",
          "PassengerStation",
          "RegionalAirport"
        ]
      }
    ]
  },
  {
    "id": "demolish",
    "labelKey": "catalog.pillar.demolish",
    "shortcut": "6",
    "tool": "Demolir",
    "subTabs": []
  }
];
export const LAYERS = [
  {
    "id": "normal",
    "labelKey": "catalog.layer.normal",
    "category": "general"
  },
  {
    "id": "power",
    "labelKey": "catalog.layer.power",
    "category": "infra"
  },
  {
    "id": "water",
    "labelKey": "catalog.layer.water",
    "category": "infra"
  },
  {
    "id": "traffic",
    "labelKey": "catalog.layer.traffic",
    "category": "roads"
  },
  {
    "id": "pollution",
    "labelKey": "catalog.layer.pollution",
    "category": "environment"
  },
  {
    "id": "value",
    "labelKey": "catalog.layer.value",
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
