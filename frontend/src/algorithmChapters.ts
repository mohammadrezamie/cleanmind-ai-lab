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
    subtitle: "ربات بدون نقشه چگونه حرکت می‌کند؟",
    takeaway: "فاصله جلوی ربات تعیین می‌کند که مستقیم حرکت کند یا به سمت فضای بازتر بچرخد.",
    limitation: "این کنترلر مسیر سراسری یا برنامه نظافت ندارد و ممکن است مسیرهای تکراری طی کند.",
    prepare: "baseline",
    notes: [
      { anchor: "front_clearance = min(", title: "Sense", detail: "کمترین فاصله در محدوده جلوی ربات را از داده سنسورها استخراج می‌کند." },
      { anchor: "if front_clearance < 0.72:", title: "Decide", detail: "اگر فاصله کمتر از آستانه ۰٫۷۲ متر باشد، حرکت مستقیم را متوقف می‌کند." },
      { anchor: "direction = 1.0", title: "Turn", detail: "میانگین فاصله سمت چپ و راست مقایسه می‌شود تا جهت چرخش انتخاب شود." }
    ]
  },
  {
    id: "occupancy-grid", title: "Occupancy Grid Mapping",
    subtitle: "چطور یک اندازه‌گیری به نقشه تبدیل می‌شود؟",
    takeaway: "پرتوهای سنسور شواهدی درباره فضای آزاد و موانع فراهم می‌کنند؛ هر اسکن باور ربات را به‌روزرسانی می‌کند.",
    limitation: "موقعیت ربات در این آزمایش معلوم است؛ این نقشه‌سازی، SLAM کامل نیست.",
    prepare: "baseline",
    notes: [
      { anchor: "free.update(", title: "Ray traversal", detail: "سلول‌هایی که پرتو پیش از برخورد از آن‌ها عبور کرده، به مجموعه شواهد فضای آزاد افزوده می‌شوند." },
      { anchor: "if reading.hit:", title: "Hit evidence", detail: "فقط در صورت ثبت برخورد، انتهای پرتو به‌عنوان شاهد وجود مانع بررسی می‌شود." },
      { anchor: "for cell in free - occupied:", title: "Log odds", detail: "شواهد آزاد و اشغال‌شده با مقادیر محدودشده ترکیب می‌شوند؛ در یک اسکن شاهد برخورد اولویت دارد." }
    ]
  },
  {
    id: "systematic-coverage", title: "Coverage Path Planning",
    subtitle: "کدام قسمت‌ها هنوز به نظافت نیاز دارند؟",
    takeaway: "سلول‌های قابل‌دسترسی با جست‌وجوی همسایه‌ها پیدا می‌شوند؛ ربات هدف بعدی را به ترتیب رفت‌وبرگشتی انتخاب می‌کند.",
    limitation: "پایان پوشش سلول‌های امن شناخته‌شده به‌معنی تمیز شدن تمام اتاق نیست.",
    prepare: "coverage",
    notes: [
      { anchor: "queue = deque([start])", title: "Reachability", detail: "صف جست‌وجو از موقعیت فعلی آغاز می‌شود تا فقط سلول‌های متصل و امن انتخاب شوند." },
      { anchor: "remaining = reachable - swept", title: "Memory", detail: "سلول‌هایی که ردپای نظافت به آن‌ها رسیده از اهداف باقی‌مانده حذف می‌شوند." },
      { anchor: "goal = min(remaining", title: "Serpentine order", detail: "انتخاب هدف بر اساس شماره ردیف و جهت متناوب هر ردیف انجام می‌شود." }
    ]
  },
  {
    id: "astar", title: "A* Search",
    subtitle: "کوتاه‌ترین مسیر قابل‌دسترسی چگونه پیدا می‌شود؟",
    takeaway: "A* هزینه حرکت طی‌شده و تخمین هزینه تا مقصد را ترکیب می‌کند. مسیر نهایی از Python دریافت می‌شود.",
    limitation: "حرکت فعلی روی همسایه‌های چهارجهته و فضای آزاد با حاشیه بدنه ربات انجام می‌شود.",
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
    subtitle: "ربات در هر لحظه با چه سرعتی حرکت کند؟",
    takeaway: "DWA سرعت‌های قابل‌دستیابی را آزمایش می‌کند؛ مسیرهای ناامن رد می‌شوند و بهترین امتیاز، فرمان حرکت را مشخص می‌کند.",
    limitation: "مدل پیش‌بینی فعلی نقاط سنسور را در افق کوتاه ثابت فرض می‌کند و رسیدن به هدف را تضمین نمی‌کند.",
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
    subtitle: "ربات چه زمانی باید نظافت را متوقف کند و به شارژر برگردد؟",
    takeaway: "با کاهش باتری، مسیر ایستگاه شارژ از نقشه ربات محاسبه و انرژی لازم تخمین زده می‌شود. پس از شارژ، حافظه نظافت حفظ می‌شود.",
    limitation: "نرخ شارژ برای نمایش کلاسی شتاب داده شده است؛ موقعیت ایستگاه معلوم است و اتصال فیزیکی و جهت‌گیری دقیق شارژر مدل نشده‌اند.",
    prepare: "battery_mission", initialBattery: 19,
    notes: [
      { anchor: "if battery <= 0:", title: "Empty battery", detail: "با پایان انرژی، حرکت متوقف می‌شود." },
      { anchor: "if battery > LOW_BATTERY:", title: "Threshold", detail: "بالاتر از آستانه ۲۰ درصد، نظافت ادامه دارد." },
      { anchor: "if return_estimate is None:", title: "Known route", detail: "اگر مسیر امن شناخته‌شده‌ای تا ایستگاه وجود نداشته باشد، ربات متوقف می‌شود." },
      { anchor: "if battery < return_estimate:", title: "Reserve", detail: "اگر انرژی باقی‌مانده از تخمین هزینه بازگشت کمتر باشد، بازگشت آغاز نمی‌شود." }
    ]
  },
  {
    id: "integrated-mission", title: "Integrated Autonomous Mission",
    subtitle: "از نقشه‌سازی تا نظافت، حرکت محلی و بازگشت به شارژر",
    takeaway: "هدف نظافت و مسیر سراسری با الگوریتم‌های Python انتخاب می‌شوند؛ حرکت معمولی ابتدا بررسی می‌شود و در صورت رد شدن، DWA گزینه جایگزین را جست‌وجو می‌کند.",
    limitation: "مدل سنسور، نقشه و شارژ آموزشی است. توقف یا مداخله محافظ شبیه‌ساز به معنی اجتناب مستقل از مانع نیست؛ موفقیت کامل در محیط متحرک تضمین نمی‌شود.",
    prepare: "integrated_mission", initialBattery: 19, movingCart: true,
    notes: [
      { anchor: "def in_known_space(", title: "Known-space constraint", detail: "نقاط پیش‌بینی‌شده باید داخل سلول‌های دارای حاشیه امن باشند." },
      { anchor: "if clearance >= reserve", title: "Nominal tracking", detail: "فرمان مسیر سراسری در صورت داشتن فاصله کافی و باقی ماندن در فضای شناخته‌شده پذیرفته می‌شود." },
      { anchor: "decision = dynamic_window(", title: "Local recovery", detail: "در صورت رد فرمان اولیه، DWA سرعت‌های قابل‌دستیابی را بررسی می‌کند." },
      { anchor: "if selected is None:", title: "Fail closed", detail: "اگر هیچ گزینه قابل قبولی وجود نداشته باشد، فرمان حرکت صفر صادر می‌شود." }
    ]
  }
];
