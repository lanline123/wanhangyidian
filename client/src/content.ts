// Real company content from the Universal Aerial Power （万航益电） company
// profile (A06.pdf, supplied by the owner 2026-12-13). Figures are recorded
// as published in the profile, including its stated values where they differ
// between pages (e.g. 206/209 kWh). Doubtful case savings amounts and
// third-party cases from the profile are deliberately not published.

import { BODY_TR, BODY_TR_HANT } from "./translations";
import { cmsText, cmsVersion } from "./cms";

// Real product / application / case photos extracted from the company
// profile (A06.pdf) supplied by the owner; copied into client assets.
import vehiclePackImg from "./assets/products/vehicle-pack.webp";
import vehiclePack2Img from "./assets/products/vehicle-pack-2.webp";
import starterBatteryImg from "./assets/products/starter-battery.webp";
import mowerPackImg from "./assets/products/mower-pack.webp";
import tractorPackImg from "./assets/products/tractor-pack.webp";
import ess261CabinetImg from "./assets/products/ess-261-cabinet.webp";
import pvEssIntegratedImg from "./assets/products/pv-ess-integrated.webp";
import essInternalImg from "./assets/products/ess-internal.webp";
import mobileEssImg from "./assets/products/mobile-ess.webp";
import mobileEss2Img from "./assets/products/mobile-ess-2.webp";
import baseStationImg from "./assets/products/base-station.webp";
import baseStation2Img from "./assets/products/base-station-2.webp";
import residential5Img from "./assets/products/residential-5kwh.webp";
import residential10Img from "./assets/products/residential-10kwh.webp";
import residential16Img from "./assets/products/residential-16kwh.webp";
import residentialWallImg from "./assets/products/residential-wall.webp";
import homeAllInOneImg from "./assets/products/home-5kwh-all-in-one.webp";
import homeAllInOneSideImg from "./assets/products/home-5kwh-all-in-one-side.webp";
import homeAllInOneSceneImg from "./assets/products/home-5kwh-all-in-one-scene.webp";
import residentialSceneImg from "./assets/products/residential-scene.webp";
import mobileConstructionSceneImg from "./assets/products/mobile-construction-scene.webp";
import portable1Img from "./assets/products/portable-1kwh.webp";
import portable1SideImg from "./assets/products/portable-1kwh-side.webp";
import portable1SilverImg from "./assets/products/portable-1kwh-silver.webp";
import portable2Img from "./assets/products/portable-2kwh.webp";
import portable2BackImg from "./assets/products/portable-2kwh-back.webp";
import portable2SilverImg from "./assets/products/portable-2kwh-silver.webp";
import portable45Img from "./assets/products/portable-45kwh.webp";
import portable45TrolleyImg from "./assets/products/portable-45kwh-trolley.webp";
import ess522Img from "./assets/products/ess-522-cabinet.webp";
import appTractorImg from "./assets/applications/tractor.webp";
import appMowerImg from "./assets/applications/mower-vehicle.webp";
import appTrucksImg from "./assets/applications/trucks.webp";
import appLowSpeedImg from "./assets/applications/low-speed-vehicle.webp";
import appEMotorcycleImg from "./assets/applications/e-motorcycle.webp";
import appGolfCartImg from "./assets/applications/golf-cart.webp";
import appDroneImg from "./assets/applications/drone.webp";
import appBoatImg from "./assets/applications/boat.webp";
import appPvChargingImg from "./assets/applications/pv-charging.webp";
import appResidentialSolarImg from "./assets/applications/residential-solar.webp";
import appHomeBackupImg from "./assets/applications/home-backup.webp";
import appBalconySolarImg from "./assets/applications/balcony-solar.webp";
import casePvStationImg from "./assets/cases/pv-charging-station.webp";
import caseEssAerialImg from "./assets/cases/ess-aerial.webp";
import caseHotelImg from "./assets/cases/hotel-ess.webp";
import caseEssCabinetsImg from "./assets/cases/ess-cabinets.webp";
import caseTextile2Img from "./assets/cases/textile-ess-2.webp";
import caseOverseasComplexImg from "./assets/cases/overseas-complex.webp";
import caseLowCarbonParkImg from "./assets/cases/low-carbon-park.webp";
import caseStandard215Img from "./assets/cases/standard-215.webp";

export const BRAND = "Universal Aerial Power";
export const BRAND_CN = "万航益电";
export const COMPANY_EN = "Anhui Universal Aerial Power Co., Ltd.";
export const COMPANY_CN = "安徽万航益电新能源有限公司";
export const SLOGAN = "Driving the energy revolution, Create a Better Life.";
export const CONTACT_EMAIL = "lichunsong@universalah.com";
export const CONTACT_PHONE = "+86 552-7158818";
export const ADDRESS_EN =
  "Building 3, Yuhui New Material Industrial Park, Xinghua Road, Changqing Township, Yuhui District, Bengbu Area, China (Anhui) Pilot Free Trade Zone";
export const ADDRESS_CN =
  "中国（安徽）自由贸易试验区蚌埠片区禹会区长青乡兴华路禹会新型材料产业园3号楼1层101";

export type CatKey = "catPower" | "catSmall" | "catCommercial" | "catResidential" | "catMobile";
export const CATEGORIES: CatKey[] = ["catPower", "catSmall", "catCommercial", "catResidential", "catMobile"];

export interface BiText { en: string; zh: string }
/** One specification table. Voltage (V), capacity (Ah) and energy (kWh)
 *  always get their own column or row — never concatenated. */
export interface SpecTable {
  title?: BiText;
  columns: BiText[];
  rows: (string | BiText)[][];
}
export interface ProductImage { src: string; alt: BiText }
export interface Product {
  id: string;
  category: CatKey;
  featured?: boolean;
  name: BiText;
  tagline: BiText;
  /** Card summary, values separated: "115.2 V · 100 Ah · 11.52 kWh". */
  headline: string;
  image: ProductImage;
  gallery?: ProductImage[];
  features?: BiText[];
  specTables: SpecTable[];
}

const L = (en: string, zh: string): BiText => ({ en, zh });

/* Shared spec-table column / row labels */
const C = {
  model: L("Model", "型号"),
  variant: L("Variant", "型号"),
  voltage: L("Rated Voltage", "额定电压"),
  capacity: L("Rated Capacity", "额定容量"),
  energy: L("Rated Energy", "额定电量"),
  dimensions: L("Dimensions (L × W × H)", "尺寸（长 × 宽 × 高）"),
  weight: L("Weight", "重量"),
  parameter: L("Parameter", "参数"),
  specification: L("Specification", "规格"),
};
const variantsTitle = L("Models & ratings", "型号与额定参数");
const generalTitle = L("General specifications", "通用规格");
const paramTable = (rows: (string | BiText)[][], title?: BiText): SpecTable => ({
  title, columns: [C.parameter, C.specification], rows,
});

export const PRODUCTS: Product[] = [
  {
    id: "vehicle-lfp-pack", category: "catPower", featured: true,
    name: L("Passenger & Commercial Vehicle LFP PACK", "乘用/商用车 LFP PACK"),
    tagline: L(
      "LFP power packs for passenger and commercial vehicles, with heating film and IP67 sealing across the range.",
      "乘用与商用车磷酸铁锂动力 PACK，全系带加热膜、IP67 防护。"),
    headline: "76.8–332.8 V · 8–34.6 kWh",
    image: { src: vehiclePackImg, alt: L("Vehicle LFP battery pack, sealed black enclosure", "车用 LFP 电池包，黑色密封壳体") },
    gallery: [
      { src: vehiclePack2Img, alt: L("Vehicle battery pack, alternate view", "车用电池包，另一视角") },
    ],
    specTables: [
      {
        title: variantsTitle,
        columns: [C.variant, C.voltage, C.capacity, C.energy, C.dimensions],
        rows: [
          [L("Variant 1", "型号一"), "115.2 V", "100 Ah", "11.52 kWh", "1098 × 908 × 179 mm"],
          [L("Variant 2", "型号二"), "115.2 V", "200 Ah", "23.04 kWh", "1378.3 × 896 × 162 mm"],
          [L("Variant 3", "型号三"), "332.8 V", "104 Ah", "34.6 kWh", "1355 × 890 × 270 mm"],
          [L("Variant 4", "型号四"), "76.8 V", "104 Ah", "8 kWh", "1088 × 612 × 162 mm"],
        ],
      },
      paramTable([
        [L("Chemistry", "电芯体系"), L("LFP (lithium iron phosphate)", "LFP（磷酸铁锂）")],
        [L("Operating temperature", "工作温度"), "-20 – 55 °C"],
        [L("Heating", "加热"), L("Heating film", "加热膜")],
        [L("Protection", "防护等级"), "IP67"],
      ], generalTitle),
    ],
  },
  {
    id: "parking-start-battery", category: "catSmall",
    name: L("Parking & Starting Battery", "顶流器 / 驻启电池"),
    tagline: L(
      "24 V and 36 V parking and starting batteries for trucks and special vehicles.",
      "货车与特种车辆用 24 V、36 V 驻启电池系列。"),
    headline: "25.6–38.4 V · 3.6–7.168 kWh",
    image: { src: starterBatteryImg, alt: L("Parking and starting battery with display panel", "带显示屏的驻启电池") },
    specTables: [
      {
        title: variantsTitle,
        columns: [C.model, C.voltage, C.energy, C.dimensions],
        rows: [
          ["24-230", "25.6 V", "5.88 kWh", "513 × 220 × 280 mm"],
          ["24-150", "25.6 V", "3.6 kWh", "480 × 217 × 280 mm"],
          ["24-280", "25.6 V", "7.168 kWh", "470 × 353 × 230 mm"],
          ["24-150", "25.6 V", "3.84 kWh", "353 × 270 × 238 mm"],
          ["36-150", "38.4 V", "5.76 kWh", "353 × 372 × 238 mm"],
        ],
      },
    ],
  },
  {
    id: "laser-mower-battery", category: "catSmall",
    name: L("Laser Mower Battery", "激光割草机电池"),
    tagline: L(
      "High-voltage prismatic LFP pack for laser-guided mowing equipment.",
      "激光割草机用高压方形磷酸铁锂电池包。"),
    headline: "320 V · 9.81 kWh",
    features: [
      L("Built for harsh environments", "适应恶劣环境"),
      L("Modular design, safe and reliable", "模组设计，安全可靠"),
      L("Highly standardized, broadly compatible", "标准化程度高，通用性强"),
    ],
    image: { src: mowerPackImg, alt: L("Laser mower battery pack", "激光割草机电池包") },
    specTables: [
      paramTable([
        [C.voltage, "320 V"],
        [C.capacity, "30 / 27 Ah"],
        [C.energy, "9.81 kWh"],
        [L("Chemistry", "电芯体系"), L("Prismatic LFP", "方形磷酸铁锂")],
        [L("Operating temperature", "工作温度"), "-30 – 55 °C"],
        [L("Heating", "加热"), L("Heating film", "加热膜")],
        [L("Protection", "防护等级"), "IP67"],
      ]),
    ],
  },
  {
    id: "autonomous-tractor-battery", category: "catSmall", featured: true,
    name: L("Autonomous Electric Tractor Battery", "无人电动拖拉机电池"),
    tagline: L(
      "537.6 V prismatic LFP system for autonomous electric tractors, scalable from 123 kWh to 369 kWh.",
      "无人电动拖拉机 537.6 V 方形磷酸铁锂系统，电量 123–369 kWh 可扩展。"),
    headline: "537.6 V · 123–369 kWh",
    features: [
      L("Built for harsh environments", "适应恶劣环境"),
      L("Modular design, safe and reliable", "模组设计，安全可靠"),
      L("Highly standardized, broadly compatible", "标准化程度高，通用性强"),
    ],
    image: { src: tractorPackImg, alt: L("Autonomous electric tractor battery pack", "无人电动拖拉机电池包") },
    specTables: [
      paramTable([
        [C.voltage, "537.6 V"],
        [L("Rated Energy options", "额定电量选项"), "123 / 246 / 369 kWh"],
        [L("Chemistry", "电芯体系"), L("Prismatic LFP", "方形磷酸铁锂")],
        [L("Operating temperature", "工作温度"), "-30 – 55 °C"],
        [L("Heating", "加热"), L("Heating film", "加热膜")],
        [L("Protection", "防护等级"), "IP67"],
      ]),
    ],
  },
  {
    id: "ess-261-liquid-cooled", category: "catCommercial", featured: true,
    name: L("261 kWh Liquid-Cooled C&I Storage System", "261 kWh 工商储分布式液冷储能系统"),
    tagline: L(
      "Distributed liquid-cooled storage cabinet for commercial and industrial peak shaving, demand response and backup.",
      "工商储分布式液冷储能柜，用于削峰填谷、需求响应与应急供电。"),
    headline: "261 kWh · 125 kW AC",
    image: { src: ess261CabinetImg, alt: L("261 kWh liquid-cooled storage cabinet with Universal Aerial Power branding", "261 kWh 液冷储能柜，带万航益电标识") },
    specTables: [
      paramTable([
        [C.energy, "261 kWh"],
        [L("AC rated power", "交流额定功率"), "125 kW"],
        [L("Voltage range", "电压范围"), "702 – 936 V"],
        [L("Cell", "电芯"), "LFP · 314 Ah"],
        [L("Pack energy", "电池包电量"), "52.2 kWh"],
        [L("Pack configuration", "电池包配置"), "1P52S"],
        [L("System configuration", "系统配置"), "1P260S"],
        [L("Current THD", "电流畸变率"), "≤ 3%"],
        [L("Grid connection", "电网接入"), L("380 / 400 V, three-phase four-wire", "380 / 400 V，三相四线")],
        [L("Power factor", "功率因数"), "-1 – 1"],
        [L("Frequency", "频率"), "50 Hz"],
        [L("Cooling", "冷却方式"), L("Liquid cooling", "液冷")],
      ]),
    ],
  },
  {
    id: "pv-storage-charging-unit", category: "catCommercial",
    name: L("206 / 209 kWh PV-Storage-Charging Unit", "206 / 209 kWh 光储充一体机"),
    tagline: L(
      "Integrated photovoltaic, storage and charging unit for charging stations and microgrids.",
      "光伏、储能与充电一体化设备，适用于充电站与微电网。"),
    headline: "665.6 V · 314 Ah · 209 kWh",
    image: { src: pvEssIntegratedImg, alt: L("PV-storage-charging integrated unit", "光储充一体机") },
    specTables: [
      paramTable([
        [C.voltage, "665.6 V"],
        [C.capacity, "314 Ah"],
        [C.energy, "209 kWh"],
        [L("Chemistry", "电芯体系"), L("LFP (lithium iron phosphate)", "LFP（磷酸铁锂）")],
        [L("Rated charging current", "额定充电电流"), "157 A"],
        [L("Rated discharging current", "额定放电电流"), "157 A"],
        [L("DC voltage range", "直流电压范围"), "600 – 1000 V"],
        [L("Max. current", "最大电流"), "198 A"],
        [L("Max. DC power", "最大直流功率"), "125 kW"],
        [L("Rated AC power", "额定交流功率"), "125 kVA"],
        [L("Allowed grid voltage", "允许电网电压"), "380 / 400 V (-15% – +15%)"],
        [L("Overload capability", "过载能力"), L("1.1× long-term, 1.2× for 1 min", "1.1 倍长期，1.2 倍 1 min")],
        [L("AC connection", "交流接入方式"), L("Three-phase four-wire", "三相四线")],
        [C.dimensions, "520 × 200 × 680 mm"],
      ]),
    ],
  },
  {
    id: "diesel-storage-system", category: "catCommercial",
    name: L("76.8 / 153.6 kWh Diesel-Storage System", "76.8 / 153.6 kWh 柴储系统"),
    tagline: L(
      "Air-cooled storage paired with diesel generation for resilient site power.",
      "与柴油发电配套的风冷储能系统，保障站点供电可靠性。"),
    headline: "768 V · 200 Ah · 153.6 kWh",
    features: [
      L("High-power design for demanding charge/discharge duty, with multiple electrical interlocks and isolation for safe operation; key components from internationally known brands, high-performance breakers and fuses for selective protection.",
        "高功率设计，满足大功率充放电需求，多重电气联锁与隔离确保操作安全；关键元器件优选国际知名品牌，高性能断路器与熔断器实现分断能力与选择性保护的平衡。"),
      L("Status indication and communication interfaces (RS485, CAN) connect seamlessly to upstream monitoring systems.",
        "支持状态指示与通信接口（RS485、CAN），无缝对接上级监控系统。"),
      L("Multiple redundancy design greatly reduces system downtime and O&M cost.",
        "多重冗余设计，极大降低系统停机时间与运维成本。"),
      L("Optimized air-cooling thermal design controls temperature rise and extends equipment life.",
        "优化的风冷热管理设计，有效控制温升，延长设备寿命。"),
      L("Quality sheet-metal enclosure and surface treatment for corrosion and salt-spray resistance.",
        "箱体采用优质板材与表面处理工艺，具备优异的抗腐蚀、耐盐雾能力。"),
      L("Optimized internal fixing structure for long-distance transport and relocation.",
        "内部结构固定方式优化，满足系统长久运输与更换运营地的需求。"),
    ],
    image: { src: essInternalImg, alt: L("Inside of a storage cabinet: battery packs and control modules", "储能柜内部：电池包与控制模块") },
    specTables: [
      paramTable([
        [C.voltage, "768 V"],
        [C.capacity, "200 Ah"],
        [C.energy, "153.6 kWh"],
        [L("Chemistry", "电芯体系"), L("Prismatic LFP", "方形磷酸铁锂")],
        [L("Operating temperature", "工作温度"), "-30 – 55 °C"],
        [L("Cooling", "冷却方式"), L("Air cooling", "风冷")],
        [L("Protection", "防护等级"), "IP65"],
        [L("Communication", "通讯"), "RS485 / CAN"],
      ]),
    ],
  },
  {
    id: "residential-storage", category: "catResidential", featured: true,
    name: L("Residential Storage 5 / 10 / 16 kWh", "户用储能 5 / 10 / 16 kWh"),
    tagline: L(
      "Wall-mount and floor-standing home storage for rooftop PV, backup power and peak-valley arbitrage.",
      "壁挂与落地式户用储能，配户用光伏、家庭备电与峰谷套利。"),
    headline: "51.2 V · 5.12–16.076 kWh",
    image: { src: residentialWallImg, alt: L("Wall-mount residential storage unit", "壁挂式户用储能") },
    gallery: [
      { src: residential5Img, alt: L("5 kWh wall-mount residential storage", "5 kWh 壁挂户用储能") },
      { src: residential10Img, alt: L("10 kWh floor-standing residential storage", "10 kWh 落地户用储能") },
      { src: residential16Img, alt: L("16 kWh floor-standing residential storage", "16 kWh 落地户用储能") },
      { src: residentialSceneImg, alt: L("Residential storage and inverter installed beside a solar carport", "户用储能与逆变器安装于光伏车棚旁") },
    ],
    specTables: [
      {
        title: variantsTitle,
        columns: [C.model, C.voltage, C.energy,
          L("Charging current", "充电电流"), L("Continuous discharge current", "持续放电电流"),
          C.dimensions, C.weight, L("Installation", "安装方式")],
        rows: [
          ["WH-5 kWh · 3 kW", "51.2 V", "5.12 kWh", "≤ 50 A", "100 A", "400 × 140 × 625 mm", "42 kg", L("Wall-mounted", "壁挂")],
          ["WH-10 kWh · 6 kW", "51.2 V", "10.547 kWh", "≤ 100 A", "200 A", "500 × 206 × 550 mm", "84 kg", L("Floor-standing", "落地")],
          ["WH-16/15 kWh · 12 kW", "51.2 V", "16.076 kWh", "≤ 150 A", "200 A", "750 × 450 × 260 mm", "105 kg", L("Floor-standing", "落地")],
        ],
      },
      paramTable([
        [L("Voltage range", "电压范围"), "40 – 58.4 V"],
        [L("Operating temperature (discharge)", "工作温度（放电）"), "-20 – 60 °C"],
        [L("PCS inverter output", "PCS 逆变器输出"), "3 kVA / 6 kVA / 12 kVA"],
        [L("PV input voltage", "光伏接入电压"), "100 – 500 V"],
        [L("PV input power (max.)", "光伏最大输入功率"), "6.6 kW / 9 kW / 18 kW"],
        [L("Communication", "通讯"), "CAN + RS485"],
        [L("Human-machine interface", "人机交互"), "LCD / LED / APP / Wi-Fi / Bluetooth"],
        [L("Parallel units (max.)", "最大并机数量"), "6"],
        [L("Optional PV panel", "可选光伏板"), "630 W · 2465 × 1134 × 30 mm"],
      ], generalTitle),
    ],
  },
  {
    id: "home-5kwh-all-in-one", category: "catResidential",
    name: L("WH-5 kWh · 3 kW All-in-One Home Storage", "WH-5 kWh · 3 kW 家储一体机"),
    tagline: L(
      "Battery and PCS inverter in one unit — no separate inverter to wire up, and packs stack up to 16 high as your home needs more.",
      "电池与 PCS 逆变器合为一体，无需另配逆变器接线；电池包最多堆叠 16 个，容量随需扩展。"),
    headline: "51.2 V · 5.12 kWh · 3 kW",
    features: [
      L("Battery + PCS in one enclosure: faster installation, cleaner wiring", "电池 + PCS 一体机：安装更快、布线更简洁"),
      L("Stack up to 16 packs to grow from 5 kWh upward", "最多堆叠 16 个电池包，容量从 5 kWh 起步扩展"),
      L("Up to 6.6 kW of rooftop PV input, 97.5% inverter efficiency", "光伏输入最高 6.6 kW，逆变器最大效率 97.5%"),
    ],
    image: { src: homeAllInOneImg, alt: L("WH-5 kWh all-in-one home storage unit with round display", "WH-5 kWh 家储一体机，圆形显示屏") },
    gallery: [
      { src: homeAllInOneSideImg, alt: L("All-in-one home storage unit, side view", "家储一体机侧面") },
      { src: homeAllInOneSceneImg, alt: L("All-in-one home storage wall-mounted beside rooftop solar", "家储一体机壁挂安装，旁有屋顶光伏") },
    ],
    specTables: [
      paramTable([
        [C.voltage, "51.2 V"],
        [C.energy, "5.12 kWh"],
        [L("Voltage range", "电压范围"), "40 – 58.4 V"],
        [L("Charging current", "充电电流"), "≤ 50 A"],
        [L("Continuous discharge current", "持续放电电流"), "100 A"],
        [L("Inverter max. output power", "逆变器最大输出功率"), "3 kW"],
        [L("Inverter max. output current", "逆变器最大输出电流"), "13.6 A"],
        [L("Inverter efficiency (max.)", "逆变器最大效率"), "97.5%"],
        [L("PV input voltage", "光伏接入电压"), "100 – 500 V"],
        [L("PV input power (max.)", "光伏最大输入功率"), "6600 W"],
        [L("PV input current (max.)", "光伏最大输入电流"), "18 A"],
        [L("Grid-connected voltage", "逆变器并网电压"), "220 / 230 / 240 V"],
        [L("Max. stack", "电池包最大堆叠数"), "16"],
        [C.dimensions, "600 × 200 × 750 mm"],
        [C.weight, "62 kg"],
      ]),
    ],
  },
  {
    id: "mobile-construction-storage", category: "catMobile",
    name: L("6 kW Construction-Site Mobile Storage", "6 kW 工地移动储能"),
    tagline: L(
      "Mobile site power with PV input, AC sockets and grid charging for construction and field work.",
      "工地移动电源，支持光伏接入、交流插座输出与市电直充。"),
    headline: "51.2 V · 206 Ah · 11.776 kWh",
    features: [
      L("6 kW continuous discharge, 220 V · 10 A / 32 A sockets on board", "6 kW 持续放电，自带 220 V · 10 A / 32 A 插座"),
      L("100 – 500 V PV input plus grid direct charging — no cable runs across site", "100 – 500 V 光伏接入加市电直充，杜绝工地扯线烦恼"),
      L("Wheeled and portable: roll it to the workface, plug in and start", "滚轮便携可移动，推到作业面插上即可开工"),
    ],
    image: { src: mobileEssImg, alt: L("Mobile construction-site storage unit on wheels", "带轮工地移动储能") },
    gallery: [
      { src: mobileEss2Img, alt: L("Mobile storage unit, alternate view", "移动储能，另一视角") },
      { src: mobileConstructionSceneImg, alt: L("WH-11.7 kWh outdoor construction power unit working on a road site", "WH-11.7 kWh 户外施工电源在道路施工现场供电") },
    ],
    specTables: [
      paramTable([
        [C.voltage, "51.2 V"],
        [C.capacity, "206 Ah"],
        [C.energy, "11.776 kWh"],
        [L("Configuration", "配置"), "1P16S"],
        [L("Continuous discharge power", "持续放电功率"), "6 kW"],
        [L("PV input voltage", "光伏接入电压"), "100 – 500 V"],
        [L("PV input power (max.)", "光伏最大输入功率"), "9000 W"],
        [L("PV input current (max.)", "光伏最大输入电流"), "18 A"],
        [L("AC output", "交流输出"), L("220 V · 10 A / 32 A sockets", "220 V · 10 A / 32 A 插座")],
        [L("Charging", "充电"), L("Grid direct charging", "市电直充")],
        [L("Display", "显示"), L("Data panel, real-time display", "数据面板实时显示")],
        [L("Cell", "电芯"), "3.2 V · 206 Ah"],
        [L("Chemistry", "电池类型"), L("LFP (lithium iron phosphate)", "LFP（磷酸铁锂）")],
        [L("Discharge current", "放电电流"), "< 30 A"],
        [L("Charging current", "充电电流"), "< 20 A"],
        [L("Operating temperature", "工作温度"), L("Discharge -20 – 65 °C / Charge 0 – 55 °C", "放电 -20 – 65 °C / 充电 0 – 55 °C")],
        [L("Enclosure", "外壳材质"), L("Sheet metal", "钣金")],
        [L("Communication", "通讯方式"), L("Internal communication", "内部通讯")],
        [L("Mounting", "安装方式"), L("Lifting-ear fixing", "挂耳固定")],
        [C.dimensions, "675 × 400 × 500 mm"],
        [C.weight, "112 kg"],
      ]),
    ],
  },
  {
    id: "base-station-backup", category: "catMobile",
    name: L("Base-Station Backup Power", "基站应急电源"),
    tagline: L(
      "51.2 V backup battery for telecom base stations, with RS485 communication and parallel operation.",
      "通信基站 51.2 V 应急备电，RS485 通讯、支持并机。"),
    headline: "51.2 V · 100 Ah · 5.12 kWh",
    features: [
      L("Custom-developed to requirements", "根据需求定制开发"),
      L("Reliable, safe BMS with dependable emergency logic", "可靠安全的 BMS 电池管理系统，可靠的应急逻辑"),
      L("Wide voltage adaptability, modular expansion, intelligent monitoring, lightning and interference protection",
        "宽电压适应性、模块化拓展性、智能化监控、防雷抗干扰"),
    ],
    image: { src: baseStationImg, alt: L("Rack-mount base-station backup battery", "机架式基站应急电源") },
    gallery: [
      { src: baseStation2Img, alt: L("Base-station backup battery, alternate view", "基站应急电源，另一视角") },
    ],
    specTables: [
      paramTable([
        [C.voltage, "51.2 V"],
        [C.capacity, "100 Ah"],
        [C.energy, "5.12 kWh"],
        [L("Configuration", "配置"), "1P16S"],
        [L("Discharge current", "放电电流"), "100 A"],
        [L("Communication", "通讯"), L("RS485, parallel operation supported", "RS485，支持并机")],
        [L("Cell", "电芯"), "3.2 V · 100 Ah"],
        [L("Chemistry", "电池类型"), L("LFP (lithium iron phosphate)", "LFP（磷酸铁锂）")],
        [L("Charging current", "充电电流"), "< 20 A"],
        [L("Operating temperature", "工作温度"), L("Discharge -20 – 65 °C / Charge 0 – 55 °C", "放电 -20 – 65 °C / 充电 0 – 55 °C")],
        [L("Enclosure", "外壳材质"), L("Sheet metal", "钣金")],
        [L("Display", "显示屏"), L("Custom-developed on request", "根据需求定制开发")],
        [L("Mounting", "安装方式"), L("Lifting-ear fixing", "挂耳固定")],
        [C.dimensions, L("480 × 442 × 134 mm (excluding handle and terminals)", "480 × 442 × 134 mm（不含把手与接线端子）")],
        [C.weight, "41 ± 1 kg"],
      ]),
    ],
  },
  {
    id: "portable-1kwh", category: "catMobile", featured: true,
    name: L("1 kWh Portable Power Station", "1 kWh 户外移动电源一体机"),
    tagline: L(
      "Grab the handle and go: 1 kWh of AC and USB power for camping, fishing, livestreaming and backup at home.",
      "拎起把手就出发：1 度电，交流与 USB 供电，露营、钓鱼、直播与家庭备电都方便。"),
    headline: "1.0048 kWh · 550 W AC",
    features: [
      L("Only 10.6 kg with a carry handle — one hand, anywhere", "仅 10.6 kg，带提手，单手拎到任何地方"),
      L("230 V AC socket plus USB and Type-C for phones, lights and laptops", "230 V 交流插座加 USB、Type-C，手机、灯具、笔记本都能充"),
      L("Recharge from the wall or a solar panel (11 – 55 V DC)", "市电或光伏板都能充电（11 – 55 V DC 输入）"),
    ],
    image: { src: portable1Img, alt: L("1 kWh portable power station with carry handle and round display", "1 kWh 户外移动电源，带提手与圆形显示屏") },
    gallery: [
      { src: portable1SideImg, alt: L("1 kWh portable power station, side view with sockets", "1 kWh 户外移动电源侧面与插座") },
      { src: portable1SilverImg, alt: L("1 kWh portable power station, silver finish", "1 kWh 户外移动电源，银色款") },
    ],
    specTables: [
      paramTable([
        [C.energy, "1.0048 kWh"],
        [L("AC output voltage", "交流输出电压"), "230 V AC"],
        [L("AC output power (max.)", "交流输出功率（最大）"), "550 W"],
        [L("DC output", "DC 输出"), "USB × 1 · Type-C × 1 · 5 V"],
        [L("PV charging input", "光伏充电输入"), "11 – 55 V DC · 10 A max."],
        [L("Grid charging input", "市电充电输入"), "220 V · 550 W max."],
        [C.dimensions, L("228 × 150 × 320 mm (excluding handle)", "228 × 150 × 320 mm（不含把手）")],
        [C.weight, "10.6 kg"],
      ]),
    ],
  },
  {
    id: "portable-2kwh", category: "catMobile", featured: true,
    name: L("2 kWh Portable Power Station", "2 kWh 户外移动电源一体机"),
    tagline: L(
      "Double the energy, same grab-and-go ease: 2 kWh and 1000 W AC for market stalls, photo shoots, sites and weekend trips.",
      "电量翻倍，依然拎起就走：2 度电、1000 W 交流输出，摆摊、拍摄、工地与周末出游都够用。"),
    headline: "2.0096 kWh · 1000 W AC",
    features: [
      L("1000 W AC output runs tools, lights, fridges and POS equipment", "1000 W 交流输出，工具、灯光、冰箱、收银设备都能带"),
      L("Carry handle and compact body — set it down and plug in, no generator noise", "提手加紧凑机身，放下插电即用，没有发电机噪音"),
      L("Solar-panel or grid charging, ready again for the next day", "光伏板或市电充电，第二天照样满电出发"),
    ],
    image: { src: portable2Img, alt: L("2 kWh portable power station with carry handle", "2 kWh 户外移动电源，带提手") },
    gallery: [
      { src: portable2BackImg, alt: L("2 kWh portable power station, rear sockets", "2 kWh 户外移动电源背面插座") },
      { src: portable2SilverImg, alt: L("2 kWh portable power station, silver finish with top handle", "2 kWh 户外移动电源，银色款顶部提手") },
    ],
    specTables: [
      paramTable([
        [C.energy, "2.0096 kWh"],
        [L("AC output voltage", "交流输出电压"), "230 V AC"],
        [L("AC output power (max.)", "交流输出功率（最大）"), "1000 W"],
        [L("DC output", "DC 输出"), "USB × 1 · Type-C × 1 · 5 V"],
        [L("PV charging input", "光伏充电输入"), "11 – 55 V DC · 15 A max."],
        [L("Grid charging input", "市电充电输入"), "220 V · 1000 W max."],
        [C.dimensions, L("320 × 157 × 420 mm (excluding handle)", "320 × 157 × 420 mm（不含把手）")],
        [C.weight, "20.6 kg"],
      ]),
    ],
  },
  {
    id: "portable-45kwh", category: "catMobile", featured: true,
    name: L("4.5 kWh Trolley Portable Power Station", "4.5 kWh 拉杆户外移动电源一体机"),
    tagline: L(
      "4.5 kWh on wheels: pull it like a suitcase, then power a whole camp, stall or work crew for hours.",
      "4.5 度电装上轮子：像拉杆箱一样拖着走，一台带起整个营地、摊位或施工班组。"),
    headline: "4.5 kWh · 1000 W AC",
    features: [
      L("Telescopic trolley handle and wheels — heavy energy, effortless moving", "伸缩拉杆加滚轮，大电量也拖得轻松"),
      L("Hours of runtime for lights, fridges, tools and cooking gear", "灯光、冰箱、工具、炊具长时间供电"),
      L("AC sockets plus USB and Type-C; recharge by solar panel or grid", "交流插座加 USB、Type-C；光伏板或市电充电"),
    ],
    image: { src: portable45Img, alt: L("4.5 kWh trolley portable power station, front panel with sockets", "4.5 kWh 拉杆户外移动电源，正面插座面板") },
    gallery: [
      { src: portable45TrolleyImg, alt: L("4.5 kWh portable power station with telescopic trolley handle extended", "4.5 kWh 户外移动电源，拉杆拉起状态") },
    ],
    specTables: [
      paramTable([
        [C.energy, "4.5 kWh"],
        [L("AC output voltage", "交流输出电压"), "230 V AC"],
        [L("AC output power (max.)", "交流输出功率（最大）"), "1000 W"],
        [L("DC output", "DC 输出"), "USB × 1 · Type-C × 1 · 5 V"],
        [L("PV charging input", "光伏充电输入"), "11 – 55 V DC · 10 A max."],
        [L("Grid charging input", "市电充电输入"), "220 V · 550 W max."],
        [C.dimensions, L("535 × 242 × 267 mm (excluding trolley handle)", "535 × 242 × 267 mm（不含拉杆）")],
        [C.weight, "40 kg"],
      ]),
    ],
  },
  {
    id: "ess-522-liquid-cooled", category: "catCommercial", featured: true,
    name: L("522 kWh Liquid-Cooled C&I Storage System", "522 kWh 工商储液冷储能系统"),
    tagline: L(
      "522.496 kWh and 250 kW in one liquid-cooled cabinet, with two-level BMS, fire protection and grid-connected / islanded switching for peak shaving.",
      "522.496 kWh、250 kW 液冷一体柜，二级 BMS、消防防护与并离网切换，削峰填谷。"),
    headline: "832 V · 522.496 kWh · 250 kW",
    features: [
      L("Two-level BMS (BMU + BCU) monitors and balances every cell and module", "二级 BMS（BMU + BCU）精准监测、动态均衡每个电芯与模组"),
      L("Integrated 250 kW PCS, liquid cooling and fire-protection system", "集成 250 kW 储能变流器、液冷温控与消防防护系统"),
      L("Grid-connected / islanded switching keeps key loads running", "并离网切换，为主要负载持续供电"),
    ],
    image: { src: ess522Img, alt: L("522 kWh liquid-cooled storage cabinet, AI smart energy all-in-one system", "522 kWh 液冷储能柜，AI 智慧能源一体机") },
    specTables: [
      paramTable([
        [C.voltage, "832 V DC"],
        [C.capacity, "628 Ah"],
        [C.energy, "522.496 kWh"],
        [L("Configuration", "组合方式"), "2P260S"],
        [L("AC rated voltage", "交流额定电压"), "400 V AC"],
        [L("AC output power", "交流输出功率"), "250 kW"],
        [L("Frequency", "频率"), "50 Hz"],
        [L("Grid-connected / islanded switching", "并离网切换"), L("Supported", "具备")],
        [L("Rated charging current", "额定充电电流"), "314 A"],
        [L("Rated discharging current", "额定放电电流"), "314 A"],
        [L("Cooling", "冷却方式"), L("Liquid cooling", "液冷")],
        [L("Operating temperature", "工作温度"), "-20 – 50 °C"],
        [L("Altitude", "海拔"), "≤ 2000 m"],
        [C.dimensions, "2365 × 1370 × 2660 mm"],
        [C.weight, L("Approx. 5.3 t", "约 5.3 t")],
      ]),
    ],
  },
];

/* ---------- application areas (Solutions page) ---------- */
/* Keyword-led SEO title/description per product & scenario (SEO map
   2026-12-17, en/zh authored; other languages keep their localized
   product/slide names). Mirrors standalone/server.ts. */
export const PRODUCT_SEO_META: Record<string, { title: BiText; description: BiText }> = {
  "vehicle-lfp-pack": { title: L("LFP Battery Pack for Commercial Vehicles | Universal Aerial Power", "商用车磷酸铁锂电池 PACK｜万航益电"), description: L("LFP battery pack for commercial vehicles and passenger EVs: 76.8–332.8 V, 8–34.6 kWh, IP67 with heating film. Custom-built by our factory — request a quote.", "商用车与乘用车磷酸铁锂电池 PACK：76.8–332.8 V、8–34.6 kWh，IP67 带加热膜，工厂定制。欢迎询价。") },
  "parking-start-battery": { title: L("Truck Parking Air Conditioner Battery | Universal Aerial Power", "货车驻车空调锂电池｜驻启电池｜万航益电"), description: L("Truck parking air conditioner battery with engine starting: 24/36 V, 3.6–7.168 kWh anti-idling sleeper-cab power for trucks. OEM supply — request a quote.", "货车驻车空调锂电池兼启动：24/36 V、3.6–7.168 kWh，驻车不停机供电。支持 OEM，欢迎询价。") },
  "laser-mower-battery": { title: L("Lithium Battery for Robotic Lawn Mower | Universal Aerial Power", "割草机锂电池｜激光割草机电池｜万航益电"), description: L("Lithium battery for robotic lawn mower and laser-guided mowing equipment: 320 V, 9.81 kWh prismatic LFP pack, IP67. Custom supply — request a quote.", "割草机锂电池，适用于激光割草设备：320 V、9.81 kWh 方形磷酸铁锂电池包，IP67。欢迎定制询价。") },
  "autonomous-tractor-battery": { title: L("Electric Tractor Lithium Battery | Universal Aerial Power", "电动拖拉机锂电池｜无人农机电池｜万航益电"), description: L("Electric tractor lithium battery system for autonomous agricultural machinery: 537.6 V prismatic LFP, scalable 123–369 kWh. OEM supply — request a quote.", "电动拖拉机锂电池系统，适用于无人农机：537.6 V 方形磷酸铁锂，123–369 kWh 可扩展。支持 OEM，欢迎询价。") },
  "ess-261-liquid-cooled": { title: L("261 kWh Liquid-Cooled Energy Storage Cabinet | Universal Aerial Power", "261 kWh 液冷储能柜｜工商业储能｜万航益电"), description: L("261 kWh liquid-cooled energy storage cabinet for commercial and industrial peak shaving, demand response and backup, 125 kW AC. Factory-direct — request a quote.", "261 kWh 液冷储能柜，面向工商业削峰填谷、需求响应与应急备电，125 kW AC，工厂直供。欢迎询价。") },
  "pv-storage-charging-unit": { title: L("Solar Storage and EV Charging System | Universal Aerial Power", "光储充一体机｜光伏储能方案设计｜万航益电"), description: L("Solar storage and EV charging system integrating PV, storage and charging for stations and microgrids, 206/209 kWh — with solar PV energy storage solution design support. Request a quote.", "光储充一体机：光伏、储能与充电一体化，206/209 kWh，适用于充电站与微电网，提供光伏储能方案设计支持。欢迎询价。") },
  "diesel-storage-system": { title: L("Diesel Hybrid Energy Storage System | Universal Aerial Power", "柴储混合储能系统｜万航益电"), description: L("Diesel hybrid energy storage system pairing air-cooled storage with diesel generation for resilient off-grid site power, 76.8/153.6 kWh. Request a quote.", "柴储混合储能系统：风冷储能与柴油发电配套，76.8/153.6 kWh，保障离网站点供电。欢迎询价。") },
  "residential-storage": { title: L("5 kWh 10 kWh 16 kWh Home Battery Storage | Universal Aerial Power", "家庭储能 5/10/16 kWh｜户用储能｜万航益电"), description: L("5 kWh, 10 kWh and 16 kWh home battery storage, wall-mount and floor-standing for rooftop PV, home backup and peak-valley arbitrage. Wholesale supply — request a quote.", "家庭储能 5/10/16 kWh，壁挂与落地式，配户用光伏、家庭备电与峰谷套利，批发直供。欢迎询价。") },
  "home-5kwh-all-in-one": { title: L("5 kWh All-in-One Home Energy Storage System | Universal Aerial Power", "5 kWh 家庭储能一体机｜万航益电"), description: L("5 kWh all-in-one home energy storage system with built-in 3 kW PCS inverter, stackable up to 16 packs. Wholesale and OEM supply — request a quote.", "5 kWh 家庭储能一体机，内置 3 kW PCS 逆变器，最多堆叠 16 个电池包，支持批发与 OEM。欢迎询价。") },
  "mobile-construction-storage": { title: L("Mobile Energy Storage System for Construction Sites | Universal Aerial Power", "工地移动储能系统｜万航益电"), description: L("Mobile energy storage system for construction sites and field work: 11.776 kWh, 6 kW, PV input, AC sockets and grid charging. Request a quote.", "工地移动储能系统：11.776 kWh、6 kW，支持光伏接入、交流输出与市电直充。欢迎询价。") },
  "base-station-backup": { title: L("Telecom Base Station Backup Battery | Universal Aerial Power", "通信基站应急备电锂电池｜万航益电"), description: L("Telecom base station backup battery: 51.2 V, 100 Ah, 5.12 kWh lithium backup with RS485 communication and parallel operation. OEM supply — request a quote.", "通信基站应急备电锂电池：51.2 V、100 Ah、5.12 kWh，RS485 通讯、支持并机。支持 OEM，欢迎询价。") },
  "portable-1kwh": { title: L("1 kWh Portable Power Station Wholesale | Universal Aerial Power", "1 kWh 便携式储能电源批发｜万航益电"), description: L("1 kWh portable power station wholesale: portable energy storage with 550 W AC and USB output for camping, livestreaming and home backup. OEM/private label — request a quote.", "1 kWh 便携式储能电源批发：550 W 交流与 USB 输出，露营、直播与家庭备电，支持 OEM 贴牌。欢迎询价。") },
  "portable-2kwh": { title: L("2 kWh Portable Power Station Wholesale | Universal Aerial Power", "2 kWh 便携式储能电源批发｜万航益电"), description: L("2 kWh portable power station wholesale: portable energy storage with 1000 W AC for market stalls, shoots, sites and trips. OEM/private label — request a quote.", "2 kWh 便携式储能电源批发：1000 W 交流输出，摆摊、拍摄、工地与出游，支持 OEM 贴牌。欢迎询价。") },
  "portable-45kwh": { title: L("4.5 kWh Portable Power Station | Universal Aerial Power", "4.5 kWh 便携式储能电源｜拉杆移动电源｜万航益电"), description: L("4.5 kWh portable power station on wheels: portable energy storage with 1000 W AC to power a camp, stall or work crew for hours. Wholesale/OEM — request a quote.", "4.5 kWh 便携式储能电源，拉杆带轮、1000 W 交流输出，一台带起营地、摊位或施工班组，支持批发与 OEM。欢迎询价。") },
  "ess-522-liquid-cooled": { title: L("522 kWh Liquid-Cooled BESS Cabinet | Universal Aerial Power", "522 kWh 液冷储能柜｜工商业储能｜万航益电"), description: L("522 kWh liquid-cooled BESS cabinet, 250 kW, two-level BMS, fire protection and grid/island switching for C&I peak shaving. Factory-direct — request a quote.", "522 kWh 液冷储能柜，250 kW，二级 BMS、消防防护与并离网切换，面向工商业削峰填谷，工厂直供。欢迎询价。") },
};
export const SCENARIO_SEO_META: Record<string, { title: BiText; description: BiText; h1: BiText; sub: BiText }> = {
  vehicle: { title: L("Electric Vehicle Lithium Battery Pack | Universal Aerial Power", "电动汽车锂电池 PACK｜车用动力电池｜万航益电"), description: L("Electric vehicle lithium battery pack systems for commercial vehicles, logistics fleets and agricultural machinery, custom-built by our factory. Request a quote.", "电动汽车锂电池 PACK 系统，服务商用车、物流车与农机，工厂定制。欢迎询价。"), h1: L("Electric Vehicle Lithium Battery Packs", "电动汽车锂电池 PACK"), sub: L("Custom LFP packs for commercial vehicles, logistics fleets and agricultural machinery.", "为商用车、物流车与农机定制的磷酸铁锂电池 PACK。") },
  commercial: { title: L("Commercial and Industrial Energy Storage System | Universal Aerial Power", "工商业储能系统｜液冷储能柜｜万航益电"), description: L("Commercial and industrial energy storage system (C&I BESS) cabinets, liquid-cooled for peak shaving, demand response and backup. Factory-direct supply — request a quote.", "工商业储能系统液冷储能柜，用于削峰填谷、需求响应与应急备电，工厂直供。欢迎询价。"), h1: L("Commercial & Industrial Energy Storage", "工商业储能系统"), sub: L("Liquid-cooled C&I BESS cabinets for peak shaving, demand response and backup power.", "液冷工商业储能柜，用于削峰填谷、需求响应与应急备电。") },
  residential: { title: L("Home Energy Storage System Wholesale | Universal Aerial Power", "家庭储能系统批发｜户用储能制造商｜万航益电"), description: L("Home energy storage system wholesale from a residential energy storage system manufacturer: 5–16 kWh wall-mount and all-in-one home energy storage for distributors. Request wholesale pricing.", "家庭储能系统批发：5–16 kWh 壁挂与一体式家庭储能，户用储能制造商面向经销商直供。欢迎索取批发报价。"), h1: L("Home Energy Storage Systems", "家庭储能系统"), sub: L("5–16 kWh wall-mount and all-in-one home energy storage, wholesale for distributors.", "5–16 kWh 壁挂与一体式家庭储能，面向经销商批发直供。") },
  portable: { title: L("Portable Power Station Wholesale | Universal Aerial Power", "便携式储能电源批发｜户外移动电源｜万航益电"), description: L("Portable power station wholesale and OEM portable power station manufacturing: 1 / 2 / 4.5 kWh portable energy storage for distributors and private label. Request a quote.", "便携式储能电源批发与 OEM 制造：1 / 2 / 4.5 kWh 便携式储能，支持经销与贴牌。欢迎询价。"), h1: L("Portable Energy Storage, Power Anywhere", "便携式储能，电力随行"), sub: L("1 / 2 / 4.5 kWh portable power stations, wholesale and OEM private label.", "1 / 2 / 4.5 kWh 便携式储能电源，支持批发与 OEM 贴牌。") },
};
export interface Area { title: BiText; text: BiText; image: ProductImage }
export const AREAS: Area[] = [
  {
    title: L("New-energy agricultural machinery", "新能源农机"),
    text: L("High-voltage packs for autonomous tractors, heating film and IP67 for field conditions.",
            "无人拖拉机高压电池包，加热膜与 IP67 适应田间工况。"),
    image: { src: appTractorImg, alt: L("Autonomous electric tractor", "无人电动拖拉机") },
  },
  {
    title: L("Laser mowing equipment", "激光割草设备"),
    text: L("320 V prismatic LFP packs for laser-guided mowing equipment.",
            "激光割草机用 320 V 方形磷酸铁锂电池包。"),
    image: { src: appMowerImg, alt: L("Laser-guided mower vehicle", "激光割草机") },
  },
  {
    title: L("Logistics & commercial vehicles", "物流与商用车辆"),
    text: L("Vehicle LFP PACKs and parking/starting batteries for delivery and commercial fleets.",
            "车用 LFP PACK 与驻启电池，服务物流与商用车队。"),
    image: { src: appTrucksImg, alt: L("Commercial trucks", "商用卡车") },
  },
  {
    title: L("Low-speed vehicles", "低速车"),
    text: L("Power systems for low-speed and special-purpose vehicles.",
            "低速车与特种用途车辆配套动力系统。"),
    image: { src: appLowSpeedImg, alt: L("Low-speed electric vehicle", "低速电动车") },
  },
  {
    title: L("E-motorcycles & e-scooters", "电摩与电自"),
    text: L("Compact power packs for electric motorcycles and scooters.",
            "电摩、电自用紧凑型动力电池包。"),
    image: { src: appEMotorcycleImg, alt: L("Electric motorcycle", "电动摩托车") },
  },
  {
    title: L("Special vehicles", "特种车辆"),
    text: L("Golf carts, tricycles, four-wheel and other special-vehicle power systems.",
            "高尔夫球车、三轮、四轮及其他特种车配套动力系统。"),
    image: { src: appGolfCartImg, alt: L("Golf cart", "高尔夫球车") },
  },
  {
    title: L("Drones & emerging applications", "无人机与新兴配套"),
    text: L("Battery systems for drones and other emerging applications.",
            "无人机及其他新兴配套用电池系统。"),
    image: { src: appDroneImg, alt: L("Drone", "无人机") },
  },
  {
    title: L("Marine", "船舶"),
    text: L("Battery systems for marine applications.", "船舶用电池系统。"),
    image: { src: appBoatImg, alt: L("Boat on water", "水上船舶") },
  },
  {
    title: L("PV-storage-charging microgrid", "光储充微网"),
    text: L("Integrated photovoltaic, storage and charging for stations and industrial parks, grid-connected or islanded.",
            "光伏、储能、充电一体化，适用于充电站与工业园，支持并网与离网运行。"),
    image: { src: appPvChargingImg, alt: L("PV-storage-charging station", "光储充充电站") },
  },
  {
    title: L("Residential PV + storage", "户用光伏配储"),
    text: L("Rooftop PV paired with 5 / 10 / 16 kWh home storage.",
            "户用光伏配 5 / 10 / 16 kWh 户用储能。"),
    image: { src: appResidentialSolarImg, alt: L("House with rooftop solar panels", "带屋顶光伏的住宅") },
  },
  {
    title: L("Home backup power", "家庭备电"),
    text: L("Wall-mount storage as a UPS where grids are unstable (e.g. California, Australia, South Africa), plus peak-valley arbitrage.",
            "针对电网不稳定地区（如美国加州、澳洲、南非等），壁挂储能作为不间断电源（UPS），兼顾峰谷套利。"),
    image: { src: appHomeBackupImg, alt: L("Home backup power in use", "家庭备电使用场景") },
  },
  {
    title: L("Balcony storage", "阳台储能"),
    text: L("Plug-in balcony PV popular in Europe, with compact wall-mount storage forming a micro PV-storage system for apartments.",
            "针对欧洲流行的插电式光伏，小容量壁挂储能作为补充，构成微型光储系统，适合公寓用户。"),
    image: { src: appBalconySolarImg, alt: L("Balcony solar and storage", "阳台光伏与储能") },
  },
];

/* ---------- deployed cases (Cases page) ---------- */
export interface CaseStudy { title: BiText; scale: string; config: BiText; logic: BiText; image: ProductImage; partner?: boolean }
export const CASES: CaseStudy[] = [
  {
    title: L("Industrial-park PV-storage-charging station", "工业园光储充充电站示范"),
    scale: "100 kW / 522 kWh",
    config: L("100 kW / 522 kWh LFP storage + 100 kW PV + charging piles (60 kW × 2 + 6.6 kW × 1) + 100 kW power-station load, grid-connected and islanded",
              "100 kW / 522 kWh 磷酸铁锂储能 + 100 kW 光伏 + 充电桩（60 kW × 2 + 6.6 kW × 1）+ 100 kW 动力站负荷，并离网运行"),
    logic: L("Grid-connected and islanded operation: PV self-consumption, charging-load peak shaving and backup supply.",
             "并离网运行：光伏自发自用、充电负荷削峰与应急供电。"),
    image: { src: casePvStationImg, alt: L("Industrial-park PV-storage-charging station", "工业园光储充充电站") },
  },
  {
    title: L("Data center, large internet company", "大型网络公司数据中心"),
    scale: "2,088 kWh",
    config: L("261 kWh storage cabinets × 8 = 2,088 kWh LFP storage + 1,000 kW diesel generator",
              "261 kWh 储能柜 × 8 = 2,088 kWh 磷酸铁锂储能 + 1,000 kW 柴油发电机"),
    logic: L("Storage plus diesel generation provides emergency power for the facility.",
             "柴油发电与储能共同保障数据中心应急供电。"),
    image: { src: caseEssAerialImg, alt: L("Aerial view of a containerized energy storage station", "储能电站航拍，橙白集装箱阵列") },
  },
  {
    title: L("Hotel chain energy storage", "连锁酒店储能"),
    scale: "783 kWh",
    config: L("261 kWh cabinets × 3 = 783 kWh", "261 kWh 储能柜 × 3 = 783 kWh"),
    logic: L("Charging at valley prices and discharging at peak prices to cut electricity cost.",
             "利用峰谷电价差，谷时充电、峰时放电降低用电成本。"),
    image: { src: caseHotelImg, alt: L("Storage cabinets installed at a hotel", "酒店储能柜") },
  },
  {
    title: L("Textile plant, Gaomi, Shandong", "山东高密纺织厂"),
    scale: "1,044 kWh",
    config: L("261 kWh cabinets × 4 = 1,044 kWh, grid-connected and islanded (uninterrupted supply)",
              "261 kWh 储能柜 × 4 = 1,044 kWh，并离网运行（不间断供电）"),
    logic: L("Peak shaving and valley filling against the plant load curve.",
             "按工厂负荷曲线削峰填谷。"),
    image: { src: caseEssCabinetsImg, alt: L("Row of Universal Aerial Power storage cabinets", "一排万航益电储能柜") },
  },
  {
    title: L("Textile company, Xuancheng, Anhui", "安徽宣城纺织公司"),
    scale: "1,305 kWh",
    config: L("261 kWh cabinets × 5 = 1,305 kWh, grid-connected and islanded (uninterrupted supply)",
              "261 kWh 储能柜 × 5 = 1,305 kWh，并离网运行（不间断供电）"),
    logic: L("Peak shaving and valley filling for industrial load management.",
             "工业负荷削峰填谷与用电管理。"),
    image: { src: caseTextile2Img, alt: L("Storage cabinets at a textile company", "纺织公司储能柜") },
  },  {
    partner: true,
    title: L("Overseas commercial complex", "海外综合体项目"),
    scale: "30 MW / 120 MWh",
    config: L("30 MW / 120 MWh commercial & industrial storage; rooftop PV over 24,000 m², storage on the 2nd floor, charging piles on the 1st floor",
              "30 MW / 120 MWh 工商业储能；综合体屋顶光伏 24,000 m²，2 楼安装储能系统，1 楼为充电桩区域"),
    logic: L("Integrated PV-storage-charging for a commercial complex: rooftop generation, stored energy and EV charging in one system.",
             "商业综合体光储充一体化：屋顶光伏发电、储能与充电桩协同运行。"),
    image: { src: caseOverseasComplexImg, alt: L("Overseas commercial complex with PV-storage-charging", "海外商业综合体光储充项目") },
  },
  {
    partner: true,
    title: L("Low-carbon industrial park integrated energy system", "园区低碳园区综合能源系统项目"),
    scale: "250 kW / 483 kWh",
    config: L("250 kW / 483 kWh LFP storage + 1,000 kW PV, grid-connected and islanded (uninterrupted supply), source-grid-load-storage coordinated control",
              "250 kW / 483 kWh 磷酸铁锂储能 + 1,000 kW 光伏，并离网运行（不间断供电），“源网荷储”互动协控"),
    logic: L("PV self-consumption with surplus stored, raising PV utilization, regulating load and cutting emissions for a low-carbon park.",
             "自发自用、余电存储，提高光伏利用率，有效调节用电负荷，增加分布式可再生能源利用率，实现节能减排和低碳园区。"),
    image: { src: caseLowCarbonParkImg, alt: L("Row of storage cabinets installed at an industrial park", "工业园区内一排储能柜") },
  },
  {
    partner: true,
    title: L("215 kWh standard storage project", "园区 215 kWh 风冷标准储能项目"),
    scale: "215 kWh",
    config: L("215 kWh liquid-cooled standard storage cabinet, 280 Ah cells; 215 kWh and 261 kWh options",
              "215 kWh 液冷标准储能柜，280 Ah 电芯；215 kWh、261 kWh 规格可选"),
    logic: L("Modular storage flexibly matched to small commercial & industrial sites, PV-storage-charging stations and small microgrids: better power quality, peak shaving and higher operating returns.",
             "模块化储能系统设计，灵活匹配小型工商业、光储充电站和小型微电网，解决不同场景需求，提高电能质量，削峰填谷增加运营效益。"),
    image: { src: caseStandard215Img, alt: L("Standard storage cabinets installed on site", "现场安装的标准储能柜") },
  },
];

/* ---------- page copy: authored in English + Simplified Chinese here;
   pageCopy() below serves every other language from translations.ts ---------- */
export interface PageCopy {
  valuesLine: string;
  homeBusinessTitle: string;
  homeBusiness: { title: string; text: string; category: CatKey }[];
  homeCtaTitle: string;
  homeCtaText: string;
  viewAllProducts: string;
  viewAllApplications: string;
  viewManufacturing: string;
  viewAllCases: string;
  homeProcessTitle: string;
  homeProcess: { title: string; text: string }[];
  homeCasesTitle: string;
  aboutStoryTitle: string;
  aboutTitle: string;
  aboutPositioning: string;
  aboutFigures: [string, string][];
  aboutMfgTitle: string;
  aboutMfgSub: string;
  aboutMfgPoints: { title: string; text: string }[];
  aboutCoopTitle: string;
  aboutCoop: { title: string; text: string }[];
  missionTitle: string;
  mission: string;
  strategyTitle: string;
  strategy: { title: string; text: string }[];
  rdTitle: string;
  rd: string[];
  figuresTitle: string;
  figures: [string, string][];
  partnersTitle: string;
  partners: string[];
  aboutFactoryCaption: string;
  lineGalleryTitle: string;
  lineGallerySub: string;
  processCaptions: string[];
  aboutCertSub: string;
  aboutCerts: { name: string; detail: string }[];
  aboutEnlarge: string;
  viewCertificates: string;
  solutionBlocksTitle: string;
  solutionBlocks: { title: string; points: string[] }[];
  capacityTitle: string;
  capacityStats: [string, string][];
  capacityText: string;
  techTitle: string;
  tech: { title: string; text: string }[];
  equipmentTitle: string;
  equipment: string[];
  certTitle: string;
  process: { title: string; text: string }[];
  casesIntro: string;
  caseConfigLabel: string;
  casePartnerLabel: string;
  caseLogicLabel: string;
  contactInfoTitle: string;
  addressLabel: string;
  emailLabel: string;
  phoneLabel: string;
  quoteApps: { value: string; label: string }[];
  faq: { q: string; a: string }[];
  relatedTitle: string;
  featuresTitle: string;
  /* Technology-empowerment program (turnkey PACK factory + own local brand),
     distilled from the program document into customer-facing copy. */
  empowerment: {
    navLabel: string;
    title: string;
    sub: string;
    homeCardTitle: string;
    homeCardLine: string;
    homeCardText: string;
    positioningTitle: string;
    positioningLead: string;
    positioningPoints: { title: string; text: string }[];
    partnersTitle: string;
    partnersLead: string;
    partners: { title: string; text: string }[];
    marketsTitle: string;
    marketsText: string;
    markets: { name: string; region: string }[];
    advantagesTitle: string;
    advantages: { title: string; text: string }[];
    modelsTitle: string;
    modelsLead: string;
    models: { title: string; text: string }[];
    tiersTitle: string;
    tiers: { title: string; text: string }[];
    milestonesTitle: string;
    milestones: { title: string; text: string }[];
    roadmapTitle: string;
    roadmap: { title: string; text: string }[];
    safeguardsTitle: string;
    safeguardsLead: string;
    safeguards: { title: string; text: string }[];
    connectTitle: string;
    connectText: string;
    connectItems: string[];
    ctaTitle: string;
    ctaText: string;
  };
}

export const COPY: Record<"en" | "zh", PageCopy> = {
  en: {
    valuesLine: "Focus · Quality · Integrity",
    homeBusinessTitle: "Storage and power, one integrated layout",
    homeBusiness: [
      {
        title: "Power batteries",
        text: "Vehicle LFP PACKs, agricultural machinery, logistics and low-speed vehicles, small-power and special equipment — designed, simulated, manufactured and tested in-house.",
        category: "catPower",
      },
      {
        title: "Energy storage",
        text: "Commercial & industrial liquid-cooled systems, PV-storage-charging units, residential storage, and mobile & emergency power for sites and base stations.",
        category: "catCommercial",
      },
    ],
    homeCtaTitle: "Looking for a power battery or energy storage solution?",
    homeCtaText: "Whether it's vehicle integration, equipment power supply, or an energy storage project, we provide professional product selection and customized solution support.",
    viewAllProducts: "View all products",
    viewAllApplications: "View all applications",
    viewManufacturing: "Manufacturing & quality",
    viewAllCases: "View all cases",
    homeProcessTitle: "One-stop engineering delivery",
    homeProcess: [
      { title: "Cell selection", text: "Chemistry, format and supplier matched to duty cycle, climate and cost." },
      { title: "Module design", text: "Structure, BMS protection and communication around your envelope." },
      { title: "System integration", text: "Pack, thermal path, enclosure and interfaces for vehicle or site." },
      { title: "Simulation & testing", text: "Multi-disciplinary simulation, then in-house safety validation." },
      { title: "Manufacturing & delivery", text: "Automated PACK line, full test on every pack, ready to commission." },
    ],
    homeCasesTitle: "Deployed and running",
    aboutStoryTitle: "Who we are",
    aboutTitle: "About Universal Aerial Power",
    aboutPositioning: "Power battery PACKs and energy storage systems — designed, manufactured and delivered as one engineering service.",
    aboutFigures: [
      ["2024.08", "Founded"],
      ["CNY 24M", "Registered capital"],
      ["6,137 m²", "Plant area"],
      ["11", "Patented technologies"],
      ["400 / day", "Standard PACK capacity"],
      ["IATF 16949", "Automotive quality system"],
    ],
    aboutMfgTitle: "Manufacturing strength",
    aboutMfgSub: "A self-developed, automotive-grade PACK line, with design, simulation, manufacturing and testing all in-house.",
    aboutMfgPoints: [
      { title: "Self-developed line", text: "The PACK line is developed in-house: 50 m long, 0.7 m wide, 2 m high." },
      { title: "CTP & module range", text: "CTP products as well as small, large and double-row modules on one line." },
      { title: "Data shared at every step", text: "Cell screening, automated assembly, insulation testing and charge / discharge validation, with production data shared across each process step." },
      { title: "Simulation before production", text: "System-level multi-disciplinary simulation verifies cell matching, thermal behaviour and safety margins before a design reaches the line." },
    ],
    aboutCoopTitle: "Partnerships & customers",
    aboutCoop: [
      { title: "Top-tier cell partnerships", text: "Strategic cooperation with top-tier cell makers underpins cell supply and selection, alongside in-house module and system design." },
      { title: "Xuzhou R&D center", text: "The Xuzhou center leads overseas project development, while the Bengbu plant covers PACK design, simulation, manufacturing and testing end to end." },
      { title: "Group & university backing", text: "Backed by the Beichen Group's capital and technology resources, with university cooperation on computing-power supplies and new-type energy storage." },
      { title: "A decade of team experience", text: "The core team brings ten years of accumulation in power and storage battery development." },
    ],
    missionTitle: "Our mission",
    mission: "To go deep in new energy and provide global customers with safe, efficient and intelligent battery system solutions, supporting the energy transition and green, low-carbon development.",
    strategyTitle: "Strategy & positioning",
    strategy: [
      { title: "Ten years of team experience", text: "The core team brings a decade of accumulation in power and storage battery development." },
      { title: "University cooperation", text: "Cooperation with a mining university on computing-power supplies and new-type energy storage." },
      { title: "Group backing", text: "Backed by the Beichen Group's capital and technology resources." },
    ],
    rdTitle: "R&D center & team",
    rd: [
      "The Xuzhou R&D center leads overseas project development, while the Bengbu plant covers PACK design, simulation, manufacturing and testing end to end.",
      "Design, simulation and testing run as one coordinated mechanism, so cell matching, thermal behaviour and safety margins are verified before a design reaches the line.",
    ],
    figuresTitle: "Company at a glance",
    figures: [
      ["2024.08", "Founded"],
      ["CNY 24M", "Registered capital"],
      ["6,137 m²", "Plant area"],
      ["11", "Patented technologies"],
      ["2", "Registered trademarks"],
      ["4", "Enterprise qualifications"],
    ],
    partnersTitle: "Customers & partners",
    partners: ["宏瑞汽车", "欣鼎汽车", "雷驰汽车", "贝利华"],
    aboutFactoryCaption: "Anhui Universal Aerial Power Co., Ltd. — Yuhui New Material Industrial Park, Bengbu, Anhui",
    lineGalleryTitle: "Inside the PACK production line",
    lineGallerySub: "A self-developed automotive-grade line: every pack passes cell screening, automated assembly, insulation testing and charge / discharge validation, with production data shared across each process step.",
    processCaptions: [
      "Cell internal-resistance & consistency testing",
      "Module stacking",
      "Cell scanning & traceability archiving",
      "Automatic addressing & terminal cleaning",
      "Automatic laser welding",
      "Insulation & voltage-resistance testing",
      "Whole-pack lifting",
      "Charge / discharge testing",
    ],
    aboutCertSub: "IATF 16949 automotive quality management plus the ISO three-system certifications — tap a certificate to enlarge.",
    aboutCerts: [
      { name: "IATF 16949:2016", detail: "Automotive quality management system" },
      { name: "ISO 9001:2015", detail: "Quality management system" },
      { name: "ISO 14001:2015", detail: "Environmental management system" },
      { name: "ISO 45001:2018", detail: "Occupational health & safety management" },
    ],
    aboutEnlarge: "Enlarge certificate",
    viewCertificates: "View certificates",
    solutionBlocksTitle: "Solution building blocks",
    solutionBlocks: [
      { title: "Commercial & industrial storage", points: ["Demand-response management, energy storage & dispatch, peak shaving, emergency supply", "Peak-valley arbitrage with a smart O&M platform", "Three-level fire protection; integrated BMS / PCS / EMS, same-source 3S design", "Non-isolated design, independent single-cluster batteries, no circulating current", "For industrial parks, data centers, commercial buildings and EV charging stations"] },
      { title: "PV-storage-charging microgrid", points: ["Microgrid system design and construction", "Storage products plus implementation", "Microgrid brain product with customization", "Self-developed automotive-grade production line and process"] },
      { title: "Virtual power plant", points: ["Data-intelligence and bidirectional AC/DC flow control", "Connects PV, wind, storage and park loads into an energy microgrid", "Source-grid-load-storage interaction, higher PV utilization, scientific energy use", "Smart cloud platform: monitoring, aggregation, dispatch optimization, market sales"] },
      { title: "Residential storage", points: ["Rooftop PV paired with storage; home backup (UPS); peak-valley arbitrage; balcony storage", "Modular, easy to install; multiple communication protocols; compatible with many inverters", "Long cycle life, intelligent BMS, outstanding safety performance", "For remote-area supply, EV charging, outdoor/mobile use and smart-home integration", "System design & construction, products + implementation, standard + customized, in-house line with full-process quality control"] },
    ],
    capacityTitle: "Production capacity",
    capacityStats: [
      ["400 / day", "Standard PACK capacity"],
      ["> 15", "Operators on the PACK line"],
      ["50 m", "Line length (0.7 m wide, 2 m high)"],
      ["CTP + modules", "CTP, small, large & double-row modules"],
    ],
    capacityText: "The PACK assembly line is developed in-house and produces CTP products as well as small, large and double-row modules. Production data from every process step is shared along the line.",
    techTitle: "Core technology",
    tech: [
      { title: "Full-process PACK engineering", text: "New-energy vehicle and storage PACK integration as the core: design, simulation, manufacturing and testing in one flow." },
      { title: "System-level digital simulation", text: "Multi-disciplinary coupled simulation at system level before hardware is built." },
      { title: "Cell matching & consistency", text: "Cell performance matching, test screening and uniformity control across performance, duty cycle, thermal management and climate." },
      { title: "Redundant safety", text: "Multiple layers of redundant safety design, verified through a coordinated design-simulation-test mechanism." },
    ],
    equipmentTitle: "R&D and test equipment",
    equipment: [
      "Air-tightness tester", "Chroma insulation & hipot tester", "Drop test bench",
      "Environmental temperature chamber", "Charge / discharge cabinets",
      "Cell internal-resistance tester", "Rain test bench", "Vibration test bench",
      "Metallographic analyzer",
    ],
    certTitle: "Certifications & qualifications",
    process: [
      { title: "Requirements", text: "Application, voltage, capacity, current, size envelope, interfaces, target standards and annual volume." },
      { title: "Cell & BMS design", text: "Cell selection with top-tier cell partners, protection strategy, gauging and communication protocol." },
      { title: "Mechanical & thermal design", text: "Enclosure, thermal path, connector and mounting design, checked by system-level simulation." },
      { title: "Prototype & validation", text: "Engineering samples tested for performance, safety and environment on in-house equipment." },
      { title: "Documentation & certification", text: "Test reports and certification documentation prepared for your target market." },
      { title: "Mass production", text: "Graded cells, automated assembly on the in-house line, aging and full functional test on every pack." },
    ],
    casesIntro: "Energy storage projects in operation",
    caseConfigLabel: "Configuration",
    casePartnerLabel: "Partner / group project",
    caseLogicLabel: "Operating logic",
    contactInfoTitle: "Contact information",
    addressLabel: "Address",
    emailLabel: "Email",
    phoneLabel: "Phone",
    quoteApps: [
      { value: "Agricultural machinery", label: "Agricultural machinery" },
      { value: "Logistics vehicles", label: "Logistics vehicles" },
      { value: "Low-speed vehicles", label: "Low-speed vehicles" },
      { value: "Energy storage", label: "Energy storage" },
      { value: "Special equipment", label: "Special equipment" },
      { value: "Other", label: "Other" },
    ],
    faq: [
      { q: "What information do you need for a quotation?", a: "Application, nominal voltage, capacity (Ah or kWh), continuous and peak current, size limits, connector/interface, communication protocol, estimated annual volume and target market. Drawings or a sample help but are not required to start." },
      { q: "Which products can be customized?", a: "Vehicle and machinery PACKs, commercial and residential storage, and mobile/emergency systems can be adapted in voltage, capacity, enclosure, connector and communication. Most projects start from a proven platform to shorten lead time." },
      { q: "What certifications do you hold?", a: "The company is certified to IATF 16949 and a three-system certification scheme, with 11 patented technologies." },
      { q: "What is your production capacity?", a: "The self-developed PACK line runs at a standard capacity of 400 packs per day and produces CTP products as well as small, large and double-row modules." },
      { q: "How do overseas projects work?", a: "Our Xuzhou R&D center is focused on overseas project development. Send your requirements through the inquiry form and our engineers will reply with a design direction and quotation." },
    ],
    relatedTitle: "More in this category",
    featuresTitle: "Product features",
    empowerment: {
      navLabel: "Technology Empowerment",
      title: "Build Your Own Local Lithium Battery Brand",
      sub: "Turnkey PACK factory, localized R&D and supply-chain support for overseas partners",
      homeCardTitle: "We help you build your lithium battery factory and your own local brand",
      homeCardLine: "Turnkey PACK line · Localized R&D · Supply-chain service",
      homeCardText: "We help overseas partners set up their own PACK factory and launch a local lithium battery brand — your brand, your market, our engineering behind it.",
      positioningTitle: "We help you build your lithium battery factory",
      positioningLead: "We transfer a complete industrialization capability for small-power lithium batteries, portable storage and residential storage PACKs, so local partners can build their own factory and their own brand. We act as your dedicated technology institute and supply-chain hub: we do not sell our own terminal brand in your market, and we do not compete with you locally.",
      positioningPoints: [
        { title: "From line delivery to brand growth", text: "Production-line EPC is the entry point, localized product R&D is the core, and ongoing supply-chain service carries the partnership from factory build to mass production and brand growth." },
        { title: "Products made for local conditions", text: "BMS strategy, thermal design, enclosure protection and electrical architecture are developed around your climate, roads, grid, inverter protocols and regulations — not imported as a generic design." },
        { title: "A long-term technology partnership", text: "Remote support, on-site engineers at key stages, firmware iteration and new-model development continue after the line is accepted." },
      ],
      partnersTitle: "Who this is for",
      partnersLead: "Partners who already know their market — and want to manufacture locally instead of importing finished batteries. Smaller distributors can start with a semi-automatic line and scale with demand.",
      partners: [
        { title: "E-mobility operators & battery-swap platforms", text: "Two- and three-wheeler operators, fleets and swap networks that want to produce batteries for their own system and distribute beyond it, without import tariffs, long lead times and slow after-sales." },
        { title: "Solar integrators & storage distributors", text: "PV integrators, off-grid EPCs and storage traders building a local PACK plant and their own residential or portable storage brand, supported by local-manufacturing policies and tender requirements." },
        { title: "Energy project companies & local groups", text: "Companies delivering rural electrification, public-energy and government projects where local manufacturing capacity is part of the bid." },
      ],
      marketsTitle: "Priority markets",
      marketsText: "These countries need lithium batteries, but local production is still limited. We are looking for partners there to build lithium battery factories together.",
      markets: [
        { name: "Tanzania", region: "East Africa" },
        { name: "Zambia", region: "Southern Africa" },
        { name: "Ghana", region: "West Africa" },
        { name: "Nigeria", region: "West Africa" },
        { name: "Kenya", region: "East Africa" },
        { name: "Bangladesh", region: "South Asia" },
        { name: "Indonesia", region: "Southeast Asia" },
        { name: "Vietnam", region: "Southeast Asia" },
        { name: "Mexico", region: "Latin America" },
      ],
      advantagesTitle: "Why partners build with us",
      advantages: [
        { title: "A PACK manufacturer, not just a designer", text: "We run our own PACK production, so every line design is proven in mass production — with SOPs, yield control and failure-analysis systems that deliver a factory producing good packs, not just a set of equipment." },
        { title: "Localized R&D", text: "Heat, humidity, dust, rough roads, grid fluctuation, local inverter protocols, voltage systems and certification rules are designed in from the start, with UN38.3 and IEC 62619 documentation support." },
        { title: "One supply-chain hub", text: "Cells, BMS, structures, connectors, tooling and test equipment are integrated and quality-controlled through one channel — full SKD kits, or a gradual shift to local secondary supply to raise local content. No forced exclusive purchasing." },
        { title: "The brand is entirely yours", text: "Trademarks, product appearance, nameplates, apps and back-end systems carry your logo. Local-manufacturer status also helps with government projects, financing, channel trust and tariff benefits." },
        { title: "Delivery scaled to your budget", text: "Start light with a semi-automatic line, or go straight to automated module + PACK production with MES — capacity grows in stages with your market." },
        { title: "Support across the whole life cycle", text: "Research and planning, product definition, line integration, installation, ramp-up, tiered training for operators, QC, process and BMS service staff, then ongoing production and upgrade support." },
      ],
      modelsTitle: "Cooperation models",
      modelsLead: "Each model can be taken on its own or combined into one package, so you only buy what your project needs.",
      models: [
        { title: "Turnkey production-line EPC", text: "Site survey, plant layout, line design, equipment integration, tooling, test systems, drawings, shipping, on-site installation and commissioning, trial-production support and basic training — with clear deliverables and acceptance criteria at every milestone." },
        { title: "Localized product R&D package", text: "Cell selection, BMS hardware and software, structural design, thermal simulation, reliability testing, prototypes and certification documentation, per model or under an annual R&D framework." },
        { title: "Supply-chain consolidation service", text: "SKD kit sourcing, incoming inspection and consolidated logistics with a transparent BOM — and the freedom to qualify your own suppliers over time." },
        { title: "Annual technical advisory", text: "A subscription after mass production: remote support, BMS firmware upgrades, failure analysis, new-model reviews, line upgrades and certification updates, with on-site service on request." },
        { title: "Strategic partnership options", text: "For flagship partners with strong local channels, deeper arrangements — including technology-based equity participation — can be discussed case by case." },
      ],
      tiersTitle: "Line options for every stage",
      tiers: [
        { title: "Entry semi-automatic line", text: "500–2,000 packs per month. Low investment to validate your market with standardized residential-storage and two-wheeler batteries." },
        { title: "Standard semi-automatic PACK line", text: "Ultrasonic / laser welding, insulation and voltage-resistance testing and EOL comprehensive testing for mainstream residential-storage and two-wheeler production." },
        { title: "Advanced automated line + MES", text: "Automated module + PACK production with MES traceability for large-scale battery-swap and storage orders." },
      ],
      milestonesTitle: "From first survey to mass production",
      milestones: [
        { title: "Stage 1 · Weeks 1–4 — Survey & plan", text: "We survey the market, climate, grid, regulations, certification and plant conditions, then lock the product, capacity and budget. You receive a feasibility brief, plant layout, line proposal, investment estimate and first samples." },
        { title: "Stage 2 · Weeks 4–16 — Product & line build", text: "BMS and structural development, prototype reliability testing, equipment and tooling build, plus SOP, QC and training documents. Accepted when prototypes pass testing and drawings are signed off." },
        { title: "Stage 3 · Weeks 2–8 on site — Installation & ramp-up", text: "Equipment installation, utility hookup, joint commissioning and pilot runs, with yield issues closed one by one and staff trained by role. Final acceptance once agreed capacity and yield hold consistently." },
        { title: "Stage 4 · Ongoing — Mass production & brand growth", text: "We help set up your local QC lab, keep iterating new models, liaise with local testing bodies, and support market promotion and government project applications." },
      ],
      roadmapTitle: "How the partnership grows",
      roadmap: [
        { title: "First 18 months — Prove the model", text: "Benchmark factories in priority markets, focused on residential storage and two-wheeler swap batteries, backed by standardized line modules, BMS platforms and local-condition databases." },
        { title: "Months 18–36 — Regional replication", text: "Proven models extend to neighbouring markets with regional service points, resident engineers, deeper local supply and optional battery-testing lab and PV-storage integration." },
        { title: "Years 3–5 — A technology empowerment platform", text: "A reusable localization system for emerging markets, extending over time to second-life and recycling lines and joint work on local industry standards — while we remain a technology and supply-chain partner, never a competing terminal brand." },
      ],
      safeguardsTitle: "Safeguards built into every project",
      safeguardsLead: "Local manufacturing is a long-term investment. The project is structured so risks are surfaced early and capacity only grows with proven demand.",
      safeguards: [
        { title: "Market first, capacity in stages", text: "Channel and demand are assessed up front, and expansion follows staged capacity targets rather than one oversized line." },
        { title: "Samples before shipment", text: "Prototypes must pass reliability testing before major line equipment ships, with capacity and yield acceptance criteria agreed in advance." },
        { title: "Certification planned from day one", text: "Local mandatory certifications, timelines and estimated costs are mapped during the survey, with full design and test documentation support through the process." },
        { title: "Policy flexibility", text: "Equipment tariffs, cell access, local-content rules and foreign-exchange conditions are checked early, and the supply structure can adjust as policies change." },
        { title: "Clear brand and IP ownership", text: "Your brand, trademarks and channels are yours. Technology is licensed for your own factory and brand, with confidentiality and scope defined in the agreement." },
        { title: "Milestone-based delivery", text: "Every stage has defined deliverables and acceptance standards, so progress, quality and responsibilities stay transparent for both sides." },
      ],
      connectTitle: "Meet us, or start with a conversation",
      connectText: "We introduce the program at solar, storage and e-mobility exhibitions across East and West Africa and South Asia, through chambers of commerce and industry associations, and in technical content showing real factory builds, battery testing and line training. Referrals from existing partners are welcome.",
      connectItems: [
        "Exhibitions in East & West Africa and South Asia",
        "Connect with us on LinkedIn",
        "Chambers of commerce & industry associations",
        "Factory-build and testing videos on YouTube & TikTok",
        "Partner referrals",
      ],
      ctaTitle: "Planning a local battery factory?",
      ctaText: "Tell us your country, target products, expected capacity and channel strengths. Our engineers will reply with a first assessment and a cooperation proposal.",
    },
  },
  zh: {
    valuesLine: "专注 · 品质 · 诚信",
    homeBusinessTitle: "储能与动力，一体化布局",
    homeBusiness: [
      {
        title: "动力电池",
        text: "车用 LFP PACK、农机、物流车与低速车、小动力与特种装备——设计、仿真、制造、测试全流程自有。",
        category: "catPower",
      },
      {
        title: "储能系统",
        text: "工商液冷储能、光储充一体机、户用储能，以及工地与基站用移动、应急电源。",
        category: "catCommercial",
      },
    ],
    homeCtaTitle: "正在寻找动力电池或储能解决方案？",
    homeCtaText: "无论是车辆配套、设备供电，还是储能项目建设，我们都能为您提供专业的产品选型与定制化方案支持。",
    viewAllProducts: "查看全部产品",
    viewAllApplications: "查看全部应用领域",
    viewManufacturing: "制造与质量",
    viewAllCases: "查看全部案例",
    homeProcessTitle: "一站式工程交付",
    homeProcess: [
      { title: "电芯选型", text: "按工况、气候与成本匹配电芯体系、规格与供应商。" },
      { title: "模块设计", text: "围绕电压、电流与尺寸设计模组结构与 BMS。" },
      { title: "系统集成", text: "电池包、热管理、壳体与接口面向整车或站点集成。" },
      { title: "仿真测试", text: "多学科耦合仿真先行，自有设备完成安全验证。" },
      { title: "制造交付", text: "自主产线自动化装配、全功能测试，交付即可投运。" },
    ],
    homeCasesTitle: "已落地运行的项目",
    aboutStoryTitle: "公司介绍",
    aboutTitle: "关于万航益电",
    aboutPositioning: "动力电池 PACK 与储能系统，从设计、制造到交付的一体化工程服务。",
    aboutFigures: [
      ["2024.08", "成立时间"],
      ["2400 万元", "注册资金"],
      ["6,137 m²", "厂房面积"],
      ["11 项", "专利技术"],
      ["400 套/天", "PACK 标准产能"],
      ["IATF 16949", "汽车行业质量体系"],
    ],
    aboutMfgTitle: "制造实力",
    aboutMfgSub: "自主开发的车规级 PACK 产线，设计、仿真、制造、测试全流程自有。",
    aboutMfgPoints: [
      { title: "自主开发产线", text: "PACK 产线自主开发，整线长 50 m、宽 0.7 m、高 2 m。" },
      { title: "CTP 与多规格模组", text: "一条产线可生产 CTP 产品，以及小模组、大模组、双排模组。" },
      { title: "工序数据共享", text: "电芯筛选、自动化装配、绝缘耐压检测与充放电验证，产线数据每道工序共享。" },
      { title: "仿真先行验证", text: "系统级多学科耦合仿真先行，电芯匹配、热管理与安全裕量在上产线前完成验证。" },
    ],
    aboutCoopTitle: "战略合作与客户",
    aboutCoop: [
      { title: "行业 TOP 电芯战略合作", text: "与行业 TOP 电芯企业战略合作，保障电芯供应与选型匹配，电池模块、电池组与系统设计自有。" },
      { title: "徐州研发中心", text: "徐州研发中心主导海外项目开发，蚌埠工厂覆盖 PACK 设计、仿真、制造、测试全流程。" },
      { title: "集团与校企支持", text: "依托北辰集团资金与技术支持，与矿大合作布局算力电源与新型储能。" },
      { title: "十年团队积累", text: "核心团队在动力与储能开发领域有十年积累。" },
    ],
    missionTitle: "我们的使命",
    mission: "深耕新能源领域，为全球客户提供安全、高效、智能化的电池系统解决方案，助力能源结构转型与绿色低碳发展。",
    strategyTitle: "战略定位",
    strategy: [
      { title: "十年团队积累", text: "核心团队在动力与储能开发领域有十年积累。" },
      { title: "校企合作", text: "与矿大合作布局算力电源与新型储能。" },
      { title: "集团背景", text: "依托北辰集团资金与技术支持。" },
    ],
    rdTitle: "研发中心与团队",
    rd: [
      "徐州研发中心主导海外项目开发，蚌埠工厂覆盖 PACK 设计、仿真、制造、测试全流程。",
      "设计、仿真、试验协同研发，电芯匹配、热管理与安全裕量在上产线前完成验证。",
    ],
    figuresTitle: "公司概览",
    figures: [
      ["2024.08", "成立时间"],
      ["2400 万元", "注册资金"],
      ["6,137 m²", "厂房面积"],
      ["11 项", "专利技术"],
      ["2 项", "注册商标"],
      ["4 项", "企业资质"],
    ],
    partnersTitle: "核心客户与合作伙伴",
    partners: ["宏瑞汽车", "欣鼎汽车", "雷驰汽车", "贝利华"],
    aboutFactoryCaption: "安徽万航益电新能源有限公司 · 蚌埠禹会新型材料产业园",
    lineGalleryTitle: "走进 PACK 生产线",
    lineGallerySub: "自主开发的车规级产线：每套电池包依次经过电芯筛选、自动化装配、绝缘耐压检测与充放电验证，产线数据每道工序共享。",
    processCaptions: [
      "电芯内阻与一致性检测",
      "模组堆叠",
      "电芯扫码归档",
      "自动寻址与极柱清洗",
      "自动激光焊接",
      "绝缘耐压检测",
      "整机吊装",
      "充放电测试",
    ],
    aboutCertSub: "IATF 16949 汽车行业质量管理体系与 ISO 三体系认证，点击证书可放大查看。",
    aboutCerts: [
      { name: "IATF 16949:2016", detail: "汽车行业质量管理体系" },
      { name: "ISO 9001:2015", detail: "质量管理体系认证" },
      { name: "ISO 14001:2015", detail: "环境管理体系认证" },
      { name: "ISO 45001:2018", detail: "职业健康安全管理体系认证" },
    ],
    aboutEnlarge: "放大查看证书",
    viewCertificates: "查看证书",
    solutionBlocksTitle: "解决方案构成",
    solutionBlocks: [
      { title: "工商储能", points: ["需求响应管理、能量储存与调度、削峰填谷、应急电力供应", "峰谷套利，智能运维平台提升能源利用效率", "三级消防，BMS / PCS / EMS 一体设计，3S 同源更安全", "无隔离设计提升效率，独立单簇电池无环流", "适用于工业园区、数据中心、商业楼宇、汽车充电站"] },
      { title: "光储充一体化微网", points: ["光储充一体化微网系统设计与承建", "储能系统产品 + 实施", "微网大脑产品 + 定制化能力", "自研车规级产线，汽车级工艺生产能力"] },
      { title: "虚拟电厂", points: ["基于数据智能与交直流双向流动控制技术", "接入光伏、风电、储能、园区企业负载，构建能源微电网", "“源网荷储”互动协调，提高光伏利用率，科学精细化用能", "智慧云平台：运行监视、资源聚合、调度优化、向市场售卖电量"] },
      { title: "户用储能", points: ["户用光伏配储、家庭备电（UPS）、峰谷套利、阳台储能", "模块化结构易于安装，支持多种通信协议，兼容多种逆变器", "循环寿命长久高效，智能 BMS，出色的安全性能", "适用于偏远地区供电、电动车辆充电、户外和移动场景、智能家居集成", "光储充系统设计与承建、产品 + 实施、标品 + 定制化、自研产线全流程质量管控"] },
    ],
    capacityTitle: "生产能力",
    capacityStats: [
      ["400 套/天", "PACK 标准产能"],
      ["> 15 人", "PACK 装配线人力"],
      ["50 m", "整线长（宽 0.7 m、高 2 m）"],
      ["CTP + 模组", "CTP、小模组、大模组、双排模组"],
    ],
    capacityText: "产线自主开发，可实现 CTP 产品、小模组、大模组、双排模组生产，产线数据每道工序共享。",
    techTitle: "核心技术",
    tech: [
      { title: "PACK 全流程工程", text: "以新能源汽车 PACK 和储能 PACK 集成为核心，含设计、仿真、制造、测试全流程。" },
      { title: "系统级数智化仿真", text: "多学科交叉耦合的系统级数智化仿真，硬件制造前先行验证。" },
      { title: "电芯匹配与均一性", text: "单体性能系统匹配、测试筛选与均一性控制，性能、工况、热管理、气候全面匹配。" },
      { title: "多重冗余安全", text: "多重冗余安全设计，设计、仿真、试验协同研发机制保障。" },
    ],
    equipmentTitle: "研发测试设备",
    equipment: [
      "气密性测试仪", "致茂绝缘耐压测试仪", "跌落测试台", "环境温度模拟箱",
      "充放电柜", "电芯内阻检测仪", "雨淋测试台", "振动测试台", "金相分析检测仪",
    ],
    certTitle: "资质认证",
    process: [
      { title: "需求确认", text: "应用、电压、容量、电流、尺寸、接口、目标标准与年用量。" },
      { title: "电芯与 BMS 设计", text: "与头部电芯企业合作选型，保护策略、电量计量与通讯协议设计。" },
      { title: "结构与热设计", text: "壳体、热管理路径、连接器与安装设计，系统级仿真校核。" },
      { title: "样机与验证", text: "工程样机在自有设备上完成功能、安全与环境测试。" },
      { title: "文件与认证", text: "按目标市场准备测试报告与认证文件。" },
      { title: "量产交付", text: "电芯分选、自主产线装配、老化与全功能测试，每包可追溯。" },
    ],
    casesIntro: "已落地运行的储能项目",
    caseConfigLabel: "项目构成",
    casePartnerLabel: "合作 / 集团项目",
    caseLogicLabel: "收益逻辑",
    contactInfoTitle: "联系方式",
    addressLabel: "地址",
    emailLabel: "邮箱",
    phoneLabel: "电话",
    quoteApps: [
      { value: "Agricultural machinery", label: "新能源农机" },
      { value: "Logistics vehicles", label: "物流车" },
      { value: "Low-speed vehicles", label: "低速车" },
      { value: "Energy storage", label: "储能" },
      { value: "Special equipment", label: "特种装备" },
      { value: "Other", label: "其他" },
    ],
    faq: [
      { q: "询价需要提供哪些信息？", a: "应用场景、标称电压、容量（Ah 或 kWh）、持续与峰值电流、尺寸限制、接口、通讯协议、预估年用量与目标市场。有图纸或样品更好，没有也可以先开始。" },
      { q: "哪些产品可以定制？", a: "车用与农机 PACK、工商与户用储能、移动与应急电源均可按电压、容量、壳体、接口与通讯定制，多数项目从成熟平台出发以缩短周期。" },
      { q: "公司有哪些认证？", a: "公司通过 IATF 16949 与三体系认证，拥有专利技术 11 项。" },
      { q: "产能如何？", a: "自主开发 PACK 产线标准产能 400 套/天，可生产 CTP 产品及小模组、大模组、双排模组。" },
      { q: "海外项目如何对接？", a: "徐州研发中心重点投入海外项目研发。通过询价表单发送需求，工程师将回复设计方向与报价。" },
    ],
    relatedTitle: "同类产品",
    featuresTitle: "产品特点",
    empowerment: {
      navLabel: "技术赋能",
      title: "赋能当地企业，打造本土锂电品牌",
      sub: "为海外合作伙伴交付整套 PACK 工厂、本地化研发与供应链支持",
      homeCardTitle: "我们帮助您构建锂电池工厂，打造本土品牌",
      homeCardLine: "产线 EPC 交付 · 本地化研发 · 供应链服务",
      homeCardText: "帮助海外合作伙伴自建 PACK 工厂、打造自有锂电池品牌——品牌归您、市场归您，我们做您背后的工程与供应链伙伴。",
      positioningTitle: "我们帮助您构建锂电池工厂",
      positioningLead: "我们输出整套小动力锂电、便携储能与户储 PACK 产业化能力，赋能海外本土合作伙伴自建工厂、打造自有锂电池品牌。我们是客户专属的技术总院与供应链中台：不做终端自有品牌，不与客户在本地市场竞争。",
      positioningPoints: [
        { title: "从建厂到品牌成长", text: "以产线 EPC 交付为入口、本地化产品研发为核心、供应链持续服务为长期纽带，陪伴客户从建厂、量产到品牌成长。" },
        { title: "为本地工况而设计", text: "BMS 策略、热管理、壳体防护与电气方案，围绕当地气候、道路、电网、逆变器协议与法规认证开发，而不是把通用设计直接搬过来。" },
        { title: "长期技术陪伴", text: "远程支持、关键阶段现场工程师、固件迭代与新品开发，在产线验收之后持续进行。" },
      ],
      partnersTitle: "适合哪些合作伙伴",
      partnersLead: "已经熟悉本地市场、希望从进口成品电池转向本地制造的伙伴。中小经销商可先从半自动产线起步，随销量扩产。",
      partners: [
        { title: "电动车运营商与换电平台", text: "两轮/三轮电动车运营商、车队与换电网络：自产电池配套自身换电体系并对外分销，摆脱进口关税、长货期与售后滞后。" },
        { title: "光伏集成商与储能经销商", text: "光伏集成商、离网储能 EPC 与储能贸易商：自建 PACK 厂打造自有户储/便携储能品牌，顺应本地制造扶持政策与招投标本地化要求。" },
        { title: "能源项目公司与本土集团", text: "承接乡村电气化、公益能源与政府招标项目的企业——本地制造产能正是投标文件的一部分。" },
      ],
      marketsTitle: "重点市场",
      marketsText: "这些国家对锂电池需求大，本地产能却不足。我们正在当地寻找合作伙伴，一起建锂电池工厂。",
      markets: [
        { name: "坦桑尼亚", region: "东非" },
        { name: "赞比亚", region: "南部非洲" },
        { name: "加纳", region: "西非" },
        { name: "尼日利亚", region: "西非" },
        { name: "肯尼亚", region: "东非" },
        { name: "孟加拉国", region: "南亚" },
        { name: "印尼", region: "东南亚" },
        { name: "越南", region: "东南亚" },
        { name: "墨西哥", region: "拉丁美洲" },
      ],
      advantagesTitle: "为什么与我们一起建厂",
      advantages: [
        { title: "我们本身就是 PACK 生产企业", text: "不是纯设计或装备公司：产线方案全部经过自有工厂量产验证，配套可落地的 SOP、良率管控与失效分析体系，交付一条能稳定出良品的工厂，而不是一堆设备。" },
        { title: "本地化定制研发", text: "高温高湿、沙尘、道路颠簸、电网波动、当地逆变器协议、电压制式与法规认证，从设计之初就纳入方案，并配套 UN38.3、IEC 62619 等认证资料支持。" },
        { title: "一站式供应链中台", text: "电芯、BMS、结构件、连接器、工装辅料与检测设备统一整合、统一质控：可全套 SKD 散件集采交付，也可逐步培育本地二级配套提升本地含量。不强制绑定独家采购。" },
        { title: "品牌完全归客户", text: "商标、产品外观、铭牌、APP 与后台系统均可定制客户自有 LOGO。拿到本地制造商身份，更容易获得政府项目、银行融资与渠道信任，并享受本地制造关税红利。" },
        { title: "投入可轻可重", text: "可从半自动线轻量起步，也可直接上全自动模组 + PACK 线与 MES 系统，产能随市场分阶段成长。" },
        { title: "全周期陪伴式服务", text: "前期调研规划、产品定义与样品开发、产线设计集成、发运安装调试、试产爬坡与良率优化、分层人员培训（操作工、质检、工艺、BMS 维修），以及量产后的持续支持与技改扩容。" },
      ],
      modelsTitle: "合作模式",
      modelsLead: "所有模式可以单独采购，也可以打包组合，客户按需选择，降低决策压力。",
      models: [
        { title: "产线 EPC 总包服务", text: "现场调研、厂房布局规划、产线方案设计、设备选型集成、工装治具、测试系统、图纸、发运、现场安装调试、试产陪跑与基础培训；每个节点都有明确交付物与验收标准。" },
        { title: "产品研发定制服务包", text: "电芯选型、BMS 软硬件开发、结构设计、热仿真、可靠性测试、样品制作与认证资料支持；可按单个型号项目合作，也可签订年度研发框架协议。" },
        { title: "供应链集采服务", text: "SKD 散件代采、来料检验与集货物流，BOM 清单透明；客户后期可自主验证引入其他供应商，不强制锁死采购。" },
        { title: "年度技术顾问服务", text: "量产后的订阅制服务：远程技术支持、BMS 固件升级、故障分析、新品方案评审、产线技改方案与认证更新支持，现场服务按需预约。" },
        { title: "战略合作选项", text: "面向渠道实力强的标杆伙伴，可个案探讨更深度的合作安排，包括以技术与产线服务作价的技术入股。" },
      ],
      tiersTitle: "适配不同阶段的产线方案",
      tiers: [
        { title: "入门半自动线", text: "月产 500–2,000 套，投入低，快速跑通市场，优先做标准化户储与两轮电池。" },
        { title: "标准半自动化 PACK 线", text: "超声/激光焊接、绝缘耐压与 EOL 综合测试，面向户储、两轮主力量产。" },
        { title: "高阶全自动线 + MES", text: "全自动模组 + PACK 线与 MES 追溯系统，面向规模化换电与大型储能订单。" },
      ],
      milestonesTitle: "从调研到量产的落地路径",
      milestones: [
        { title: "阶段 1 · 1–4 周 — 前期调研与方案锁定", text: "调研市场、气候、电网、法规、认证与厂房条件，定下产品、产能和预算。交付可研简报、厂房布局、产线方案、投资测算和首版样品。" },
        { title: "阶段 2 · 4–16 周 — 产品开发与产线筹备", text: "开发 BMS 与结构，做样品可靠性测试，同步制造设备与工装，编好 SOP、质检文件和培训手册。样品测试通过、图纸签批后验收。" },
        { title: "阶段 3 · 现场 2–8 周 — 安装调试与试产爬坡", text: "设备安装、管线对接、联调和试产，逐项解决良率问题并培训各岗位人员。连续达到约定产能与良率后终验收。" },
        { title: "阶段 4 · 长期 — 量产赋能与品牌孵化", text: "协助建本地质检实验室，持续迭代新品，对接当地检测机构，支持市场推广与政府项目申报。" },
      ],
      roadmapTitle: "合作如何一步步成长",
      roadmap: [
        { title: "0–18 个月 — 跑通样板", text: "在重点市场落地标杆工厂，聚焦户储与两轮换电两大刚需赛道，沉淀标准化产线模块库、BMS 平台库与各地工况数据库。" },
        { title: "18–36 个月 — 区域复制", text: "向同区域邻国复制成熟模式，设立区域技术服务站点与常驻工程师，深化本地配套，并可配套电池检测实验室与光储一体化方案。" },
        { title: "3–5 年 — 技术赋能生态平台", text: "形成可快速复用的 PACK 本土化赋能体系，逐步延伸到梯次利用与回收产线，并与本土伙伴共同参与当地行业规范建设；我们始终定位技术与供应链服务商，不进入终端品牌赛道。" },
      ],
      safeguardsTitle: "每个项目内置的风险管控",
      safeguardsLead: "本地建厂是长期投入。项目结构让风险在前期就被识别，产能只随已验证的需求成长。",
      safeguards: [
        { title: "市场先行、分阶段扩产", text: "前期重点核查渠道与需求，合同约定分阶段产能目标，不一次性上超大产能。" },
        { title: "样品先行验证", text: "样品未通过可靠性测试，不启动产线大批量发货；良率与产能验收指标提前约定。" },
        { title: "认证从第一天规划", text: "前期调研列明当地强制认证清单、周期与预估费用，全程提供设计与测试资料支持。" },
        { title: "政策弹性预留", text: "前期核查设备进口关税、电芯准入、本地含量与外汇管制，方案预留弹性，政策变动时可快速调整供应链结构。" },
        { title: "品牌与知识产权清晰", text: "品牌、商标与市场渠道全部归客户；技术授权限于客户自身工厂生产自有品牌产品，保密与范围在协议中明确。" },
        { title: "里程碑式交付", text: "每个阶段都有明确交付物与验收标准，进度、质量与责任对双方都透明。" },
      ],
      connectTitle: "在哪里遇见我们，或直接开始对话",
      connectText: "我们在东非、西非与南亚的光伏储能展、电动车展上介绍这一计划，也通过商会与行业协会、以及展示样板工厂投产、电池测试与产线培训实拍的技术内容与伙伴相识。现有伙伴的转介绍同样欢迎。",
      connectItems: [
        "东非、西非与南亚行业展会",
        "在 LinkedIn 与我们联系",
        "商会与行业协会资源",
        "YouTube 与 TikTok 工厂实拍内容",
        "合作伙伴转介绍",
      ],
      ctaTitle: "正在规划本地电池工厂？",
      ctaText: "告诉我们您的国家、目标产品、预期产能与渠道优势，工程师将回复初步评估与合作方案。",
    },
  },
};

/* ---------- localization: English + Simplified Chinese are authored in
   this file; the other 23 languages carry a full translation of every
   body string in translations.ts (keyed by the English source, and by the
   Simplified Chinese source for Traditional Chinese). No language falls
   back to English body copy. ---------- */
export function bi(text: BiText, lang: string): string {
  const override = cmsText(lang, text.en, text.zh);
  if (override !== undefined) return override;
  if (lang === "en") return text.en;
  if (lang === "zh-Hans") return text.zh;
  if (lang === "zh-Hant") return BODY_TR_HANT[text.zh] ?? text.zh;
  return BODY_TR[lang]?.[text.en] ?? text.en;
}
/** Localize a one-off UI string authored as an English/Chinese pair. */
export function tr(lang: string, en: string, zh: string): string {
  return bi({ en, zh }, lang);
}
export function companyName(lang: string): string {
  const override = cmsText(lang, COMPANY_EN, COMPANY_CN);
  if (override !== undefined) return override;
  if (lang === "zh-Hans") return COMPANY_CN;
  if (lang === "zh-Hant") return BODY_TR_HANT[COMPANY_CN] ?? COMPANY_CN;
  return COMPANY_EN;
}
export function addressLine(lang: string): string {
  const override = cmsText(lang, ADDRESS_EN, ADDRESS_CN);
  if (override !== undefined) return override;
  if (lang === "zh-Hans") return ADDRESS_CN;
  if (lang === "zh-Hant") return BODY_TR_HANT[ADDRESS_CN] ?? ADDRESS_CN;
  return ADDRESS_EN;
}

function localizeCopy(source: PageCopy, dict: Record<string, string>, lang: string): PageCopy {
  const map = (v: unknown, path: string): unknown => {
    if (typeof v === "string") {
      // Proper names and stored values stay as authored: partner company
      // names, quote-form option values (saved on inquiries), business-line
      // category keys and certificate standard names.
      if (path.endsWith(".value") || path.endsWith(".category")) return v;
      // Admin override (keyed by the English source here; the zh-Hant path
      // localizes from COPY.zh so its key is the Chinese source).
      const override = cmsText(lang, v, v);
      if (override !== undefined) return override;
      if (path.startsWith("partners") || path.endsWith(".name")) return v;
      return dict[v] ?? v;
    }
    if (Array.isArray(v)) return v.map((x, i) => map(x, `${path}[${i}]`));
    if (v && typeof v === "object") {
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, map(x, path ? `${path}.${k}` : k)]));
    }
    return v;
  };
  return map(source, "") as PageCopy;
}

const copyCache = new Map<string, PageCopy>();
export function pageCopy(lang: string): PageCopy {
  const cacheKey = `${lang}@${cmsVersion()}`;
  const cached = copyCache.get(cacheKey);
  if (cached) return cached;
  const copy = lang === "en"
    ? localizeCopy(COPY.en, {}, lang)
    : lang === "zh-Hans"
      ? localizeCopy(COPY.zh, {}, lang)
      : lang === "zh-Hant"
        ? localizeCopy(COPY.zh, BODY_TR_HANT, lang)
        : localizeCopy(COPY.en, BODY_TR[lang] ?? {}, lang);
  copyCache.set(cacheKey, copy);
  return copy;
}
