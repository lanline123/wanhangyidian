/* GEO (generative-engine) product data: a short spec summary and 3-5
   buyer questions per product, authored in English + Simplified Chinese
   from the published product data in content.ts (other languages fall
   back through bi() like the rest of the copy). The same Q&A renders
   visibly on the product page, is injected into the standalone
   server's initial HTML (standalone/server.ts mirrors this table),
   and feeds FAQPage JSON-LD (no Product markup: owner ruled 2026-12-18 to remove it and clear the GSC invalid-item report; specs live in visible text + FAQ) — one text
   for visitors, search engines and AI crawlers alike. Unconfirmed
   figures (tractor Ah, 4.5 kWh output power) are deliberately absent. */
import type { BiText } from "./content";

export interface ProductGeo {
  specs: { label: BiText; value: string }[];
  faq: { q: BiText; a: BiText }[];
}
const L = (en: string, zh: string): BiText => ({ en, zh });

export const PRODUCT_GEO: Record<string, ProductGeo> = {
  "vehicle-lfp-pack": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "76.8–332.8 V" },
      { label: L("Rated capacity", "额定容量"), value: "100–200 Ah" },
      { label: L("Rated energy", "额定电量"), value: "8–34.6 kWh" },
      { label: L("Chemistry", "电芯体系"), value: "LFP (lithium iron phosphate)" },
      { label: L("Protection", "防护等级"), value: "IP67" },
      { label: L("Heating", "加热"), value: "Heating film" },
    ],
    faq: [
      { q: L("What vehicles is this LFP battery pack for?", "这款 LFP 电池 PACK 适用于哪些车辆？"), a: L("It is built for passenger and commercial electric vehicles, with variants from 76.8 V / 8 kWh up to 332.8 V / 34.6 kWh.", "适用于乘用与商用电动汽车，型号覆盖 76.8 V / 8 kWh 至 332.8 V / 34.6 kWh。") },
      { q: L("Does the pack work in cold climates?", "低温环境能用吗？"), a: L("Yes. A heating film is fitted across the range and the enclosure is IP67 sealed.", "可以。全系带加热膜，壳体 IP67 防护。") },
      { q: L("Can voltage, capacity and dimensions be customized?", "电压、容量和尺寸可以定制吗？"), a: L("Yes. As the manufacturer we customize voltage, capacity, enclosure dimensions and communication to your vehicle platform.", "可以。我们是制造商，可按您的车型平台定制电压、容量、壳体尺寸与通讯。") },
      { q: L("What do you need for a quotation?", "询价需要提供什么？"), a: L("Send the target voltage (V), capacity (Ah), energy (kWh), installation space and estimated quantity via the contact page.", "请通过联系页提供目标电压（V）、容量（Ah）、电量（kWh）、安装空间与预计数量。") },
    ],
  },
  "parking-start-battery": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "25.6–38.4 V" },
      { label: L("Rated energy", "额定电量"), value: "3.6–7.168 kWh" },
      { label: L("Voltage classes", "电压等级"), value: "24 V / 36 V" },
      { label: L("Application", "应用"), value: "Truck parking air conditioning and engine starting" },
    ],
    faq: [
      { q: L("What does a parking and starting battery do?", "驻启电池是做什么的？"), a: L("It powers the truck parking air conditioner while parked without idling the engine, and also supports engine starting.", "停车时为货车驻车空调供电、无需怠速，同时支持发动机启动。") },
      { q: L("What voltage and energy options are available?", "有哪些电压和电量可选？"), a: L("24 V and 36 V classes, rated 25.6–38.4 V and 3.6–7.168 kWh depending on model.", "有 24 V 与 36 V 等级，额定 25.6–38.4 V、3.6–7.168 kWh，视型号而定。") },
      { q: L("Is OEM supply available?", "支持 OEM 供货吗？"), a: L("Yes. We supply truck fleets, dealers and equipment makers on an OEM basis with customized capacity and enclosure.", "支持。面向车队、经销商与设备厂 OEM 供货，容量与壳体可定制。") },
      { q: L("How do I choose the right model?", "怎么选型号？"), a: L("Tell us the air-conditioner power, nightly runtime target and battery-box dimensions; our engineers will match a model.", "告诉我们空调功率、夜间续航目标与电池仓尺寸，工程师会匹配型号。") },
    ],
  },
  "laser-mower-battery": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "320 V" },
      { label: L("Rated energy", "额定电量"), value: "9.81 kWh" },
      { label: L("Chemistry", "电芯体系"), value: "Prismatic LFP" },
      { label: L("Protection", "防护等级"), value: "IP67" },
      { label: L("Heating", "加热"), value: "Heating film" },
    ],
    faq: [
      { q: L("What equipment is this battery for?", "这款电池用于什么设备？"), a: L("It is a 320 V prismatic LFP pack for laser-guided mowing equipment and robotic lawn mowers.", "这是 320 V 方形磷酸铁锂电池包，用于激光割草设备与割草机器人。") },
      { q: L("What are the key ratings?", "主要参数是什么？"), a: L("Rated voltage 320 V and rated energy 9.81 kWh, with heating film and IP67 sealing.", "额定电压 320 V、额定电量 9.81 kWh，带加热膜、IP67 防护。") },
      { q: L("Can it be adapted to our mower platform?", "能适配我们的割草机平台吗？"), a: L("Yes. Voltage, capacity, enclosure and communication can be customized to your equipment.", "可以。电压、容量、壳体与通讯均可按设备定制。") },
      { q: L("How do I request a quote?", "如何询价？"), a: L("Send equipment type, target voltage and energy, dimensions and quantity via the contact page.", "请通过联系页提供设备类型、目标电压与电量、尺寸和数量。") },
    ],
  },
  "autonomous-tractor-battery": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "537.6 V" },
      { label: L("Rated energy", "额定电量"), value: "123 / 246 / 369 kWh" },
      { label: L("Chemistry", "电芯体系"), value: "Prismatic LFP" },
      { label: L("Protection", "防护等级"), value: "IP67" },
      { label: L("Heating", "加热"), value: "Heating film" },
    ],
    faq: [
      { q: L("What is this battery system designed for?", "这套电池系统是为什么设计的？"), a: L("Autonomous electric tractors and agricultural machinery needing a high-voltage 537.6 V LFP system.", "为无人电动拖拉机与农机设计的高压 537.6 V 磷酸铁锂系统。") },
      { q: L("How much energy is available?", "电量有哪些规格？"), a: L("Energy options are 123 kWh, 246 kWh and 369 kWh, scalable to the machine and duty cycle.", "电量可选 123 kWh、246 kWh 与 369 kWh，按机型与工况扩展。") },
      { q: L("Is it suitable for field conditions?", "适应田间工况吗？"), a: L("Yes. Heating film and IP67 sealing are fitted for outdoor agricultural work.", "适应。带加热膜与 IP67 防护，面向户外农机作业。") },
      { q: L("Do you supply agricultural machinery makers?", "给农机厂供货吗？"), a: L("Yes, on an OEM basis. Send machine power, voltage, energy target and quantity for a quotation.", "供货，OEM 方式。请提供整机功率、电压、电量目标与数量询价。") },
    ],
  },
  "ess-261-liquid-cooled": {
    specs: [
      { label: L("Rated energy", "额定电量"), value: "261 kWh" },
      { label: L("AC rated power", "交流额定功率"), value: "125 kW" },
      { label: L("Voltage range", "电压范围"), value: "702–936 V" },
      { label: L("Cooling", "冷却方式"), value: "Liquid cooling" },
      { label: L("Grid connection", "并网"), value: "380 / 400 V, three-phase four-wire" },
      { label: L("Frequency", "频率"), value: "50 Hz" },
    ],
    faq: [
      { q: L("What is a 261 kWh liquid-cooled storage cabinet used for?", "261 kWh 液冷储能柜用在什么场景？"), a: L("Commercial and industrial peak shaving, demand response and backup power, with 125 kW AC output.", "工商业削峰填谷、需求响应与应急备电，交流输出 125 kW。") },
      { q: L("Why liquid cooling?", "为什么用液冷？"), a: L("Liquid cooling keeps cell temperatures uniform in a high-density 261 kWh cabinet, supporting stable daily cycling.", "液冷让高密度 261 kWh 柜内电芯温度均匀，支撑稳定的日常充放电循环。") },
      { q: L("Can several cabinets be combined for a larger project?", "多台柜子能组合成大项目吗？"), a: L("Yes. Cabinets can be combined for larger C&I projects; our engineers size the system to your load and tariff.", "可以。多台组合面向更大工商业项目，工程师按负荷与电价结构做容量设计。") },
      { q: L("What information is needed for sizing and a quote?", "容量设计和询价需要什么信息？"), a: L("Site load profile, peak demand, tariff structure, available space and grid connection details.", "站点负荷曲线、峰值需量、电价结构、可用场地与并网条件。") },
    ],
  },
  "pv-storage-charging-unit": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "665.6 V" },
      { label: L("Rated capacity", "额定容量"), value: "314 Ah" },
      { label: L("Rated energy", "额定电量"), value: "209 kWh" },
      { label: L("DC voltage range", "直流电压范围"), value: "600–1000 V" },
      { label: L("Rated AC power", "交流额定功率"), value: "125 kVA" },
      { label: L("Chemistry", "电芯体系"), value: "LFP (lithium iron phosphate)" },
    ],
    faq: [
      { q: L("What does a PV-storage-charging unit integrate?", "光储充一体机集成什么？"), a: L("Photovoltaic generation, battery storage and EV charging in one unit for charging stations and microgrids.", "将光伏发电、电池储能与电动汽车充电集成于一体，适用于充电站与微电网。") },
      { q: L("What are the storage ratings?", "储能参数是多少？"), a: L("665.6 V, 314 Ah and 209 kWh, with a 600–1000 V DC range and 125 kVA rated AC power.", "665.6 V、314 Ah、209 kWh，直流范围 600–1000 V，交流额定功率 125 kVA。") },
      { q: L("Do you support solar PV energy storage solution design?", "提供光伏储能方案设计支持吗？"), a: L("Yes. Our engineers support solution design for PV, storage and charging sizing together, not just equipment supply.", "提供。工程师可做光伏、储能与充电的整体方案设计，不只是供设备。") },
      { q: L("What should I send for a project quotation?", "项目询价要提供什么？"), a: L("Site location, PV capacity, charger count and power, grid capacity and daily charging demand.", "站点位置、光伏容量、充电桩数量与功率、电网容量与日充电需求。") },
    ],
  },
  "diesel-storage-system": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "768 V" },
      { label: L("Rated capacity", "额定容量"), value: "200 Ah" },
      { label: L("Rated energy", "额定电量"), value: "153.6 kWh" },
      { label: L("Options", "可选电量"), value: "76.8 / 153.6 kWh" },
      { label: L("Cooling", "冷却方式"), value: "Air cooling" },
      { label: L("Chemistry", "电芯体系"), value: "Prismatic LFP" },
    ],
    faq: [
      { q: L("What is a diesel hybrid energy storage system?", "柴储混合储能系统是什么？"), a: L("Battery storage paired with a diesel generator, so the generator runs less and site power stays resilient off-grid.", "电池储能与柴油发电机配套，减少发电机运行时间，保障离网站点供电。") },
      { q: L("What ratings are available?", "有哪些规格？"), a: L("76.8 kWh and 153.6 kWh options; the 153.6 kWh system is rated 768 V and 200 Ah, air-cooled.", "可选 76.8 kWh 与 153.6 kWh；153.6 kWh 系统额定 768 V、200 Ah，风冷。") },
      { q: L("Where is it typically used?", "典型应用在哪里？"), a: L("Remote sites, construction and industrial locations where grid power is weak or unavailable.", "电网薄弱或无电的偏远站点、工地与工业场所。") },
      { q: L("How is it sized for a site?", "如何按站点选型？"), a: L("Send generator rating, load profile and required backup hours; we size storage to the duty.", "提供发电机功率、负荷曲线与所需备电时长，我们按工况定容量。") },
    ],
  },
  "residential-storage": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "51.2 V" },
      { label: L("Rated energy", "额定电量"), value: "5.12 / 10.547 / 16.076 kWh" },
      { label: L("Installation", "安装方式"), value: "Wall-mounted / floor-standing" },
      { label: L("Parallel units (max.)", "最大并机数"), value: "6" },
      { label: L("PV input voltage", "光伏输入电压"), value: "100–500 V" },
    ],
    faq: [
      { q: L("What home battery sizes are available?", "家庭储能有哪些容量？"), a: L("5 kWh, 10 kWh and 16 kWh class systems (5.12, 10.547 and 16.076 kWh), wall-mounted or floor-standing.", "5 kWh、10 kWh、16 kWh 级别（5.12、10.547、16.076 kWh），壁挂或落地安装。") },
      { q: L("What is it used for at home?", "家庭里用来做什么？"), a: L("Rooftop PV self-consumption, backup power during outages and peak-valley tariff arbitrage.", "户用光伏自发自用、停电备电与峰谷电价套利。") },
      { q: L("Can capacity be expanded later?", "以后能扩容吗？"), a: L("Yes, up to 6 units in parallel, so a home system can grow with demand.", "可以，最多 6 台并机，家庭系统可随需求扩展。") },
      { q: L("Do you supply distributors wholesale?", "面向经销商批发吗？"), a: L("Yes. We supply home energy storage wholesale to distributors and installers; request wholesale pricing via the contact page.", "批发。面向经销商与安装商供应家庭储能，请通过联系页索取批发报价。") },
    ],
  },
  "home-5kwh-all-in-one": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "51.2 V" },
      { label: L("Rated energy", "额定电量"), value: "5.12 kWh" },
      { label: L("Inverter output", "逆变器输出"), value: "3 kW" },
      { label: L("PV input voltage", "光伏输入电压"), value: "100–500 V" },
      { label: L("PV input power (max.)", "光伏输入功率（最大）"), value: "6600 W" },
      { label: L("Max. stack", "最大堆叠"), value: "16 packs" },
    ],
    faq: [
      { q: L("What does all-in-one mean here?", "一体机是什么意思？"), a: L("Battery and 3 kW PCS inverter are in one unit, so there is no separate inverter to wire up.", "电池与 3 kW PCS 逆变器合为一体，无需另配逆变器接线。") },
      { q: L("What are the key ratings?", "主要参数是什么？"), a: L("51.2 V, 5.12 kWh and 3 kW inverter output, with 100–500 V PV input.", "51.2 V、5.12 kWh、逆变器输出 3 kW，光伏输入 100–500 V。") },
      { q: L("Can I add more capacity later?", "以后能加容量吗？"), a: L("Yes. Battery packs stack up to 16 high as the home needs more energy.", "可以。电池包最多堆叠 16 个，容量随家庭需求扩展。") },
      { q: L("Is wholesale or OEM supply available?", "支持批发或 OEM 吗？"), a: L("Yes, for distributors and private-label brands. Request a quote with your estimated quantity.", "支持，面向经销商与贴牌品牌。请带预计数量询价。") },
    ],
  },
  "mobile-construction-storage": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "51.2 V" },
      { label: L("Rated capacity", "额定容量"), value: "206 Ah" },
      { label: L("Rated energy", "额定电量"), value: "11.776 kWh" },
      { label: L("Continuous discharge power", "持续放电功率"), value: "6 kW" },
      { label: L("PV input voltage", "光伏输入电压"), value: "100–500 V" },
      { label: L("Charging", "充电方式"), value: "PV input and grid direct charging" },
    ],
    faq: [
      { q: L("What is mobile construction-site storage for?", "工地移动储能用来做什么？"), a: L("Powering tools, lighting and site equipment where grid power is unavailable or unstable.", "在无电或供电不稳的工地，为工具、照明与设备供电。") },
      { q: L("What are the key ratings?", "主要参数是什么？"), a: L("51.2 V, 206 Ah, 11.776 kWh and 6 kW continuous discharge power, with AC sockets.", "51.2 V、206 Ah、11.776 kWh，持续放电功率 6 kW，带交流插座。") },
      { q: L("How is it recharged?", "怎么充电？"), a: L("By PV input (100–500 V) or direct grid charging when power is available.", "可光伏接入充电（100–500 V），有电时也可市电直充。") },
      { q: L("Can it be customized for a fleet or rental business?", "能为车队或租赁业务定制吗？"), a: L("Yes. Capacity, output and enclosure can be customized; send your use case and quantity for a quote.", "可以。容量、输出与壳体可定制，请提供使用场景与数量询价。") },
    ],
  },
  "base-station-backup": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "51.2 V" },
      { label: L("Rated capacity", "额定容量"), value: "100 Ah" },
      { label: L("Rated energy", "额定电量"), value: "5.12 kWh" },
      { label: L("Discharge current", "放电电流"), value: "100 A" },
      { label: L("Communication", "通讯"), value: "RS485, parallel operation supported" },
      { label: L("Chemistry", "电芯体系"), value: "LFP (lithium iron phosphate)" },
    ],
    faq: [
      { q: L("What is this backup battery for?", "这款备电电池用于什么？"), a: L("Telecom base stations that need reliable 51.2 V backup power during grid outages.", "通信基站停电时提供可靠的 51.2 V 应急备电。") },
      { q: L("What are the key ratings?", "主要参数是什么？"), a: L("51.2 V, 100 Ah, 5.12 kWh and 100 A discharge current, with RS485 communication.", "51.2 V、100 Ah、5.12 kWh，放电电流 100 A，RS485 通讯。") },
      { q: L("Can units run in parallel for longer backup?", "能并机延长备电吗？"), a: L("Yes, parallel operation is supported to extend backup capacity.", "可以，支持并机扩展备电容量。") },
      { q: L("Do you supply telecom projects on an OEM basis?", "面向通信项目 OEM 供货吗？"), a: L("Yes. Send site load, backup hours and quantity for a project quotation.", "供货。请提供站点负荷、备电时长与数量获取项目报价。") },
    ],
  },
  "portable-1kwh": {
    specs: [
      { label: L("Rated energy", "额定电量"), value: "1.0048 kWh" },
      { label: L("AC output", "交流输出"), value: "230 V AC, 550 W max." },
      { label: L("PV charging input", "光伏充电输入"), value: "11–55 V DC, 10 A max." },
      { label: L("Grid charging input", "市电充电输入"), value: "220 V, 550 W max." },
      { label: L("Weight", "重量"), value: "10.6 kg" },
    ],
    faq: [
      { q: L("What can a 1 kWh portable power station run?", "1 kWh 便携式储能能带什么？"), a: L("Camping, fishing, livestreaming and home backup loads within its 550 W AC output.", "露营、钓鱼、直播与家庭备电等 550 W 交流输出以内的负载。") },
      { q: L("How is it recharged?", "怎么充电？"), a: L("By solar panel (11–55 V DC input) or grid charging at up to 550 W.", "可太阳能板充电（11–55 V 直流输入），也可市电充电，最大 550 W。") },
      { q: L("Is wholesale or private-label supply available?", "支持批发或贴牌吗？"), a: L("Yes. We manufacture portable power stations wholesale and OEM/private label for distributors.", "支持。我们批发制造便携式储能，支持经销商 OEM/贴牌。") },
      { q: L("How do I get wholesale pricing?", "如何获取批发价？"), a: L("Send estimated quantity and target market via the contact page.", "请通过联系页提供预计数量与目标市场。") },
    ],
  },
  "portable-2kwh": {
    specs: [
      { label: L("Rated energy", "额定电量"), value: "2.0096 kWh" },
      { label: L("AC output", "交流输出"), value: "230 V AC, 1000 W max." },
      { label: L("PV charging input", "光伏充电输入"), value: "11–55 V DC, 15 A max." },
      { label: L("Grid charging input", "市电充电输入"), value: "220 V, 1000 W max." },
      { label: L("Weight", "重量"), value: "20.6 kg" },
    ],
    faq: [
      { q: L("What can a 2 kWh portable power station run?", "2 kWh 便携式储能能带什么？"), a: L("Market stalls, photo shoots, work sites and trips needing up to 1000 W AC output.", "摆摊、拍摄、工地与出游等 1000 W 交流输出以内的负载。") },
      { q: L("How is it recharged?", "怎么充电？"), a: L("By solar panel (11–55 V DC input) or grid charging at up to 1000 W.", "可太阳能板充电（11–55 V 直流输入），也可市电充电，最大 1000 W。") },
      { q: L("Is wholesale or private-label supply available?", "支持批发或贴牌吗？"), a: L("Yes. We manufacture portable power stations wholesale and OEM/private label for distributors.", "支持。我们批发制造便携式储能，支持经销商 OEM/贴牌。") },
      { q: L("How do I get wholesale pricing?", "如何获取批发价？"), a: L("Send estimated quantity and target market via the contact page.", "请通过联系页提供预计数量与目标市场。") },
    ],
  },
  "portable-45kwh": {
    specs: [
      { label: L("Rated energy", "额定电量"), value: "4.5 kWh" },
      { label: L("Form factor", "形态"), value: "Trolley portable power station on wheels" },
      { label: L("PV charging input", "光伏充电输入"), value: "11–55 V DC, 10 A max." },
      { label: L("Weight", "重量"), value: "40 kg" },
    ],
    faq: [
      { q: L("What is the 4.5 kWh trolley power station for?", "4.5 kWh 拉杆储能用来做什么？"), a: L("Powering a whole camp, market stall or work crew for hours, moved like a suitcase on wheels.", "像拉杆箱一样拖着走，一台为营地、摊位或施工班组供电数小时。") },
      { q: L("How is it recharged?", "怎么充电？"), a: L("By solar panel (11–55 V DC input) or grid charging.", "可太阳能板充电（11–55 V 直流输入），也可市电充电。") },
      { q: L("Is wholesale or OEM supply available?", "支持批发或 OEM 吗？"), a: L("Yes, for distributors and private-label brands.", "支持，面向经销商与贴牌品牌。") },
      { q: L("How do I get a quotation?", "如何询价？"), a: L("Send estimated quantity and target market via the contact page; our engineers confirm the configuration with you.", "请通过联系页提供预计数量与目标市场，工程师会与您确认配置。") },
    ],
  },
  "ess-522-liquid-cooled": {
    specs: [
      { label: L("Rated voltage", "额定电压"), value: "832 V DC" },
      { label: L("Rated capacity", "额定容量"), value: "628 Ah" },
      { label: L("Rated energy", "额定电量"), value: "522.496 kWh" },
      { label: L("AC output power", "交流输出功率"), value: "250 kW" },
      { label: L("Cooling", "冷却方式"), value: "Liquid cooling" },
      { label: L("Grid/island switching", "并离网切换"), value: "Supported" },
    ],
    faq: [
      { q: L("What is a 522 kWh liquid-cooled BESS cabinet for?", "522 kWh 液冷储能柜用在什么场景？"), a: L("Large commercial and industrial peak shaving, demand management and backup at 250 kW per cabinet.", "大型工商业削峰填谷、需量管理与备电，单柜 250 kW。") },
      { q: L("What are the key ratings?", "主要参数是什么？"), a: L("832 V DC, 628 Ah, 522.496 kWh and 250 kW AC output, liquid-cooled with two-level BMS and fire protection.", "832 V DC、628 Ah、522.496 kWh、交流输出 250 kW，液冷、二级 BMS 与消防防护。") },
      { q: L("Can it switch between grid-connected and islanded operation?", "支持并离网切换吗？"), a: L("Yes, grid-connected / islanded switching is supported.", "支持并网与离网切换。") },
      { q: L("What is needed for project sizing?", "项目选型需要什么？"), a: L("Load profile, peak demand, tariff, space and grid connection details for engineering sizing and a quote.", "负荷曲线、峰值需量、电价、场地与并网条件，用于工程选型与报价。") },
    ],
  },
};

/* ---------- targeted push (lightweight): market segment by IP country ----------
   Reuses the existing country-code lookup (api.country.is, code only,
   IP never stored). Only the ORDER of the four home featured products
   and one inquiry-guidance line change; every product stays on the
   page, URLs never redirect, and crawlers see the complete default
   page. Admin can turn it off with site setting geoTargeting=off.
   ?geo=<CC> previews a segment (e.g. ?geo=DE) without changing language. */
export type GeoSegment = "residential" | "commercial" | "factory" | "default";

const GEO_RESIDENTIAL = new Set([
  "DE", "AT", "CH", "NL", "BE", "LU", "PL", "CZ", "SK", "HU", "ES", "PT",
  "IT", "FR", "GB", "IE", "AU", "NZ", "JP", "KR", "US", "CA", "SE", "NO",
  "DK", "FI",
]);
const GEO_COMMERCIAL = new Set([
  "SA", "AE", "QA", "KW", "OM", "BH", "EG", "MA", "DZ", "TN", "ZA", "IN",
  "PK", "TR", "BR", "AR", "CL", "CO", "PE", "TH", "MY", "PH", "SG",
]);
/* The nine priority markets named on the empowerment page. */
const GEO_FACTORY = new Set(["TZ", "ZM", "GH", "NG", "KE", "BD", "ID", "VN", "MX"]);

export function geoSegment(country: string | null | undefined): GeoSegment {
  const cc = (country ?? "").trim().toUpperCase();
  if (GEO_FACTORY.has(cc)) return "factory";
  if (GEO_RESIDENTIAL.has(cc)) return "residential";
  if (GEO_COMMERCIAL.has(cc)) return "commercial";
  return "default";
}

export const GEO_FEATURED_ORDER: Record<GeoSegment, string[]> = {
  default: ["vehicle-lfp-pack", "autonomous-tractor-battery", "residential-storage", "ess-261-liquid-cooled"],
  residential: ["residential-storage", "ess-261-liquid-cooled", "vehicle-lfp-pack", "autonomous-tractor-battery"],
  commercial: ["ess-261-liquid-cooled", "residential-storage", "vehicle-lfp-pack", "autonomous-tractor-battery"],
  factory: ["residential-storage", "ess-261-liquid-cooled", "vehicle-lfp-pack", "autonomous-tractor-battery"],
};

export const GEO_GUIDANCE: Record<Exclude<GeoSegment, "default">, { title: BiText; text: BiText }> = {
  residential: {
    title: L("Home energy storage for your market", "面向您所在市场的家庭储能"),
    text: L(
      "Distributors and installers: 5–16 kWh wall-mount and all-in-one home storage, wholesale from our factory. Tell us your market and quantity for pricing.",
      "经销商与安装商：5–16 kWh 壁挂与一体式家庭储能，工厂批发直供。告诉我们您的市场与数量获取报价。"),
  },
  commercial: {
    title: L("C&I storage for peak shaving and backup", "工商业储能：削峰填谷与备电"),
    text: L(
      "261 / 522 kWh liquid-cooled cabinets for factories, charging stations and microgrids. Send your load profile and our engineers will size the system.",
      "261 / 522 kWh 液冷储能柜，面向工厂、充电站与微电网。发送负荷情况，工程师为您做容量设计。"),
  },
  factory: {
    title: L("Build lithium batteries locally, with our support", "在本地建锂电池工厂，我们全程支持"),
    text: L(
      "Your market is one of our priority markets for local PACK manufacturing. Start with home storage supply, or talk to us about a turnkey battery pack factory and your own local brand.",
      "您所在市场是我们本地化 PACK 制造的重点市场。可先从家庭储能供货开始，或与我们谈整厂交付、打造本土品牌。"),
  },
};
