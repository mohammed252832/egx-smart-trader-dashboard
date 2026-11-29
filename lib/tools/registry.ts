export type ToolSlug =
  | "advisor"
  | "position-size"
  | "risk-reward"
  | "net-profit"
  | "compound-growth"
  | "zakat";

export type Accent = "brand" | "cyan" | "up" | "warn";

export type ToolMeta = {
  slug: ToolSlug;
  title: string;
  short: string;
  accent: Accent;
  /** Where the tool sits in the trade workflow; long-term tools have no step. */
  step: number | null;
};

export const TOOLS: ToolMeta[] = [
  {
    slug: "advisor",
    title: "المستشار الاستثماري الذكي",
    short: "وزّع رأس مالك بين الأسهم والذهب والشهادات والسيولة حسب مخاطرتك وهدفك ومدتك.",
    accent: "brand",
    step: 1,
  },
  {
    slug: "position-size",
    title: "حاسبة حجم الصفقة",
    short: "كم سهماً تشتري بحيث لا تخسر أكثر من نسبة محددة من رأس مالك إذا ضُرب وقف الخسارة؟",
    accent: "cyan",
    step: 2,
  },
  {
    slug: "risk-reward",
    title: "حاسبة المخاطرة والعائد",
    short: "قارن ما تخاطر به بما تتوقع كسبه، واعرف نسبة النجاح التي تحتاجها لتتعادل.",
    accent: "brand",
    step: 3,
  },
  {
    slug: "net-profit",
    title: "حساب الأرباح الفعلية",
    short: "اطرح العمولات والرسوم من ربحك الإجمالي لتعرف ما سيبقى في جيبك فعلاً.",
    accent: "up",
    step: 4,
  },
  {
    slug: "compound-growth",
    title: "نمو رأس المال",
    short: "شاهد أثر الفائدة المركبة والإيداع الشهري على استثمارك عبر السنين.",
    accent: "warn",
    step: null,
  },
  {
    slug: "zakat",
    title: "حاسبة زكاة المال",
    short: "قدّر زكاة محفظتك من الأسهم والنقد والذهب بعد خصم الديون الحالّة.",
    accent: "up",
    step: null,
  },
];

export const toolBySlug = (slug: ToolSlug): ToolMeta => {
  const tool = TOOLS.find((item) => item.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
};

/** Static class names so Tailwind can see them. */
export const ACCENT: Record<Accent, { tile: string; text: string; bar: string; border: string }> = {
  brand: { tile: "bg-brand/15 text-brand", text: "text-brand", bar: "bg-brand", border: "border-brand/40" },
  cyan: { tile: "bg-cyan/15 text-cyan", text: "text-cyan", bar: "bg-cyan", border: "border-cyan/40" },
  up: { tile: "bg-up/15 text-up", text: "text-up", bar: "bg-up", border: "border-up/40" },
  warn: { tile: "bg-warn/15 text-warn", text: "text-warn", bar: "bg-warn", border: "border-warn/40" },
};
