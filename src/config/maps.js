/**
 * Map Dimensions & Definitions (Map 1: Siege, Map 2: King, Map 3: Blood-Orb, Map 4: Portal)
 */
export const MAP_W = 1000;
export const MAP_H = 650;

export const MAPS = {
  siege: {
    id: 'siege',
    name: '墓穴围城',
    icon: '🏰',
    paths: [
      [
        { x: 110, y: 625 }, { x: 110, y: 495 }, { x: 350, y: 495 },
        { x: 455, y: 495 }, { x: 640, y: 495 }, { x: 825, y: 495 },
        { x: 825, y: 315 }, { x: 825, y: 225 }, { x: 825, y: 125 },
        { x: 480, y: 125 }, { x: 155, y: 125 }
      ]
    ],
    walls: [
      { x: 0, y: 0, w: 1000, h: 42 }, { x: 0, y: 0, w: 42, h: 650 },
      { x: 958, y: 0, w: 42, h: 650 }, { x: 215, y: 608, w: 785, h: 42 },
      { x: 42, y: 210, w: 698, h: 44 }, { x: 910, y: 210, w: 48, h: 44 },
      { x: 432, y: 254, w: 46, h: 166 }, { x: 432, y: 572, w: 46, h: 36 },
      { x: 210, y: 340, w: 70, h: 40 }, { x: 600, y: 340, w: 80, h: 42 }
    ],
    torches: [
      { x: 62, y: 440 }, { x: 435, y: 412 }, { x: 435, y: 582 },
      { x: 732, y: 232 }, { x: 915, y: 232 }, { x: 260, y: 60 },
      { x: 560, y: 60 }, { x: 850, y: 60 }
    ],
    slots: [
      { id: 0,  x: 210, y: 430, zone: '外城前庭' },
      { id: 1,  x: 335, y: 425, zone: '外城门外侧' },
      { id: 2,  x: 335, y: 560, zone: '外城南侧' },
      { id: 3,  x: 530, y: 435, zone: '外城门内侧' },
      { id: 4,  x: 530, y: 555, zone: '外城门内侧' },
      { id: 5,  x: 680, y: 425, zone: '中庭隘口' },
      { id: 6,  x: 720, y: 555, zone: '东南侧翼' },
      { id: 7,  x: 745, y: 315, zone: '内城门外侧' },
      { id: 8,  x: 905, y: 350, zone: '东墙箭塔位' },
      { id: 9,  x: 735, y: 155, zone: '内城门内侧' },
      { id: 10, x: 895, y: 115, zone: '东北角高地' },
      { id: 11, x: 560, y: 155, zone: '内城长廊' },
      { id: 12, x: 390, y: 110, zone: '地牢前哨' },
      { id: 13, x: 255, y: 150, zone: '地牢核心防线' }
    ],
    gates: [
      { id: 0, name: '外城木门', x: 455, y: 495, w: 34, h: 144, orientation: 'vertical', hp: 700, maxHp: 700, waypointIdx: 3, hitFlash: 0 },
      { id: 1, name: '内城木门', x: 825, y: 232, w: 164, h: 34, orientation: 'horizontal', hp: 950, maxHp: 950, waypointIdx: 7, hitFlash: 0 }
    ],
    hasKing: false
  },

  king: {
    id: 'king',
    name: '地牢之王',
    icon: '👑',
    // Two converging hero invasion corridors: Bottom-Left & Bottom-Right -> Central Stone Hall -> Grand Steps -> Top-Center Obsidian Throne
    paths: [
      [
        { x: 130, y: 630 }, { x: 130, y: 500 }, { x: 310, y: 500 },
        { x: 310, y: 375 }, { x: 500, y: 375 }, { x: 500, y: 245 },
        { x: 500, y: 145 }
      ],
      [
        { x: 870, y: 630 }, { x: 870, y: 500 }, { x: 690, y: 500 },
        { x: 690, y: 375 }, { x: 500, y: 375 }, { x: 500, y: 245 },
        { x: 500, y: 145 }
      ]
    ],
    walls: [
      // Perimeter obsidian walls (leaving bottom-left & bottom-right stairs open)
      { x: 0,   y: 0,   w: 1000, h: 40 },
      { x: 0,   y: 0,   w: 40,   h: 650 },
      { x: 960, y: 0,   w: 40,   h: 650 },
      { x: 225, y: 610, w: 550,  h: 40 },
      // Symmetrical hall pillars & corridor dividers
      { x: 40,  y: 235, w: 200,  h: 42 },
      { x: 760, y: 235, w: 200,  h: 42 },
      { x: 200, y: 375, w: 46,   h: 72 },
      { x: 754, y: 375, w: 46,   h: 72 },
      { x: 405, y: 455, w: 190,  h: 42 }, // Central altar divider between lower corridors
      { x: 355, y: 215, w: 52,   h: 46 }, // Left throne stair bastion
      { x: 593, y: 215, w: 52,   h: 46 }  // Right throne stair bastion
    ],
    torches: [
      { x: 335, y: 95  }, { x: 665, y: 95  },
      { x: 380, y: 220 }, { x: 620, y: 220 },
      { x: 222, y: 390 }, { x: 778, y: 390 },
      { x: 420, y: 475 }, { x: 580, y: 475 },
      { x: 62,  y: 520 }, { x: 938, y: 520 }
    ],
    // 16 fixed yellow "×" tactical slots at chokepoints & flanking the throne stairs
    slots: [
      // Left corridor
      { id: 0,  x: 115, y: 420, zone: '西侧阶梯口' },
      { id: 1,  x: 225, y: 565, zone: '西南拐角' },
      { id: 2,  x: 320, y: 445, zone: '西厅隘口' },
      // Right corridor
      { id: 3,  x: 885, y: 420, zone: '东侧阶梯口' },
      { id: 4,  x: 775, y: 565, zone: '东南拐角' },
      { id: 5,  x: 680, y: 445, zone: '东厅隘口' },
      // Central Hall Convergence
      { id: 6,  x: 315, y: 305, zone: '中厅左翼' },
      { id: 7,  x: 685, y: 305, zone: '中厅右翼' },
      { id: 8,  x: 425, y: 325, zone: '大殿左前卫' },
      { id: 9,  x: 575, y: 325, zone: '大殿右前卫' },
      { id: 10, x: 500, y: 425, zone: '中厅核心交叉点' },
      // Flanking the Grand Steps & Obsidian Throne
      { id: 11, x: 425, y: 245, zone: '王座阶梯左侧' },
      { id: 12, x: 575, y: 245, zone: '王座阶梯右侧' },
      { id: 13, x: 375, y: 155, zone: '王座左近卫' },
      { id: 14, x: 625, y: 155, zone: '王座右近卫' },
      { id: 15, x: 500, y: 205, zone: '御前死守点' }
    ],
    gates: [],
    hasKing: true,
    kingPos: { x: 500, y: 120 }
  },

  bloodorb: {
    id: 'bloodorb',
    name: '鲜血宝珠',
    icon: '🩸',
    // Four symmetrical corner invasion stairways converging into West & East arena gates toward the central Blood-Orb
    paths: [
      [
        { x: 110, y: 20 }, { x: 110, y: 145 }, { x: 265, y: 145 },
        { x: 265, y: 325 }, { x: 500, y: 325 }
      ],
      [
        { x: 890, y: 20 }, { x: 890, y: 145 }, { x: 735, y: 145 },
        { x: 735, y: 325 }, { x: 500, y: 325 }
      ],
      [
        { x: 110, y: 630 }, { x: 110, y: 505 }, { x: 265, y: 505 },
        { x: 265, y: 325 }, { x: 500, y: 325 }
      ],
      [
        { x: 890, y: 630 }, { x: 890, y: 505 }, { x: 735, y: 505 },
        { x: 735, y: 325 }, { x: 500, y: 325 }
      ]
    ],
    walls: [
      // Perimeter walls leaving 4 corner stairway openings (x: 54..166 & x: 834..946 at top/bottom)
      { x: 0,   y: 0,   w: 54,  h: 38  },
      { x: 166, y: 0,   w: 668, h: 38  },
      { x: 946, y: 0,   w: 54,  h: 38  },
      { x: 0,   y: 612, w: 54,  h: 38  },
      { x: 166, y: 612, w: 668, h: 38  },
      { x: 946, y: 612, w: 54,  h: 38  },
      { x: 0,   y: 0,   w: 38,  h: 650 },
      { x: 962, y: 0,   w: 38,  h: 650 },
      // West & East outer bloodstone bastions dividing NW/SW and NE/SE corridors
      { x: 38,  y: 265, w: 140, h: 120 },
      { x: 822, y: 265, w: 140, h: 120 },
      // North & South arena containment walls
      { x: 345, y: 115, w: 310, h: 40  },
      { x: 345, y: 495, w: 310, h: 40  },
      // 4 Inner Arena Crimson Pillars framing the Blood-Orb Sanctum
      { x: 345, y: 195, w: 44,  h: 44  },
      { x: 611, y: 195, w: 44,  h: 44  },
      { x: 345, y: 411, w: 44,  h: 44  },
      { x: 611, y: 411, w: 44,  h: 44  }
    ],
    torches: [
      { x: 58,  y: 120 }, { x: 942, y: 120 },
      { x: 58,  y: 530 }, { x: 942, y: 530 },
      { x: 162, y: 280 }, { x: 162, y: 370 },
      { x: 838, y: 280 }, { x: 838, y: 370 },
      { x: 367, y: 217 }, { x: 633, y: 217 },
      { x: 367, y: 433 }, { x: 633, y: 433 }
    ],
    // 16 fixed yellow "×" tactical slots arranged symmetrically around the Blood-Orb Arena
    slots: [
      // Outer Corner Ambush Positions
      { id: 0,  x: 185, y: 88,  zone: '西北角拐道' },
      { id: 1,  x: 815, y: 88,  zone: '东北角拐道' },
      { id: 2,  x: 185, y: 562, zone: '西南角拐道' },
      { id: 3,  x: 815, y: 562, zone: '东南角拐道' },
      // West & East Convergence Flanks
      { id: 4,  x: 215, y: 218, zone: '西厅北侧翼' },
      { id: 5,  x: 215, y: 432, zone: '西厅南侧翼' },
      { id: 6,  x: 785, y: 218, zone: '东厅北侧翼' },
      { id: 7,  x: 785, y: 432, zone: '东厅南侧翼' },
      // Inner Arena Gate Chokepoints
      { id: 8,  x: 345, y: 270, zone: '西门北哨位' },
      { id: 9,  x: 345, y: 380, zone: '西门南哨位' },
      { id: 10, x: 655, y: 270, zone: '东门北哨位' },
      { id: 11, x: 655, y: 380, zone: '东门南哨位' },
      // Blood-Orb Sanctum Inner Diamond
      { id: 12, x: 420, y: 265, zone: '宝珠西北卫' },
      { id: 13, x: 580, y: 265, zone: '宝珠东北卫' },
      { id: 14, x: 420, y: 385, zone: '宝珠西南卫' },
      { id: 15, x: 580, y: 385, zone: '宝珠东南卫' }
    ],
    gates: [],
    hasKing: false,
    hasOrb: true,
    orbPos: { x: 500, y: 325 }
  },

  portal: {
    id: 'portal',
    name: '传送门',
    icon: '🌀',
    portalPos: { x: 865, y: 325 },
    // Three West-to-East crypt invasion lanes converging on the Grand Abyssal Portal
    paths: [
      [
        { x: 20, y: 128 }, { x: 260, y: 128 }, { x: 460, y: 128 },
        { x: 645, y: 225 }, { x: 755, y: 325 }, { x: 865, y: 325 }
      ],
      [
        { x: 20, y: 325 }, { x: 260, y: 325 }, { x: 460, y: 325 },
        { x: 645, y: 325 }, { x: 865, y: 325 }
      ],
      [
        { x: 20, y: 522 }, { x: 260, y: 522 }, { x: 460, y: 522 },
        { x: 645, y: 425 }, { x: 755, y: 325 }, { x: 865, y: 325 }
      ]
    ],
    walls: [
      // Perimeter necropolis walls (leaving 3 West entry arches open)
      { x: 0,   y: 0,   w: 1000, h: 38  },
      { x: 0,   y: 612, w: 1000, h: 38  },
      { x: 962, y: 0,   w: 38,   h: 650 },
      { x: 0,   y: 0,   w: 38,   h: 78  },
      { x: 0,   y: 178, w: 38,   h: 97  },
      { x: 0,   y: 375, w: 38,   h: 97  },
      { x: 0,   y: 572, w: 38,   h: 78  },
      // Interior crypt corridor dividers
      { x: 145, y: 206, w: 145,  h: 40  },
      { x: 415, y: 206, w: 120,  h: 40  },
      { x: 145, y: 404, w: 145,  h: 40  },
      { x: 415, y: 404, w: 120,  h: 40  },
      // Eastern Portal Sanctum framing bastions
      { x: 740, y: 105, w: 46,   h: 80  },
      { x: 740, y: 465, w: 46,   h: 80  }
    ],
    torches: [
      { x: 58,  y: 60  }, { x: 58,  y: 225 },
      { x: 58,  y: 425 }, { x: 58,  y: 590 },
      { x: 280, y: 226 }, { x: 280, y: 424 },
      { x: 525, y: 226 }, { x: 525, y: 424 },
      { x: 763, y: 175 }, { x: 763, y: 475 }
    ],
    // 3 Ancient Sarcophagi releasing Poison Gas Clouds
    sarcophagi: [
      { id: 0, name: '北廊石棺', x: 355, y: 215, zone: '北/中廊交界' },
      { id: 1, name: '南廊石棺', x: 355, y: 435, zone: '南/中廊交界' },
      { id: 2, name: '圣殿石棺', x: 762, y: 245, zone: '传送门合流口' }
    ],
    // 16 fixed yellow "×" tactical slots
    slots: [
      // West Frontline
      { id: 0,  x: 110, y: 80,  zone: '北入口高台' },
      { id: 1,  x: 110, y: 255, zone: '西厅北侧' },
      { id: 2,  x: 110, y: 395, zone: '西厅南侧' },
      { id: 3,  x: 110, y: 570, zone: '南入口高台' },
      { id: 4,  x: 235, y: 175, zone: '北廊前哨' },
      { id: 5,  x: 235, y: 475, zone: '南廊前哨' },
      // Mid Crypt & Sarcophagus Flanks
      { id: 6,  x: 355, y: 80,  zone: '北石棺北侧' },
      { id: 7,  x: 355, y: 280, zone: '中廊北卫' },
      { id: 8,  x: 355, y: 370, zone: '中廊南卫' },
      { id: 9,  x: 355, y: 570, zone: '南石棺南侧' },
      { id: 10, x: 520, y: 175, zone: '北交汇隘口' },
      { id: 11, x: 520, y: 475, zone: '南交汇隘口' },
      // East Portal Sanctum Defense
      { id: 12, x: 630, y: 270, zone: '传送殿西北卫' },
      { id: 13, x: 630, y: 380, zone: '传送殿西南卫' },
      { id: 14, x: 755, y: 410, zone: '圣殿南门卫' },
      { id: 15, x: 825, y: 250, zone: '传送门御卫' }
    ],
    gates: [],
    hasKing: false,
    hasOrb: false,
    hasPortal: true
  }
};
