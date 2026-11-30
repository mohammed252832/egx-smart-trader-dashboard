import "server-only";

import { cache } from "react";
import { getDashboardData } from "./data";
import { getSupabaseServerClient } from "./supabase";
import { getTracking } from "./tracking-data";
import type { DataNotice } from "./types";

/** One dashboard read per request, shared by the layout (bell) and the home page. */
export const getDashboardDataOnce = cache(getDashboardData);

/** Accounts waiting for review; only requested for people who can review. */
async function getPendingAccountNotice(): Promise<DataNotice | null> {
  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return null;
    const { count, error } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");
    if (error || !count) return null;
    return {
      id: "pending-accounts",
      level: "warn",
      title: "حسابات تنتظر موافقتك",
      body: count === 1 ? "هناك حساب جديد ينتظر القبول أو الرفض." : `هناك ${count} حسابات جديدة تنتظر القبول أو الرفض.`,
      href: "/account#accounts",
      hrefLabel: "مراجعة الحسابات",
    };
  } catch (error) {
    console.error("Pending accounts read failed", error);
    return null;
  }
}

/** One tracking read per request, shared by the layout (bell) and the home page. */
export const getTrackingOnce = cache(async () => {
  const { recommendations } = await getDashboardDataOnce();
  return getTracking(recommendations);
});

/** A stock whose model probability reaches this level is announced in the bell. */
export const HIGH_PROBABILITY = 0.9;

/** A stock that has covered this share of the distance from entry to target is announced in the bell. */
export const TARGET_PROGRESS = 0.9;

async function getHighProbabilityNotices(): Promise<DataNotice[]> {
  try {
    const { recommendations } = await getDashboardDataOnce();
    return recommendations
      .filter((rec) => rec.probability !== null && rec.probability >= HIGH_PROBABILITY)
      .map((rec) => ({
        id: `probability-${rec.symbol}`,
        level: "info" as const,
        title: `${rec.symbol}: احتمال نجاح ${(rec.probability! * 100).toFixed(1)}%`,
        body: `${rec.name} تجاوز حد 90% في آخر تحليل. الدخول ${rec.entry_price.toFixed(2)} والهدف ${rec.target_price.toFixed(2)} ووقف الخسارة ${rec.stop_loss.toFixed(2)}.`,
        href: `/stocks/${rec.symbol}`,
        hrefLabel: "عرض السهم",
      }));
  } catch (error) {
    console.error("High-probability notices failed", error);
    return [];
  }
}

async function getProgressNotices(): Promise<DataNotice[]> {
  try {
    const result = await getTrackingOnce();
    if (!result.ok) return [];
    const notices: DataNotice[] = [];
    for (const item of result.summary.items) {
      if (item.status === "stop" || item.status === "expired") continue;
      const distance = item.target_price - item.entry_price;
      if (!(distance > 0)) continue;
      const reached = item.status === "target";
      const progress = reached ? 1 : item.lastPrice === null ? 0 : (item.lastPrice - item.entry_price) / distance;
      if (progress < TARGET_PROGRESS) continue;
      notices.push({
        id: `progress-${item.symbol}`,
        level: "info",
        title: reached ? `${item.symbol}: لمس الهدف` : `${item.symbol}: قطع ${Math.round(progress * 100)}% من المسافة للهدف`,
        body: reached
          ? `${item.name} لمس هدفه ${item.target_price.toFixed(2)} (الدخول ${item.entry_price.toFixed(2)}).`
          : `${item.name} عند ${item.lastPrice!.toFixed(2)} والهدف ${item.target_price.toFixed(2)} (الدخول ${item.entry_price.toFixed(2)}). آخر سعر معروف، وقد يكون متأخراً.`,
        href: `/stocks/${item.symbol}`,
        hrefLabel: "عرض السهم",
      });
    }
    return notices;
  } catch (error) {
    console.error("Progress notices failed", error);
    return [];
  }
}

/**
 * Bell notifications: accounts waiting for review (reviewers), stocks whose model probability is at least 90%,
 * and stocks that have covered at least 90% of the distance to their target.
 */
export const getNotices = cache(async (canReview: boolean): Promise<DataNotice[]> => {
  const [pending, picks, progress] = await Promise.all([
    canReview ? getPendingAccountNotice() : Promise.resolve(null),
    getHighProbabilityNotices(),
    getProgressNotices(),
  ]);
  return [...(pending ? [pending] : []), ...picks, ...progress];
});

/** Data-health notices, shown on the "حالة البيانات" page. Never throws: a failure becomes a notice. */
export const getDataNotices = cache(getDataNoticesUncached);

async function getDataNoticesUncached(): Promise<DataNotice[]> {
  try {
    const { isStale, expectedSession, marketRefresh } = await getDashboardDataOnce();
    const notices: DataNotice[] = [];

    if (isStale) {
      notices.push({
        id: "stale",
        level: "warn",
        title: "البيانات أقدم من آخر جلسة",
        body: `البيانات المعروضة أقدم من آخر جلسة متوقعة (${expectedSession ?? "—"}). قد يكون تشغيل التحليل متأخراً أو يوم عطلة؛ تحقق من تبويب Actions.`,
      });
    }

    if (marketRefresh?.last_error) {
      const failed =
        !marketRefresh.last_success_at ||
        Date.parse(marketRefresh.updated_at) > Date.parse(marketRefresh.last_success_at);
      notices.push({
        id: "refresh",
        level: failed ? "error" : "warn",
        title: failed ? "تعذّر آخر تحديث للأسعار" : "اكتمل تحديث الأسعار جزئياً",
        body: failed
          ? "نعرض آخر بيانات ناجحة. تحقق من مصادر الأسعار."
          : "بعض الأسهم لم تصل أسعارها من المصادر، ونعرض آخر بيانات ناجحة لها.",
        details: marketRefresh.last_error,
      });
    }

    return notices;
  } catch (error) {
    console.error("Notices read failed", error);
    return [
      {
        id: "unavailable",
        level: "error",
        title: "تعذّر قراءة حالة البيانات",
        body: "لم نتمكن من التحقق من حداثة البيانات الآن. أعد تحميل الصفحة بعد قليل.",
      },
    ];
  }
}
