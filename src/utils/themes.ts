import {THEMES as REMOTETHEMES} from '@the-via/reader';
import {KeyColorPair} from 'src/types/keyboard-rendering';

export type Theme = {
  alpha: KeyColorPair;
  mod: KeyColorPair;
  accent: KeyColorPair;
  /** Optional physical case colour; defaults to the accent colour. */
  case?: KeyColorPair;
};

export const THEMES = {
  ...{
    // TickType EVO75 "FIRST LIGHT / 暖银": warm-grey keycaps on a silver case.
    EVO75_WARM_SILVER: {
      alpha: {c: '#C9C3B9', t: '#3D3833'},
      mod: {c: '#A8A094', t: '#3D3833'},
      accent: {c: '#8A8175', t: '#F5F0E8'},
      case: {c: '#D6D2CC', t: '#3D3833'},
    },
    // The other nine official EVO75 finishes, sampled from TickType / Evoworks
    // product photography (anodized: Ice Blue, Light Sage, Sand Gold, Basalt
    // Grey, Tyrian; spray-coated: Nova White, Babypink, Eclipse Grey, Nebula).
    EVO75_ICE_BLUE: {
      alpha: {c: '#E2E8E8', t: '#3E4750'},
      mod: {c: '#C2D3DB', t: '#3E4750'},
      accent: {c: '#E6C6CC', t: '#3E4750'},
      case: {c: '#B7D1DE', t: '#3E4750'},
    },
    EVO75_LIGHT_SAGE: {
      alpha: {c: '#D6E2D0', t: '#3A3D38'},
      mod: {c: '#E9E4D5', t: '#3A3D38'},
      accent: {c: '#C7A86A', t: '#2F2C26'},
      case: {c: '#C5D3BE', t: '#3A3D38'},
    },
    EVO75_SAND_GOLD: {
      alpha: {c: '#D9D4CA', t: '#3B342E'},
      mod: {c: '#6E5F52', t: '#F0E8DD'},
      accent: {c: '#C39A62', t: '#2F2923'},
      case: {c: '#D8D3CA', t: '#3B342E'},
    },
    EVO75_TYRIAN: {
      alpha: {c: '#C9C4CC', t: '#2F2933'},
      mod: {c: '#4A3F50', t: '#E9E1EC'},
      accent: {c: '#B0528A', t: '#F7EAF2'},
      case: {c: '#6B5B73', t: '#F0E9F2'},
    },
    EVO75_BASALT_GREY: {
      alpha: {c: '#5B5B5B', t: '#D5D5D5'},
      mod: {c: '#3A3A3A', t: '#D5D5D5'},
      accent: {c: '#D34A43', t: '#FFF5F4'},
      case: {c: '#4A4A4A', t: '#D5D5D5'},
    },
    EVO75_NOVA_WHITE: {
      alpha: {c: '#EAE9E5', t: '#3A3937'},
      mod: {c: '#B8B6B2', t: '#2E2D2B'},
      accent: {c: '#C43E36', t: '#FFF5F4'},
      case: {c: '#DBDAD6', t: '#3A3937'},
    },
    EVO75_BABY_PINK: {
      alpha: {c: '#F0DDE1', t: '#5A3F45'},
      mod: {c: '#D8B4BC', t: '#4A3238'},
      accent: {c: '#C43A3E', t: '#FFF4F4'},
      case: {c: '#E6C9CF', t: '#5A3F45'},
    },
    EVO75_ECLIPSE_GREY: {
      alpha: {c: '#9C9B97', t: '#2C2B29'},
      mod: {c: '#CBCAC6', t: '#333230'},
      accent: {c: '#D6A93B', t: '#2F2818'},
      case: {c: '#B8B7B3', t: '#333230'},
    },
    EVO75_NEBULA: {
      alpha: {c: '#2C2C2C', t: '#E8D8B8'},
      mod: {c: '#161616', t: '#E8D8B8'},
      accent: {c: '#E07A2E', t: '#1A120B'},
      case: {c: '#1E1E1E', t: '#E8D8B8'},
    },
    // Nord (https://www.nordtheme.com/docs/colors-and-palettes) keycap colorway.
    // Mid-tone Polar Night caps so they stay distinct on both the light and dark UI;
    // the UI palette itself is in app.global.css, keyed on data-theme-family='nord'.
    NORD: {
      alpha: {c: '#4C566A', t: '#ECEFF4'},
      mod: {c: '#3B4252', t: '#88C0D0'},
      accent: {c: '#456488', t: '#ECEFF4'},
    },
    OLIVIA_DARK: {
      alpha: {
        c: '#363434',
        t: '#E8C4B8',
      },
      mod: {
        c: '#363434',
        t: '#E8C4B8',
      },
      accent: {
        c: '#E8C4B8',
        t: '#363434',
      },
    },
    OLIVE: {
      alpha: {
        t: '#66665A',
        c: '#D9D7C4',
      },
      mod: {
        c: '#66665A',
        t: '#9DA183',
      },
      accent: {
        c: '#9DA183',
        t: '#66665A',
      },
    },
    OLIVE_DARK: {
      alpha: {
        c: '#66665A',
        t: '#9DA183',
      },
      mod: {
        c: '#66665A',
        t: '#9DA183',
      },
      accent: {
        c: '#9DA183',
        t: '#66665A',
      },
    },
    OLNY: {
      alpha: {
        c: '#c20018',
        t: '#cfa174',
      },
      mod: {
        c: '#c20018',
        t: '#cfa174',
      },
      accent: {
        t: '#c20018',
        c: '#cfa174',
      },
    },
    GREG: {
      alpha: {
        c: '#f8c200',
        t: '#393b3b',
      },
      mod: {
        c: '#f7f2ea',
        t: '#393b3b',
      },
      accent: {
        c: '#171718',
        t: '#393b3b',
      },
    },
    CARBON_BLACK_A: {
      alpha: {
        c: '#788194',
        t: '#f3f3f3',
      },
      mod: {
        c: '#3b3b3e',
        t: '#f3f3f3',
      },
      accent: {
        c: '#e66b67',
        t: '#f3f3f3',
      },
    },
    CARBON_BLACK_B: {
      alpha: {
        c: '#3b3b3e',
        t: '#f3f3f3',
      },
      mod: {
        c: '#788194',
        t: '#f3f3f3',
      },
      accent: {
        c: '#e66b67',
        t: '#f3f3f3',
      },
    },
    SILVER_GREY_A: {
      alpha: {
        c: '#b2b3b8',
        t: '#f3f3f3',
      },
      mod: {
        c: '#838589',
        t: '#f3f3f3',
      },
      accent: {
        c: '#e8db5d',
        t: '#3d3125',
      },
    },
    SILVER_GREY_B: {
      alpha: {
        c: '#838589',
        t: '#f3f3f3',
      },
      mod: {
        c: '#b2b3b8',
        t: '#f3f3f3',
      },
      accent: {
        c: '#e8db5d',
        t: '#3d3125',
      },
    },
    NAVY_BLUE_A: {
      alpha: {
        c: '#547be8',
        t: '#f3f3f3',
      },
      mod: {
        c: '#49599f',
        t: '#f3f3f3',
      },
      accent: {
        c: '#4dcfe0',
        t: '#f3f3f3',
      },
    },
    NAVY_BLUE_B: {
      alpha: {
        c: '#49599f',
        t: '#f3f3f3',
      },
      mod: {
        c: '#547be8',
        t: '#f3f3f3',
      },
      accent: {
        c: '#4dcfe0',
        t: '#f3f3f3',
      },
    },
    FENDAI: {
      alpha: {
        c: '#f0ebec',
        t: '#07010f',
      },
      mod: {
        c: '#f0ebec',
        t: '#56395c',
      },
      accent: {
        c: '#fc5d75',
        t: '#56395c',
      },
    },
    HONEY_MILK: {
      alpha: {
        c: '#fffff8',
        t: '#07010f',
      },
      mod: {
        c: '#fffff8',
        t: '#07010f',
      },
      accent: {
        c: '#f8b140',
        t: '#07010f',
      },
    },
    MATCHA: {
      alpha: {
        c: '#e8e8df',
        t: '#4e475c',
      },
      mod: {
        c: '#828572',
        t: '#4e475c',
      },
      accent: {
        c: '#828572',
        t: '#4e475c',
      },
    },
    BLACK_GREY: {
      alpha: {
        c: '#7e8293',
        t: '#a5cbe6',
      },
      mod: {
        c: '#364352',
        t: '#eff3f2',
      },
      accent: {
        c: '#364352',
        t: '#eff3f2',
      },
    },
    WHITE_GREEN: {
      alpha: {
        c: '#fefefe',
        t: '#272727',
      },
      mod: {
        c: '#275c65',
        t: '#d0eae8',
      },
      accent: {
        c: '#275c65',
        t: '#d0eae8',
      },
    },
    WHITE: {
      alpha: {
        c: '#fefefe',
        t: '#272727',
      },
      mod: {
        c: '#fefefe',
        t: '#272727',
      },
      accent: {
        c: '#fefefe',
        t: '#272727',
      },
    },
    BLACK: {
      alpha: {
        c: '#272727',
        t: '#fefefe',
      },
      mod: {
        c: '#272727',
        t: '#fefefe',
      },
      accent: {
        c: '#272727',
        t: '#fefefe',
      },
    },
    BLACK_AND_WHITE: {
      alpha: {
        c: '#fefefe',
        t: '#272727',
      },
      mod: {
        c: '#272727',
        t: '#fefefe',
      },
      accent: {
        c: '#272727',
        t: '#fefefe',
      },
    },
    CLASSIC_GREY: {
      alpha: {
        c: '#fcfcfc',
        t: '#1a1a1a',
      },
      mod: {
        c: '#a0a0a0',
        t: '#1a1a1a',
      },
      accent: {
        c: '#a0a0a0',
        t: '#1a1a1a',
      },
    },
  },
  ...REMOTETHEMES,
};
