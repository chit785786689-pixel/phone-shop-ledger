// Built-in Phone Hardware / Schematic Block Diagrams & Device Inspection Templates
// Works both via HTTP (GitHub Pages) and file:// without build tools.
(function (global) {
  'use strict';

  const DIAGRAM_BRANDS = [
    'Apple (iPhone)',
    'Samsung',
    'Xiaomi / Redmi',
    'Oppo',
    'Vivo',
    'Realme',
    'Huawei / Honor',
    'Infinix / Tecno',
    'အခြား'
  ];

  const DIAGRAM_CATEGORIES = [
    { id: 'all', label: 'အားလုံး' },
    { id: 'board', label: 'Board IC Map' },
    { id: 'charging', label: 'Charging / USB' },
    { id: 'display', label: 'Display / Backlight' },
    { id: 'power', label: 'Power / No Boot' },
    { id: 'audio', label: 'Audio / Mic / Speaker' },
    { id: 'network', label: 'Network / SIM / WiFi' },
    { id: 'camera', label: 'Camera / Sensor' }
  ];

  const INSPECTION_TEMPLATES = [
    { id: 'iphone_island', label: 'iPhone 14 Pro / 15 / 16 (Dynamic Island · 3 Cam)' },
    { id: 'iphone_notch', label: 'iPhone X / 11 / 12 / 13 (Notch · 2-3 Cam)' },
    { id: 'samsung_ultra', label: 'Samsung S22 / S23 / S24 Ultra (Boxy · Quad Cam)' },
    { id: 'android_punch', label: 'Android Punch-Hole (Samsung A / Redmi / Oppo / Vivo)' },
    { id: 'android_ring', label: 'Android Ring Camera (Honor / Vivo V / Redmi Pro)' },
    { id: 'android_drop', label: 'Android Waterdrop (Budget A / Y / C / Spark)' }
  ];

  const DAMAGE_TYPES = [
    { id: 'crack', label: 'ကွဲ/အက်', symbol: '✕', color: '#dc2626' },
    { id: 'scratch', label: 'ခြစ်ရာ', symbol: '╱', color: '#d97706' },
    { id: 'dent', label: 'ချိုင့်/ပိန်', symbol: '●', color: '#9333ea' },
    { id: 'water', label: 'ရေဝင်/စွန်း', symbol: '◆', color: '#0284c7' },
    { id: 'missing', label: 'ပျောက်/ပျက်', symbol: '▲', color: '#475569' }
  ];

  const INSPECTION_CHECKS = [
    { id: 'power_on', label: 'Power တက်' },
    { id: 'touch_ok', label: 'Touch ရ' },
    { id: 'sim_tray', label: 'SIM Tray ပါ' },
    { id: 'charge_ok', label: 'အားဝင်' },
    { id: 'biometric_ok', label: 'FaceID / Finger ရ' },
    { id: 'camera_ok', label: 'Camera ရ' },
    { id: 'opened_before', label: 'အဖုံးဖွင့်ပြီးသား' },
    { id: 'water_sign', label: 'ရေဝင်လက္ခဏာရှိ' }
  ];

  function detectInspectionTemplate(modelName) {
    const m = String(modelName || '').toLowerCase();
    if (!m) return 'android_punch';
    if (/iphone\s*(14\s*pro|15|16|17)/i.test(m)) return 'iphone_island';
    if (/iphone/i.test(m)) return 'iphone_notch';
    if (/s2[2-5]\s*ultra|note\s*20\s*ultra/i.test(m)) return 'samsung_ultra';
    if (/honor\s*x9|vivo\s*v|realme\s*1[1-3]\s*pro|redmi\s*note\s*1[2-4]\s*pro/i.test(m)) return 'android_ring';
    if (/a0[4-6]|a1[3-5]|redmi\s*[9a-c]|12c|13c|y1[5-7]|c5[1-5]|spark|hot/i.test(m)) return 'android_drop';
    return 'android_punch';
  }

  function detectBrandFromModel(modelName) {
    const m = String(modelName || '').toLowerCase();
    if (!m) return null;
    if (/iphone|ipad|apple/i.test(m)) return 'Apple (iPhone)';
    if (/samsung|galaxy|sm-/i.test(m)) return 'Samsung';
    if (/xiaomi|redmi|poco|\bmi\s*\d/i.test(m)) return 'Xiaomi / Redmi';
    if (/oppo|reno|find\s*x/i.test(m)) return 'Oppo';
    if (/vivo|iqoo/i.test(m)) return 'Vivo';
    if (/realme|narzo/i.test(m)) return 'Realme';
    if (/huawei|honor|nova|mate\s*\d/i.test(m)) return 'Huawei / Honor';
    if (/infinix|tecno|spark|camon|itel/i.test(m)) return 'Infinix / Tecno';
    return null;
  }

  // Helper to build structured circuit nodes and traces for each built-in model
  function buildModelProfile(cfg) {
    const isApple = cfg.brand === 'Apple (iPhone)';
    const vddName = isApple ? 'PP_VDD_MAIN' : 'VPH_PWR';
    const vbatName = isApple ? 'PP_BATT_VCC' : 'VBAT';
    const vbusName = isApple ? 'PP5V0_USB' : 'VBUS_5V';

    const nodes = [
      {
        id: 'cpu',
        x: 155, y: 120, w: 96, h: 72,
        code: cfg.cpuCode || 'U1000',
        name: cfg.chipset,
        role: 'CPU / AP + RAM',
        categories: ['board', 'power', 'display', 'camera'],
        voltage: isApple ? 'VDD_CPU 0.65V–1.1V' : 'VCORE 0.75V–1.05V',
        diode: cfg.cpuDiode || '0.180V – 0.320V',
        tips: 'CPU Reball မလုပ်မီ Buck Coil များ၏ Impedance နှင့် Short ရှိ/မရှိ အရင်စစ်ပါ။'
      },
      {
        id: 'nand',
        x: 270, y: 120, w: 86, h: 72,
        code: cfg.nandCode || 'U2000',
        name: cfg.storage || 'UFS / NAND',
        role: 'Storage Memory',
        categories: ['board', 'power'],
        voltage: isApple ? 'PP2V6_NAND / PP0V9' : 'VCC_UFS 2.95V / VCCQ 1.8V',
        diode: '0.350V – 0.480V',
        tips: isApple
          ? 'Boot loop / Error 4013 ဖြစ်ပါက NAND Power rail နှင့် I2C line များစစ်ပါ။'
          : 'Logo ရပ်ခြင်း / EDL ဝင်နေပါက UFS 2.95V နှင့် 1.8V Supply များစစ်ပါ။'
      },
      {
        id: 'pmic',
        x: 155, y: 215, w: 96, h: 66,
        code: cfg.pmicCode || 'U2700',
        name: cfg.pmic,
        role: 'Main Power IC (PMIC)',
        categories: ['board', 'power', 'audio', 'display'],
        voltage: `${vddName} 3.8V–4.2V · Buck 0.8V–1.8V`,
        diode: '0.320V – 0.440V (Input)',
        tips: `Power ခလုတ်နှိပ်သော်လည်း Current မဆွဲပါက PWR_KEY (1.8V) နှင့် ${vddName} Short စစ်ပါ။`
      },
      {
        id: 'chg',
        x: 270, y: 215, w: 86, h: 66,
        code: cfg.chgCode || 'U3300',
        name: cfg.chgIc,
        role: 'Charging / OVP IC',
        categories: ['board', 'charging', 'power'],
        voltage: `${vbusName} 5.0V/9.0V → ${vddName} 4.0V`,
        diode: 'VBUS: 0.480V–0.620V · D+/D-: 0.550V–0.720V',
        tips: cfg.chgTip || 'အားမဝင် / Fake Charging ဖြစ်ပါက VBUS OVP IC, Charging Coil နှင့် Battery ID/Thermistor လမ်းကြောင်းစစ်ပါ။'
      },
      {
        id: 'disp_ic',
        x: 42, y: 120, w: 92, h: 62,
        code: cfg.dispCode || 'U4100',
        name: cfg.dispIc,
        role: cfg.isOled ? 'OLED Power IC' : 'Backlight / LCD Bias',
        categories: ['board', 'display'],
        voltage: cfg.isOled ? 'ELVDD +4.6V · ELVSS -4.4V · AVDD 7.3V' : 'LED_A 18V–26V · VSP +5.5V · VSN -5.5V',
        diode: cfg.isOled ? '0.420V – 0.580V' : 'LED_A: 0.450V–0.600V · VSP/VSN: 0.500V',
        tips: cfg.isOled
          ? 'ရုပ်မထွက်ပါက Display FPC မှ 1.8V IOVCC နှင့် OLED Power IC Enable pin စစ်ပါ။'
          : 'ရုပ်ပေါ်ပြီး မီးမလင်းပါက Boost Coil, Schottky Diode နှင့် LED_A Filter များစစ်ပါ။'
      },
      {
        id: 'disp_fpc',
        x: 42, y: 40, w: 120, h: 48,
        code: cfg.dispFpc || 'J4200',
        name: 'Display / Touch FPC',
        role: 'LCD / OLED Connector',
        categories: ['board', 'display'],
        voltage: 'VIO 1.8V · Touch 3.0V · MIPI Lanes',
        diode: 'MIPI: 0.340V – 0.480V (OL = ပြတ်)',
        tips: 'Touch မရပါက Touch Reset, INT နှင့် I2C (SDA/SCL 1.8V) Pin များကို Diode Mode ဖြင့်တိုင်းပါ။'
      },
      {
        id: 'cam_fpc',
        x: 185, y: 40, w: 170, h: 48,
        code: cfg.camFpc || 'J3900',
        name: 'Rear / Front Camera FPC',
        role: 'Camera + Sensor Bus',
        categories: ['board', 'camera'],
        voltage: 'AVDD 2.8V · DVDD 1.1V · IOVDD 1.8V',
        diode: 'MIPI: 0.360V – 0.520V',
        tips: 'Camera မပွင့်/မည်းနေပါက 2.8V LDO Output နှင့် I2C Pull-up Resistor များစစ်ပါ။'
      },
      {
        id: 'rf',
        x: 380, y: 120, w: 88, h: 72,
        code: cfg.rfCode || 'U5000',
        name: cfg.rfIc || 'RF Transceiver',
        role: 'Baseband / 4G-5G RF',
        categories: ['board', 'network'],
        voltage: 'VREG_RF 1.8V / 1.2V · APT 3.4V',
        diode: '0.360V – 0.500V',
        tips: 'No Service / Baseband Unknown ဖြစ်ပါက RFFE Clock/Data နှင့် RF Power 1.8V/1.0V စစ်ပါ။'
      },
      {
        id: 'wifi',
        x: 380, y: 40, w: 88, h: 52,
        code: cfg.wifiCode || 'U5600',
        name: cfg.wifiIc || 'WiFi / BT IC',
        role: 'WiFi & Bluetooth',
        categories: ['board', 'network'],
        voltage: 'VDD_WLAN 3.3V / 1.8V',
        diode: '0.380V – 0.520V',
        tips: 'WiFi ခလုတ်မီးခိုးရောင်ဖြစ်နေပါက WiFi IC 1.8V/3.3V နှင့် Antenna Switch စစ်ပါ။'
      },
      {
        id: 'audio',
        x: 42, y: 215, w: 92, h: 66,
        code: cfg.audioCode || 'U4800',
        name: cfg.audioIc || 'Audio Codec / PA',
        role: 'Speaker / Mic / Ear',
        categories: ['board', 'audio'],
        voltage: `${vddName} 4.0V · Audio 1.8V · Mic Bias 2.2V`,
        diode: 'SPK+/SPK-: 0.420V – 0.560V',
        tips: 'အသံမထွက် / Mic မမိပါက Speaker Filter Coil များနှင့် Audio PA 4.0V Input စစ်ပါ။'
      },
      {
        id: 'batt_fpc',
        x: 155, y: 312, w: 112, h: 48,
        code: cfg.battFpc || 'J2500',
        name: 'Battery Connector',
        role: `${vbatName} / ID / NTC`,
        categories: ['board', 'charging', 'power'],
        voltage: `${vbatName} 3.85V–4.45V · NTC/ID 1.8V`,
        diode: `${vbatName}: 0.340V – 0.460V`,
        tips: 'Battery % မှားပြ / အပူလွန်သတိပေး (Temp Error) ပြပါက Battery NTC/ID လမ်းကြောင်းစစ်ပါ။'
      },
      {
        id: 'usb_fpc',
        x: 290, y: 312, w: 178, h: 48,
        code: cfg.usbFpc || 'J6400',
        name: isApple ? 'Charging Port / Sub FPC' : 'Sub-Board / Type-C FPC',
        role: 'USB VBUS / D+ D- / Mic / SPK',
        categories: ['board', 'charging', 'audio', 'network'],
        voltage: `${vbusName} 5.0V/9.0V · CC1/CC2 · SPK`,
        diode: 'VBUS: 0.480V–0.650V · CC: 0.520V',
        tips: 'Sub-Board Flex ကြိုးအဆက်ပြုတ်ခြင်း၊ ရေစားခြင်းရှိမရှိ Microscope ဖြင့် အရင်စစ်ဆေးပါ။'
      },
      {
        id: 'sim_fpc',
        x: 380, y: 215, w: 88, h: 66,
        code: cfg.simFpc || 'J5800',
        name: 'SIM / Antenna',
        role: 'SIM VSIM / CLK / RST',
        categories: ['board', 'network'],
        voltage: 'VSIM 1.8V / 3.0V (Startup pulse)',
        diode: 'SIM Pins: 0.480V – 0.680V',
        tips: 'SIM မဖတ်ပါက SIM Detect Switch နှင့် VSIM, RST, CLK, IO 4 လိုင်း Diode Mode တိုင်းပါ။'
      }
    ];

    const traces = [
      // Charging path
      { from: 'usb_fpc', to: 'chg', label: vbusName, color: '#ef4444', categories: ['charging', 'board'] },
      { from: 'chg', to: 'batt_fpc', label: vbatName, color: '#f97316', categories: ['charging', 'power', 'board'] },
      { from: 'chg', to: 'pmic', label: vddName, color: '#f59e0b', categories: ['charging', 'power', 'board'] },
      // Power path
      { from: 'pmic', to: 'cpu', label: 'BUCK_CORE', color: '#eab308', categories: ['power', 'board'] },
      { from: 'pmic', to: 'nand', label: 'VDD_MEM', color: '#eab308', categories: ['power'] },
      { from: 'pmic', to: 'disp_ic', label: 'VIO_1V8', color: '#06b6d4', categories: ['power', 'display'] },
      // Display path
      { from: 'disp_ic', to: 'disp_fpc', label: cfg.isOled ? 'ELVDD/ELVSS' : 'LED_A/VSP/VSN', color: '#f59e0b', categories: ['display', 'board'] },
      { from: 'cpu', to: 'disp_fpc', label: 'MIPI_DSI', color: '#3b82f6', categories: ['display'] },
      // Audio path
      { from: 'pmic', to: 'audio', label: 'I2S/1V8', color: '#10b981', categories: ['audio'] },
      { from: 'audio', to: 'usb_fpc', label: 'SPK/MIC', color: '#10b981', categories: ['audio'] },
      // Network path
      { from: 'pmic', to: 'rf', label: 'VREG_RF', color: '#8b5cf6', categories: ['network'] },
      { from: 'cpu', to: 'rf', label: 'RFFE/BB', color: '#3b82f6', categories: ['network'] },
      { from: 'rf', to: 'sim_fpc', label: 'SIM/ANT', color: '#a855f7', categories: ['network'] },
      { from: 'cpu', to: 'wifi', label: 'PCIe/SDIO', color: '#06b6d4', categories: ['network'] },
      // Camera path
      { from: 'cpu', to: 'cam_fpc', label: 'MIPI_CSI', color: '#06b6d4', categories: ['camera'] },
      { from: 'pmic', to: 'cam_fpc', label: 'CAM_2V8', color: '#f59e0b', categories: ['camera'] }
    ];

    const quickChecks = cfg.quickChecks || [
      { rail: vbusName, normal: '5.0V / 9.0V PD', diode: '0.480 – 0.620V', note: 'USB ကြိုးတပ်ချိန် Charging IC အဝင်' },
      { rail: vddName, normal: '3.8V – 4.2V', diode: '0.320 – 0.440V', note: 'Main Power Rail (0.000V = Short)' },
      { rail: vbatName, normal: '3.85V – 4.45V', diode: '0.340 – 0.460V', note: 'Battery Connector (+) Pin' },
      { rail: cfg.isOled ? 'ELVDD / ELVSS' : 'LED_A (Backlight)', normal: cfg.isOled ? '+4.6V / -4.4V' : '18V – 26V', diode: '0.420 – 0.580V', note: 'Display ချိတ်ထားမှ Voltage ထွက်သည်' },
      { rail: 'VIO_1V8 / I2C', normal: '1.80V', diode: '0.380 – 0.520V', note: 'Touch / Sensor / Audio Control' }
    ];

    return {
      id: cfg.id,
      builtin: true,
      brand: cfg.brand,
      model: cfg.model,
      chipset: cfg.chipset,
      pmic: cfg.pmic,
      chgIc: cfg.chgIc,
      dispIc: cfg.dispIc,
      boardType: cfg.boardType || 'Single Main + Sub-Board',
      isOled: !!cfg.isOled,
      inspectionTemplate: cfg.inspectionTemplate || detectInspectionTemplate(cfg.model),
      summary: cfg.summary,
      categories: ['board', 'charging', 'display', 'power', 'audio', 'network', 'camera'],
      nodes,
      traces,
      quickChecks
    };
  }

  const BUILTIN_DIAGRAMS = [
    // APPLE
    buildModelProfile({
      id: 'bi-ip11',
      brand: 'Apple (iPhone)',
      model: 'iPhone 11',
      chipset: 'Apple A13 Bionic',
      pmic: 'Apple 338S00509 PMIC',
      chgIc: 'SN2611A0 (Hydra) + TI Charger',
      dispIc: 'TPS65657 / Backlight Dual Driver',
      storage: 'NVMe NAND',
      rfIc: 'Intel XMM7660',
      wifiIc: 'USI 339S00647',
      audioIc: 'Cirrus 338S00411',
      boardType: 'Dual-Layer Sandwich Board',
      isOled: false,
      inspectionTemplate: 'iphone_notch',
      summary: 'LCD Backlight Dual Anode, Hydra U2 Charging IC, နှင့် Sandwich Interposer Short စစ်ဆေးရန် အဓိက Model။',
      chgTip: 'အားမဝင် / 1% ရပ် / Restart ဖြစ်ပါက Hydra (U6300) နှင့် Battery SWI Data Line ကိုစစ်ပါ။'
    }),
    buildModelProfile({
      id: 'bi-ip12',
      brand: 'Apple (iPhone)',
      model: 'iPhone 12 / 12 Pro',
      chipset: 'Apple A14 Bionic',
      pmic: 'Apple 338S00616 PMIC',
      chgIc: 'SN2611A0 (Hydra) + SN2611B1',
      dispIc: 'OLED Power PMU (ELVDD/ELVSS)',
      storage: 'NVMe NAND',
      rfIc: 'Qualcomm SDX55M 5G',
      wifiIc: 'USI 339S00761',
      audioIc: 'Cirrus 338S00537',
      boardType: 'Dual-Layer Sandwich (AP + RF)',
      isOled: true,
      inspectionTemplate: 'iphone_notch',
      summary: 'Sandwich ဘုတ်နှစ်ထပ်ကြား RF/AP Interposer ပြုတ်ခြင်း (No Service/WiFi Grey) နှင့် OLED Power စစ်ဆေးရန်။'
    }),
    buildModelProfile({
      id: 'bi-ip13',
      brand: 'Apple (iPhone)',
      model: 'iPhone 13 / 13 Pro',
      chipset: 'Apple A15 Bionic',
      pmic: 'Apple 338S00770 PMIC',
      chgIc: 'SN2611A1 + Wireless MagSafe IC',
      dispIc: '120Hz OLED Display PMU',
      storage: 'NVMe NAND',
      rfIc: 'Qualcomm SDX60M 5G',
      wifiIc: 'USI 339S00758',
      audioIc: 'Cirrus 338S00738',
      boardType: 'Dual-Layer Sandwich Board',
      isOled: true,
      inspectionTemplate: 'iphone_notch',
      summary: 'iPhone 13 Pro White/Green Screen (VGH/VGL), Charging Port Flex နှင့် VDD_MAIN Short စစ်ဆေးရန်။'
    }),
    buildModelProfile({
      id: 'bi-ip14pro',
      brand: 'Apple (iPhone)',
      model: 'iPhone 14 Pro / 14 Pro Max',
      chipset: 'Apple A16 Bionic',
      pmic: 'Apple 338S00819 PMIC',
      chgIc: 'SN2611B1 + MagSafe Charger',
      dispIc: 'LTPO OLED Display Power IC',
      storage: 'NVMe NAND',
      rfIc: 'Qualcomm SDX65M 5G',
      wifiIc: 'Broadcom 339S00916',
      audioIc: 'Cirrus 338S00843',
      boardType: 'Dual-Layer Sandwich Board',
      isOled: true,
      inspectionTemplate: 'iphone_island',
      summary: 'Dynamic Island Display FPC, 48MP Camera 2.8V LDO နှင့် 3-Minute Panic Restart (Thermal/Port Flex) စစ်ရန်။'
    }),
    buildModelProfile({
      id: 'bi-ip15pro',
      brand: 'Apple (iPhone)',
      model: 'iPhone 15 Pro / 15 Pro Max',
      chipset: 'Apple A17 Pro',
      pmic: 'Apple 338S00946 PMIC',
      chgIc: 'USB-C PD Controller (ACE3) + Charger',
      dispIc: 'LTPO OLED Display Power IC',
      storage: 'NVMe NAND',
      rfIc: 'Qualcomm SDX70M 5G',
      wifiIc: 'Broadcom WiFi 6E',
      audioIc: 'Cirrus Audio Codec',
      boardType: 'Dual-Layer Sandwich (USB-C)',
      isOled: true,
      inspectionTemplate: 'iphone_island',
      summary: 'USB Type-C ACE3 PD Controller (CC1/CC2), VBUS 5V-15V နှင့် VDD_MAIN Short ရှာရန်။',
      chgTip: 'Type-C အားမဝင်ပါက ACE3 USB-C Controller နှင့် CC1/CC2 Filter များကို Diode Mode စစ်ပါ။'
    }),

    // SAMSUNG
    buildModelProfile({
      id: 'bi-sam-a14',
      brand: 'Samsung',
      model: 'Samsung Galaxy A14 / A15',
      chipset: 'Helio G80 / G99 (MT6769 / MT6789)',
      pmic: 'MT6358 / MT6366 PMIC',
      chgIc: 'S2MU106X01 / MT6375',
      dispIc: 'LCD Backlight / AMOLED PMU',
      storage: 'eMMC / UFS 2.2',
      rfIc: 'MT6177 / MT6190',
      wifiIc: 'MT6631 WiFi/BT',
      audioIc: 'AW88261 Speaker PA',
      boardType: 'Single Main + Sub-Board',
      isOled: false,
      inspectionTemplate: 'android_drop',
      summary: 'မြန်မာနိုင်ငံတွင် အလာများသော A-Series — Sub-Board FPC ကျိုး/လွတ်ခြင်း၊ VBUS OVP နှင့် Display FPC စစ်ရန်။'
    }),
    buildModelProfile({
      id: 'bi-sam-a54',
      brand: 'Samsung',
      model: 'Samsung Galaxy A54 5G',
      chipset: 'Exynos 1380 (S5E8835)',
      pmic: 'S2MPU15 / S2MPB03',
      chgIc: 'S2MU106X01 + OVP IC',
      dispIc: 'S2DOS05 AMOLED Power IC',
      storage: 'UFS 2.2 / 3.1',
      rfIc: 'Exynos RF5510',
      wifiIc: 'Exynos W920 / S620',
      audioIc: 'TAS2562 / CS35L41',
      boardType: 'Single Main + Sub-Board',
      isOled: true,
      inspectionTemplate: 'android_punch',
      summary: 'A54 5G Type-C Moisture Error (ရေစိုသတိပေး), S2MU106 Charging နှင့် S2DOS05 AMOLED Power စစ်ဆေးရန်။',
      chgTip: 'Moisture Detected Error ပြပါက Sub-Board USB-C CC/SBU Pin များနှင့် Thermistor Resistor စစ်ပါ။'
    }),
    buildModelProfile({
      id: 'bi-sam-s23u',
      brand: 'Samsung',
      model: 'Samsung Galaxy S23 Ultra',
      chipset: 'Snapdragon 8 Gen 2 (SM8550)',
      pmic: 'PM8550 / PM8550B / PM8550VS',
      chgIc: 'MAX77705C + LN8410 Dual Fast Charge',
      dispIc: 'S2DOS05X AMOLED Driver',
      storage: 'UFS 4.0',
      rfIc: 'SDR753 5G Transceiver',
      wifiIc: 'WCN7851 WiFi 6E',
      audioIc: 'CS35L41B Dual Smart PA',
      boardType: 'Dual-Layer Stacked Board',
      isOled: true,
      inspectionTemplate: 'samsung_ultra',
      summary: 'MAX77705C PMIC/IF-PMIC, 45W Fast Charge, Dynamic AMOLED 2X Power နှင့် 200MP Camera Rails စစ်ရန်။'
    }),
    buildModelProfile({
      id: 'bi-sam-s24u',
      brand: 'Samsung',
      model: 'Samsung Galaxy S24 Ultra',
      chipset: 'Snapdragon 8 Gen 3 (SM8650)',
      pmic: 'PM8550 / PM8550VE / PMK8550',
      chgIc: 'MAX77775 + Dual Charge Pump',
      dispIc: 'AMOLED LTPO PMU',
      storage: 'UFS 4.0',
      rfIc: 'SDR753 / QET7100',
      wifiIc: 'WCN7851 WiFi 7',
      audioIc: 'CS35L45 Dual Smart PA',
      boardType: 'Dual-Layer Stacked Board',
      isOled: true,
      inspectionTemplate: 'samsung_ultra',
      summary: 'S24 Ultra MAX77775 IF-PMIC, USB-C PD Fast Charging, နှင့် Display FPC ELVDD/ELVSS စစ်ဆေးရန်။'
    }),

    // XIAOMI / REDMI
    buildModelProfile({
      id: 'bi-redmi-n11',
      brand: 'Xiaomi / Redmi',
      model: 'Redmi Note 11 / Note 12 (4G)',
      chipset: 'Snapdragon 680 / 685 (SM6225)',
      pmic: 'PM6225 + PMI632',
      chgIc: 'PMI632 + BQ25970 Fast Charge',
      dispIc: 'SM3010 AMOLED Power IC',
      storage: 'UFS 2.2',
      rfIc: 'WTR2965 / SDR660',
      wifiIc: 'WCN3950 WiFi/BT',
      audioIc: 'WCD9370 + AW88261 PA',
      boardType: 'Single Main + Sub-Board',
      isOled: true,
      inspectionTemplate: 'android_punch',
      summary: 'Redmi Note 11/12 တွင် PMI632 Charging/VPH_PWR Short နှင့် SM3010 AMOLED No Display စစ်ဆေးရန်။'
    }),
    buildModelProfile({
      id: 'bi-redmi-n13p',
      brand: 'Xiaomi / Redmi',
      model: 'Redmi Note 13 Pro (4G / 5G)',
      chipset: 'Helio G99-Ultra / Snapdragon 7s Gen 2',
      pmic: 'MT6368 / PM7325',
      chgIc: 'SC8551 / BQ25980 67W Charge Pump',
      dispIc: 'AMOLED Power IC (ELVDD/ELVSS)',
      storage: 'UFS 2.2',
      rfIc: 'MT6190 / SDR735',
      wifiIc: 'MT6631 / WCN6750',
      audioIc: 'AW88394 Dual Speaker PA',
      boardType: 'Single Main + Sub-Board',
      isOled: true,
      inspectionTemplate: 'android_ring',
      summary: '67W Turbo Charge Pump (SC8551/BQ25980), 200MP OIS Camera Supply နှင့် AMOLED Display Ways။'
    }),
    buildModelProfile({
      id: 'bi-redmi-12c',
      brand: 'Xiaomi / Redmi',
      model: 'Redmi 12 / 13C / A3',
      chipset: 'Helio G85 / G88 (MT6769)',
      pmic: 'MT6358VW PMIC',
      chgIc: 'BQ25601 / SGM41513 Charger',
      dispIc: 'SGM37604 Backlight + Bias IC',
      storage: 'eMMC 5.1',
      rfIc: 'MT6177M',
      wifiIc: 'MT6631N',
      audioIc: 'AW87359 Audio PA',
      boardType: 'Single Main + Sub-Board',
      isOled: false,
      inspectionTemplate: 'android_drop',
      summary: 'MT6769 Budget Redmi များတွင် Backlight Coil/Diode ပျက်ခြင်း၊ SGM41513 Charging နှင့် EMMC Boot စစ်ရန်။'
    }),
    buildModelProfile({
      id: 'bi-poco-x6p',
      brand: 'Xiaomi / Redmi',
      model: 'POCO X5 / X6 Pro 5G',
      chipset: 'Dimensity 8300-Ultra / SD 778G',
      pmic: 'MT6363 + MT6373',
      chgIc: 'MT6375 + Dual Charge Pump 67W',
      dispIc: 'AMOLED 120Hz PMU',
      storage: 'UFS 4.0',
      rfIc: 'MT6195 5G RF',
      wifiIc: 'MT6639 WiFi 6',
      audioIc: 'AW88261 Dual PA',
      boardType: 'Single Main + Sub-Board',
      isOled: true,
      inspectionTemplate: 'android_punch',
      summary: 'POCO Series CPU Reball (Dead Boot / No Audio / No WiFi) မလုပ်မီ PMIC Buck & VPH_PWR စစ်ဆေးရန်။'
    }),

    // OPPO
    buildModelProfile({
      id: 'bi-oppo-a18',
      brand: 'Oppo',
      model: 'Oppo A17 / A18 / A38',
      chipset: 'Helio G35 / G85 (MT6765 / MT6769)',
      pmic: 'MT6357CRV / MT6358',
      chgIc: 'BQ25601D / SGM41511 + OVP',
      dispIc: 'LM3697 / OCP2131 LCD Bias + Light',
      storage: 'eMMC 5.1',
      rfIc: 'MT6177MV',
      wifiIc: 'MT6631N',
      audioIc: 'AW87359 PA',
      boardType: 'Single Main + Sub-Board',
      isOled: false,
      inspectionTemplate: 'android_drop',
      summary: 'Oppo A-Series LCD Backlight 20V Boost, Battery Error (Temp Too Low/High) နှင့် Charging IC Ways။',
      chgTip: 'Battery Temperature Too Low/High ပြပါက Battery Connector ဘေး NTC 10K Resistor နှင့် Sub-Board စစ်ပါ။'
    }),
    buildModelProfile({
      id: 'bi-oppo-a78',
      brand: 'Oppo',
      model: 'Oppo A58 / A78 / Reno 10',
      chipset: 'Helio G85 / SD 680 / Dimensity 7050',
      pmic: 'MT6368 / PM6225',
      chgIc: 'SUPERVOOC Charge Pump + OVP',
      dispIc: 'AMOLED / LCD Power Driver',
      storage: 'UFS 2.2',
      rfIc: 'MT6190 / SDR660',
      wifiIc: 'MT6631 / WCN3950',
      audioIc: 'TFA9874 Smart PA',
      boardType: 'Single Main + Sub-Board',
      isOled: true,
      inspectionTemplate: 'android_punch',
      summary: 'SUPERVOOC 33W–67W Fast Charge မတက်ပါက USB D+/D- နှင့် VOOC MCU Communication Line စစ်ဆေးရန်။'
    }),

    // VIVO
    buildModelProfile({
      id: 'bi-vivo-y17s',
      brand: 'Vivo',
      model: 'Vivo Y16 / Y17s / Y27',
      chipset: 'Helio P35 / G85 (MT6765 / MT6769)',
      pmic: 'MT6357MRV / MT6358',
      chgIc: 'SGM41513 / BQ25601 Charger',
      dispIc: 'SGM37604 Backlight + SM5109 Bias',
      storage: 'eMMC 5.1',
      rfIc: 'MT6177M',
      wifiIc: 'MT6631',
      audioIc: 'AW87359 Audio PA',
      boardType: 'Single Main + Sub-Board',
      isOled: false,
      inspectionTemplate: 'android_drop',
      summary: 'Vivo Y-Series ရေဝင် Backlight မလင်းခြင်း၊ VSP/VSN ±5.5V ပျောက်ခြင်း နှင့် Charging OVP စစ်ဆေးရန်။'
    }),
    buildModelProfile({
      id: 'bi-vivo-v27',
      brand: 'Vivo',
      model: 'Vivo V27 / V29 5G',
      chipset: 'Dimensity 7200 / SD 778G',
      pmic: 'MT6363 / PM7325',
      chgIc: 'SC8551A 66W FlashCharge IC',
      dispIc: 'Curved AMOLED Power IC',
      storage: 'UFS 3.1',
      rfIc: 'MT6195 / SDR735',
      wifiIc: 'MT6639 / WCN6750',
      audioIc: 'CS35L41 Smart PA',
      boardType: 'Single Main + Sub-Board',
      isOled: true,
      inspectionTemplate: 'android_ring',
      summary: 'Curved AMOLED ELVDD/ELVSS, 66W FlashCharge Pump နှင့် 50MP Aura Light Camera Power Rails။'
    }),

    // REALME
    buildModelProfile({
      id: 'bi-realme-c55',
      brand: 'Realme',
      model: 'Realme C53 / C55 / C67',
      chipset: 'Unisoc T612 / Helio G88 / SD 685',
      pmic: 'SC2730 / MT6358 / PM6225',
      chgIc: 'SGM41542 + 33W Charge Pump',
      dispIc: 'LCD Backlight & Bias IC',
      storage: 'eMMC / UFS 2.2',
      rfIc: 'SR3595 / MT6177',
      wifiIc: 'UMW2652 / MT6631',
      audioIc: 'AW87390 Speaker PA',
      boardType: 'Single Main + Sub-Board',
      isOled: false,
      inspectionTemplate: 'android_punch',
      summary: 'Realme C-Series 33W SUPERVOOC Charging, LCD Backlight နှင့် Power Key/Fingerprint Flex Ways။'
    }),

    // HUAWEI / HONOR
    buildModelProfile({
      id: 'bi-honor-x9b',
      brand: 'Huawei / Honor',
      model: 'Honor X7b / X8b / X9b 5G',
      chipset: 'Snapdragon 680 / SD 6 Gen 1',
      pmic: 'PM6225 / PM6450',
      chgIc: 'SC8541 35W SuperCharge + OVP',
      dispIc: 'AMOLED Power IC (ELVDD/ELVSS)',
      storage: 'UFS 2.2 / 3.1',
      rfIc: 'SDR660 / SDR735',
      wifiIc: 'WCN3950 / WCN6750',
      audioIc: 'AW88261 Smart PA',
      boardType: 'Single Main + Sub-Board',
      isOled: true,
      inspectionTemplate: 'android_ring',
      summary: 'Honor X-Series Curved AMOLED Power, SuperCharge 35W နှင့် Battery ID/Thermistor စစ်ဆေးရန်။'
    }),

    // INFINIX / TECNO
    buildModelProfile({
      id: 'bi-infinix-n30',
      brand: 'Infinix / Tecno',
      model: 'Infinix Hot 30 / Note 30 / Tecno Spark 20',
      chipset: 'Helio G88 / G99 (MT6769 / MT6789)',
      pmic: 'MT6358 / MT6366',
      chgIc: 'MT6375 / BQ25890H 45W Bypass Charge',
      dispIc: 'SGM37604 Backlight + Bias IC',
      storage: 'UFS 2.2',
      rfIc: 'MT6177 / MT6190',
      wifiIc: 'MT6631N',
      audioIc: 'AW88261 JBL Dual PA',
      boardType: 'Single Main + Sub-Board',
      isOled: false,
      inspectionTemplate: 'android_punch',
      summary: 'Infinix/Tecno MTK Series — Sub-Board Type-C Charging, 45W Bypass Charging IC နှင့် LCD Backlight Ways။'
    })
  ];

  // Render Interactive Hardware PCB / Block Schematic SVG
  function renderHardwareSvg(diagram, activeCategory, selectedNodeId) {
    const cat = activeCategory || 'board';
    const nodeMap = {};
    diagram.nodes.forEach(n => { nodeMap[n.id] = n; });

    function trunc(str, maxChars) {
      const s = String(str || '');
      return s.length > maxChars ? s.slice(0, Math.max(4, maxChars - 1)) + '…' : s;
    }

    function hitsAnyNode(px, py, hw, hh) {
      return diagram.nodes.some(n => (
        px + hw > n.x - 2 && px - hw < n.x + n.w + 2 &&
        py + hh > n.y - 2 && py - hh < n.y + n.h + 2
      ));
    }

    const traceLines = [];
    const tracePills = [];
    const placedPills = [];

    diagram.traces.forEach(tr => {
      const a = nodeMap[tr.from];
      const b = nodeMap[tr.to];
      if (!a || !b) return;
      const active = cat === 'board'
        ? tr.categories.includes('board')
        : tr.categories.includes(cat);
      const isHighlighted = active && selectedNodeId && (tr.from === selectedNodeId || tr.to === selectedNodeId);
      const opacity = isHighlighted ? 1 : (active ? 0.9 : 0.12);
      const strokeW = isHighlighted ? 3.2 : (active ? 2.4 : 1.1);
      const x1 = a.x + a.w / 2;
      const y1 = a.y + a.h / 2;
      const x2 = b.x + b.w / 2;
      const y2 = b.y + b.h / 2;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const pathD = `M ${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`;

      traceLines.push(`
        <g opacity="${opacity}">
          <path d="${pathD}" fill="none" stroke="${tr.color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" ${isHighlighted ? 'stroke-dasharray="6 3"' : ''} />
          <circle cx="${x1}" cy="${y1}" r="2.8" fill="${tr.color}" />
          <circle cx="${x2}" cy="${y2}" r="2.8" fill="${tr.color}" />
        </g>
      `);

      const showLabel = active && (cat !== 'board' || isHighlighted);
      if (showLabel) {
        const lbl = trunc(tr.label, 12);
        const pw = Math.max(46, lbl.length * 5.2 + 12);
        const ph = 14;
        // Try midpoint, then horizontal gap channels (y=104, 203, 297) or x offsets to avoid overlapping IC boxes
        const candidates = [
          [mx, my],
          [mx, 104],
          [mx, 203],
          [mx, 297],
          [(x1 + mx) / 2, y1],
          [(x2 + mx) / 2, y2],
          [mx, 296]
        ];
        let best = null;
        for (let i = 0; i < candidates.length; i++) {
          const [cx, cy] = candidates[i];
          const clampedX = Math.max(24 + pw / 2, Math.min(486 - pw / 2, cx));
          const clampedY = Math.max(36, Math.min(358, cy));
          const overlapsNode = hitsAnyNode(clampedX, clampedY, pw / 2, ph / 2);
          const overlapsPill = placedPills.some(p => Math.abs(p.x - clampedX) < (p.w + pw) / 2 + 2 && Math.abs(p.y - clampedY) < ph + 2);
          if (!overlapsNode && !overlapsPill) {
            best = { x: clampedX, y: clampedY, w: pw };
            break;
          }
        }
        if (best) {
          placedPills.push(best);
          tracePills.push(`
            <g>
              <rect x="${(best.x - pw / 2).toFixed(1)}" y="${(best.y - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph}" rx="4" fill="#0f172a" stroke="${tr.color}" stroke-width="1.1" />
              <text x="${best.x.toFixed(1)}" y="${(best.y + 2.8).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="8" font-family="monospace" font-weight="700">${lbl}</text>
            </g>
          `);
        }
      }
    });

    const clipDefs = diagram.nodes.map(n => `
      <clipPath id="clip-${diagram.id}-${n.id}">
        <rect x="${n.x + 4}" y="${n.y + 2}" width="${n.w - 8}" height="${n.h - 4}" rx="3" />
      </clipPath>
    `).join('');

    const nodesSvg = diagram.nodes.map(n => {
      const inCat = cat === 'board' || n.categories.includes(cat);
      const isSelected = n.id === selectedNodeId;
      const isFpc = n.id.endsWith('_fpc');
      const fill = isSelected
        ? '#1d4ed8'
        : (isFpc ? '#1e293b' : '#0f172a');
      const stroke = isSelected
        ? '#60a5fa'
        : (inCat ? (isFpc ? '#f59e0b' : '#38bdf8') : '#334155');
      const op = isSelected || inCat ? 1 : 0.35;
      const maxNameChars = Math.floor((n.w - 14) / 6.0);
      const maxRoleChars = Math.floor((n.w - 14) / 5.2);
      return `
        <g class="hw-node cursor-pointer" data-node-id="${n.id}" opacity="${op}">
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${isFpc ? 4 : 7}" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? 2.5 : 1.6}" />
          ${!isFpc ? `<circle cx="${n.x + 7}" cy="${n.y + 7}" r="2" fill="#94a3b8" />` : ''}
          <g clip-path="url(#clip-${diagram.id}-${n.id})">
            <text x="${n.x + n.w / 2}" y="${n.y + (n.h > 55 ? 21 : 16)}" text-anchor="middle" fill="#93c5fd" font-size="8.5" font-family="monospace" font-weight="700">${n.code}</text>
            <text x="${n.x + n.w / 2}" y="${n.y + (n.h > 55 ? 37 : 30)}" text-anchor="middle" fill="#f8fafc" font-size="8.5" font-weight="700">${trunc(n.name, maxNameChars)}</text>
            <text x="${n.x + n.w / 2}" y="${n.y + (n.h > 55 ? 52 : 41)}" text-anchor="middle" fill="#94a3b8" font-size="7.5">${trunc(n.role, maxRoleChars)}</text>
          </g>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 510 390" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="pcbGrid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="0.6"/>
          </pattern>
          ${clipDefs}
        </defs>
        <!-- PCB Substrate -->
        <rect x="8" y="8" width="494" height="374" rx="16" fill="#0b3b2e" stroke="#10b981" stroke-width="2" />
        <rect x="14" y="14" width="482" height="362" rx="12" fill="url(#pcbGrid)" />
        <!-- Screw / Ground Mounting Holes -->
        <circle cx="24" cy="24" r="5" fill="#0f172a" stroke="#eab308" stroke-width="2" />
        <circle cx="486" cy="24" r="5" fill="#0f172a" stroke="#eab308" stroke-width="2" />
        <circle cx="24" cy="366" r="5" fill="#0f172a" stroke="#eab308" stroke-width="2" />
        <circle cx="486" cy="366" r="5" fill="#0f172a" stroke="#eab308" stroke-width="2" />
        <!-- Board Title Silkscreen -->
        <text x="255" y="27" text-anchor="middle" fill="#a7f3d0" font-size="9.5" font-family="monospace" font-weight="700">${trunc(`${diagram.model.toUpperCase()} · ${diagram.boardType.toUpperCase()}`, 62)}</text>
        <!-- Signal & Power Traces -->
        ${traceLines.join('')}
        <!-- Components & Connectors -->
        ${nodesSvg}
        <!-- Collision-Free Active Trace Badges -->
        ${tracePills.join('')}
        <!-- Footer Legend -->
        <text x="255" y="376" text-anchor="middle" fill="#6ee7b7" font-size="8.5" font-family="monospace">IC သို့မဟုတ် Connector ကိုနှိပ်၍ Voltage နှင့် Diode Mode တန်ဖိုးကြည့်ပါ</text>
      </svg>
    `;
  }

  // Render Device Physical Inspection SVG (Front + Back) for Repair Intake & Printable Slip
  function renderInspectionSvg(templateId, markers, options) {
    const opts = options || {};
    const tpl = templateId || 'android_punch';
    const isBoxy = tpl === 'samsung_ultra';
    const rx = isBoxy ? 8 : 22;
    const strokeCol = opts.printMode ? '#1e293b' : 'currentColor';
    const bodyFill = opts.printMode ? '#f8fafc' : 'var(--background)';
    const screenFill = opts.printMode ? '#ffffff' : 'var(--card)';
    const camFill = opts.printMode ? '#e2e8f0' : 'var(--secondary)';
    const list = Array.isArray(markers) ? markers : [];

    // Front cutout by template
    let frontCutout = '<circle cx="85" cy="30" r="4" fill="#334155" />';
    if (tpl === 'iphone_island') {
      frontCutout = '<rect x="64" y="25" width="42" height="10" rx="5" fill="#0f172a" />';
    } else if (tpl === 'iphone_notch') {
      frontCutout = '<path d="M 55 18 L 115 18 L 112 29 Q 111 33 106 33 L 64 33 Q 59 33 58 29 Z" fill="#0f172a" />';
    } else if (tpl === 'android_drop') {
      frontCutout = '<path d="M 75 18 Q 85 33 95 18 Z" fill="#0f172a" /><circle cx="85" cy="24" r="3" fill="#475569" />';
    }

    // Back camera layout by template
    let backCam = '';
    if (tpl === 'iphone_island' || tpl === 'iphone_notch') {
      backCam = `
        <rect x="215" y="26" width="46" height="48" rx="10" fill="${camFill}" stroke="${strokeCol}" stroke-width="1.2" />
        <circle cx="228" cy="39" r="8" fill="#1e293b" stroke="${strokeCol}" stroke-width="1" />
        <circle cx="228" cy="61" r="8" fill="#1e293b" stroke="${strokeCol}" stroke-width="1" />
        <circle cx="248" cy="50" r="8" fill="#1e293b" stroke="${strokeCol}" stroke-width="1" />
        <circle cx="248" cy="35" r="2.8" fill="#f59e0b" />
      `;
    } else if (tpl === 'samsung_ultra') {
      backCam = `
        <circle cx="226" cy="36" r="7.5" fill="#1e293b" stroke="${strokeCol}" stroke-width="1" />
        <circle cx="226" cy="56" r="7.5" fill="#1e293b" stroke="${strokeCol}" stroke-width="1" />
        <circle cx="226" cy="76" r="7.5" fill="#1e293b" stroke="${strokeCol}" stroke-width="1" />
        <circle cx="244" cy="46" r="4.5" fill="#1e293b" />
        <circle cx="244" cy="64" r="4.5" fill="#1e293b" />
      `;
    } else if (tpl === 'android_ring') {
      backCam = `
        <circle cx="265" cy="58" r="26" fill="${camFill}" stroke="${strokeCol}" stroke-width="1.3" />
        <circle cx="255" cy="49" r="6.5" fill="#1e293b" />
        <circle cx="275" cy="49" r="6.5" fill="#1e293b" />
        <circle cx="255" cy="68" r="6.5" fill="#1e293b" />
        <circle cx="275" cy="68" r="4" fill="#f59e0b" />
      `;
    } else {
      backCam = `
        <rect x="215" y="26" width="26" height="62" rx="10" fill="${camFill}" stroke="${strokeCol}" stroke-width="1.2" />
        <circle cx="228" cy="40" r="6.5" fill="#1e293b" />
        <circle cx="228" cy="58" r="6.5" fill="#1e293b" />
        <circle cx="228" cy="75" r="4.5" fill="#1e293b" />
        <circle cx="248" cy="46" r="3" fill="#f59e0b" />
      `;
    }

    const damageMap = {};
    DAMAGE_TYPES.forEach(d => { damageMap[d.id] = d; });

    const markerSvg = list.map((m, i) => {
      const dmg = damageMap[m.type] || DAMAGE_TYPES[0];
      const baseX = m.side === 'back' ? 200 : 20;
      const cx = baseX + (Number(m.x) || 0.5) * 130;
      const cy = 14 + (Number(m.y) || 0.5) * 246;
      return `
        <g class="insp-pin ${opts.interactive ? 'cursor-pointer' : ''}" data-pin-idx="${i}">
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9" fill="${dmg.color}" fill-opacity="0.92" stroke="#ffffff" stroke-width="1.5" />
          <text x="${cx.toFixed(1)}" y="${(cy + 3.2).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="700">${i + 1}</text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 350 286" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
        <!-- FRONT PHONE -->
        <g class="insp-surface" data-side="front">
          <rect x="20" y="14" width="130" height="246" rx="${rx}" fill="${bodyFill}" stroke="${strokeCol}" stroke-width="2" />
          <rect x="26" y="20" width="118" height="234" rx="${Math.max(4, rx - 5)}" fill="${screenFill}" stroke="${strokeCol}" stroke-opacity="0.35" stroke-width="1" />
          ${frontCutout}
          <!-- Side buttons -->
          <rect x="17" y="62" width="3" height="20" rx="1" fill="${strokeCol}" opacity="0.6" />
          <rect x="17" y="88" width="3" height="20" rx="1" fill="${strokeCol}" opacity="0.6" />
          <rect x="150" y="74" width="3" height="28" rx="1" fill="${strokeCol}" opacity="0.6" />
          <!-- Charging port hint -->
          <rect x="74" y="258" width="22" height="3" rx="1.5" fill="${strokeCol}" opacity="0.55" />
          <text x="85" y="278" text-anchor="middle" fill="${strokeCol}" font-size="11" font-weight="700">အရှေ့ (Front)</text>
        </g>

        <!-- BACK PHONE -->
        <g class="insp-surface" data-side="back">
          <rect x="200" y="14" width="130" height="246" rx="${rx}" fill="${bodyFill}" stroke="${strokeCol}" stroke-width="2" />
          ${backCam}
          <!-- Logo / Wireless coil hint -->
          <circle cx="265" cy="142" r="22" fill="none" stroke="${strokeCol}" stroke-opacity="0.18" stroke-width="1.2" stroke-dasharray="4 3" />
          <!-- Side buttons -->
          <rect x="197" y="74" width="3" height="28" rx="1" fill="${strokeCol}" opacity="0.6" />
          <rect x="330" y="62" width="3" height="20" rx="1" fill="${strokeCol}" opacity="0.6" />
          <rect x="330" y="88" width="3" height="20" rx="1" fill="${strokeCol}" opacity="0.6" />
          <text x="265" y="278" text-anchor="middle" fill="${strokeCol}" font-size="11" font-weight="700">အနောက် (Back)</text>
        </g>

        <!-- DAMAGE MARKERS -->
        ${markerSvg}
      </svg>
    `;
  }

  // IndexedDB store for user-uploaded high-resolution custom diagrams (PNG/JPG/WebP) + metadata
  const DB_NAME = 'mm_phone_shop_diagrams_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'custom_diagrams';

  function openDiagramDb() {
    return new Promise((resolve, reject) => {
      if (!global.indexedDB) return reject(new Error('No IndexedDB'));
      const req = global.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  const DiagramStore = {
    async getAll() {
      try {
        const db = await openDiagramDb();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => reject(req.error);
        });
      } catch (_) {
        try {
          const raw = localStorage.getItem('mm_phone_shop_custom_diagrams_v1');
          return raw ? JSON.parse(raw) : [];
        } catch (__) {
          return [];
        }
      }
    },
    async save(item) {
      try {
        const db = await openDiagramDb();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(item);
          tx.oncomplete = () => resolve(item);
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) {
        const all = await this.getAll();
        const idx = all.findIndex(x => x.id === item.id);
        if (idx >= 0) all[idx] = item;
        else all.unshift(item);
        try { localStorage.setItem('mm_phone_shop_custom_diagrams_v1', JSON.stringify(all)); } catch (__) {}
        return item;
      }
    },
    async remove(id) {
      try {
        const db = await openDiagramDb();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) {
        const all = (await this.getAll()).filter(x => x.id !== id);
        try { localStorage.setItem('mm_phone_shop_custom_diagrams_v1', JSON.stringify(all)); } catch (__) {}
      }
    },
    async replaceAll(items) {
      const list = Array.isArray(items) ? items : [];
      try {
        const db = await openDiagramDb();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.clear();
          list.forEach(item => { if (item && item.id) store.put(item); });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) {
        try { localStorage.setItem('mm_phone_shop_custom_diagrams_v1', JSON.stringify(list)); } catch (__) {}
      }
    }
  };

  global.PhoneDiagrams = {
    BRANDS: DIAGRAM_BRANDS,
    CATEGORIES: DIAGRAM_CATEGORIES,
    INSPECTION_TEMPLATES,
    DAMAGE_TYPES,
    INSPECTION_CHECKS,
    BUILTIN: BUILTIN_DIAGRAMS,
    detectInspectionTemplate,
    detectBrandFromModel,
    renderHardwareSvg,
    renderInspectionSvg,
    store: DiagramStore
  };
})(window);
