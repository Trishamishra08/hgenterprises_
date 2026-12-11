import React from 'react';
import { CalendarClock } from 'lucide-react';

const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/**
 * Flexible pricing / subscription plans set per product in admin
 * (e.g. "Gold Mine 10+1", "12 Month EMI"). Monthly amount is calculated from
 * the price when the admin leaves it at 0.
 */
const ProductPlans = ({ plans = [], price = 0, onChoose }) => {
    const list = plans.filter((p) => p?.name);
    if (list.length === 0) return null;

    return (
        <section className="border border-zinc-200 bg-white p-4 space-y-3">
            <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#333] flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#8B4356]" /> Flexible payment plans
            </h4>
            <div className="grid gap-2 sm:grid-cols-2">
                {list.map((plan, i) => {
                    const monthly = plan.monthlyAmount > 0 ? plan.monthlyAmount : plan.months > 0 && price > 0 ? price / plan.months : 0;
                    return (
                        <button
                            type="button"
                            key={i}
                            onClick={() => onChoose?.(plan, monthly)}
                            className="text-left p-3 border border-zinc-200 hover:border-[#8B4356] hover:bg-[#FDF5F6] transition-colors"
                        >
                            <p className="text-[12.5px] font-bold text-zinc-800">{plan.name}</p>
                            {monthly > 0 && (
                                <p className="text-[13px] font-bold text-[#8B4356] mt-0.5">
                                    {inr(monthly)}<span className="text-[10.5px] font-medium text-zinc-500"> / month{plan.months ? ` × ${plan.months}` : ''}</span>
                                </p>
                            )}
                            {plan.benefit && <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">{plan.benefit}</p>}
                            {plan.note && <p className="text-[10.5px] text-zinc-500 mt-0.5 leading-snug">{plan.note}</p>}
                        </button>
                    );
                })}
            </div>
            <p className="text-[10px] text-zinc-400">Tap a plan to enquire. *T&amp;C apply.</p>
        </section>
    );
};

export default ProductPlans;
