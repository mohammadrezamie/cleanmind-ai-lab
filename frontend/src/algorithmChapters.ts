import type { SimulationCommand } from "./types";

export type Lesson = {
  id: string; title: string; subtitle: string; takeaway: string; limitation: string;
  initialBattery?: number;
  movingCart?: boolean;
  prepare: SimulationCommand; notes: readonly { anchor: string; title: string; detail: string }[];
};

export const lessons: readonly Lesson[] = [
  {
    id: "baseline-reactive-avoidance", title: "Reactive Navigation",
    subtitle: "حرکت بدون نقشه",
    takeaway: "فاصله کم → چرخش؛ فضای باز → حرکت.",
    limitation: "بدون برنامه مسیر؛ احتمال تکرار.",
    prepare: "baseline",
    notes: [
      { anchor: "front_clearance = min(", title: "Sense", detail: "کمترین فاصله در محدوده جلوی ربات را از داده سنسورها استخراج می‌کند." },
      { anchor: "if front_clearance < 0.72:", title: "Decide", detail: "اگر فاصله کمتر از آستانه ۰٫۷۲ متر باشد، حرکت مستقیم را متوقف می‌کند." },
      { anchor: "direction = 1.0", title: "Turn", detail: "میانگین فاصله سمت چپ و راست مقایسه می‌شود تا جهت چرخش انتخاب شود." }
    ]
  },
  {
    id: "occupancy-grid", title: "Occupancy Grid Mapping",
    subtitle: "از اسکن تا نقشه",
    takeaway: "هر اسکن، احتمال وجود مانع را اصلاح می‌کند.",
    limitation: "موقعیت معلوم؛ نه SLAM کامل.",
    prepare: "baseline",
    notes: [
      { anchor: "free.update(", title: "Ray traversal", detail: "سلول‌هایی که پرتو پیش از برخورد از آن‌ها عبور کرده، به مجموعه شواهد فضای آزاد افزوده می‌شوند." },
      { anchor: "if reading.hit:", title: "Hit evidence", detail: "فقط در صورت ثبت برخورد، انتهای پرتو به‌عنوان شاهد وجود مانع بررسی می‌شود." },
      { anchor: "for cell in free - occupied:", title: "Log odds", detail: "شواهد آزاد و اشغال‌شده با مقادیر محدودشده ترکیب می‌شوند؛ در یک اسکن شاهد برخورد اولویت دارد." }
    ]
  },
  {
    id: "systematic-coverage", title: "Coverage Path Planning",
    subtitle: "پوشش رفت‌وبرگشتی",
    takeaway: "انتخاب هدف از سلول‌های آزاد و قابل‌دسترسی.",
    limitation: "پایان ناحیه شناخته‌شده ≠ نظافت کامل.",
    prepare: "coverage",
    notes: [
      { anchor: "queue = deque([start])", title: "Reachability", detail: "صف جست‌وجو از موقعیت فعلی آغاز می‌شود تا فقط سلول‌های متصل و امن انتخاب شوند." },
      { anchor: "remaining = reachable - swept", title: "Memory", detail: "سلول‌هایی که ردپای نظافت به آن‌ها رسیده از اهداف باقی‌مانده حذف می‌شوند." },
      { anchor: "goal = min(remaining", title: "Serpentine order", detail: "انتخاب هدف بر اساس شماره ردیف و جهت متناوب هر ردیف انجام می‌شود." }
    ]
  },
  {
    id: "astar", title: "A* Search",
    subtitle: "کوتاه‌ترین مسیر در نقشه",
    takeaway: "A*: هزینه طی‌شده + تخمین تا هدف.",
    limitation: "حرکت چهارجهته با حاشیه بدنه.",
    prepare: "navigate",
    notes: [
      { anchor: "def heuristic(", title: "h(n)", detail: "فاصله Manhattan برای حرکت چهارجهته و Octile برای حرکت قطری استفاده می‌شود." },
      { anchor: "heapq.heappop(queue)", title: "Priority queue", detail: "گره با اولویت کمتر از صف خارج می‌شود تا جست‌وجو به سوی مقصد هدایت شود." },
      { anchor: "new_cost = current_cost + step_cost", title: "g(n)", detail: "هزینه مسیر جدید با جمع هزینه فعلی و هزینه یال بعدی محاسبه می‌شود." },
      { anchor: "heapq.heappush(queue", title: "f(n) = g(n) + h(n)", detail: "هزینه واقعی مسیر و تخمین باقی‌مانده با هم اولویت بررسی گره را مشخص می‌کنند." }
    ]
  },
  {
    id: "dwa", title: "Dynamic Window Approach",
    subtitle: "انتخاب سرعت و جهت",
    takeaway: "پیش‌بینی حرکت؛ رد گزینه‌های ناامن؛ انتخاب بهترین.",
    limitation: "افق کوتاه؛ بدون تضمین رسیدن به هدف.",
    prepare: "dwa",
    notes: [
      { anchor: "v_low, v_high =", title: "Dynamic window", detail: "بازه سرعت قابل‌دستیابی بر اساس سرعت فعلی و محدودیت شتاب تعیین می‌شود." },
      { anchor: "state = integrate(state", title: "Trajectory rollout", detail: "با همان مدل حرکت موتور Python، موقعیت آینده برای هر فرمان پیش‌بینی می‌شود." },
      { anchor: "reserve = linear ** 2", title: "Braking clearance", detail: "فضای لازم برای توقف، حرکت بین نمونه‌ها و حاشیه ایمنی تخمین زده می‌شود." },
      { anchor: "if score is not None and score > best:", title: "Select command", detail: "فقط گزینه‌های معتبر وارد مقایسه امتیاز می‌شوند و بهترین گزینه انتخاب می‌شود." }
    ]
  },
  {
    id: "battery-mission", title: "Battery-Aware Mission Planning",
    subtitle: "بازگشت هوشمند به شارژر",
    takeaway: "باتری کم → بازگشت → شارژ → ادامه نظافت.",
    limitation: "شارژ شتاب‌یافته؛ ایستگاه معلوم، اتصال فیزیکی مدل نشده.",
    prepare: "battery_mission", initialBattery: 19,
    notes: [
      { anchor: "if battery <= 0:", title: "Empty battery", detail: "با پایان انرژی، حرکت متوقف می‌شود." },
      { anchor: "if battery > LOW_BATTERY:", title: "Threshold", detail: "بالاتر از آستانه ۲۰ درصد، نظافت ادامه دارد." },
      { anchor: "if return_estimate is None:", title: "Known route", detail: "اگر مسیر امن شناخته‌شده‌ای تا ایستگاه وجود نداشته باشد، ربات متوقف می‌شود." },
      { anchor: "if battery < return_estimate:", title: "Reserve", detail: "اگر انرژی باقی‌مانده از تخمین هزینه بازگشت کمتر باشد، بازگشت آغاز نمی‌شود." },
      { anchor: "return dt * (0.012", title: "Consumption", detail: "مصرف تجربی هر تیک از زمان و قدرمطلق سرعت‌های خطی و زاویه‌ای به دست می‌آید؛ واحد آن واحد درصد است." },
      { anchor: "segments = steps + 1", title: "Return estimate", detail: "یک گام برای هم‌مرکز شدن اضافه می‌شود؛ زمان حرکت و چرخش و سپس حاشیه ثابت در تخمین ذخیره بازگشت لحاظ می‌شوند." },
      { anchor: "return min(CHARGE_TARGET - battery", title: "Charge per tick", detail: "در هر تیک، فقط تا سقف ۸۰ درصد و با نرخ ۱۰ واحد درصد بر ثانیه به باتری اضافه می‌شود." }
    ]
  },
  {
    id: "integrated-mission", title: "Integrated Autonomous Mission",
    subtitle: "از نقشه تا مأموریت نظافت",
    takeaway: "مسیر سراسری + کنترل محلی + مدیریت انرژی.",
    limitation: "مدل آموزشی؛ اجتناب مستقل از مانع متحرک تضمین نشده.",
    prepare: "integrated_mission", initialBattery: 19, movingCart: true,
    notes: [
      { anchor: "def in_known_space(", title: "Known-space constraint", detail: "نقاط پیش‌بینی‌شده باید داخل سلول‌های دارای حاشیه امن باشند." },
      { anchor: "if clearance >= reserve", title: "Nominal tracking", detail: "فرمان مسیر سراسری در صورت داشتن فاصله کافی و باقی ماندن در فضای شناخته‌شده پذیرفته می‌شود." },
      { anchor: "decision = dynamic_window(", title: "Local recovery", detail: "در صورت رد فرمان اولیه، DWA سرعت‌های قابل‌دستیابی را بررسی می‌کند." },
      { anchor: "if selected is None:", title: "Fail closed", detail: "اگر هیچ گزینه قابل قبولی وجود نداشته باشد، فرمان حرکت صفر صادر می‌شود." }
    ]
  }
];
