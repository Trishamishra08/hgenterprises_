import React from 'react';
import { Link } from 'react-router-dom';
import { getPromise, getCertifications } from '../../data/departmentTrust';

/** Department-specific promise badges (T&C apply). */
export const PromiseBox = ({ department }) => {
    const promise = getPromise(department);
    return (
        <div className="bg-white border border-zinc-200 p-4.5 md:p-5 shadow-sm">
            <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#333333] mb-4 text-center sm:text-left">
                {promise.title}
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-3">
                {promise.items.map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-[#8B4356] shrink-0" strokeWidth={2.2} />
                        <span className="text-[10px] font-bold text-[#8B4356] uppercase tracking-wider leading-tight">{label}</span>
                    </div>
                ))}
            </div>
            <p className="mt-4 text-[10px] text-zinc-400">
                *<Link to={promise.tcLink} className="underline hover:text-[#8B4356]">T&amp;C apply</Link>
            </p>
        </div>
    );
};

/** "Certified by" logos — jewellery: BIS / IGI / GSI, machines & tools: NABL / STQC / BIS-ISI. */
export const CertifiedBy = ({ department, className = '' }) => {
    const certs = getCertifications(department);
    return (
        <div className={`bg-white border border-zinc-200 p-4.5 md:p-5 shadow-sm ${className}`}>
            <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#1A2B6D] mb-4 text-center sm:text-left">
                Certified by
            </h4>
            <div className="grid grid-cols-3 gap-3 items-end">
                {certs.map((c) => (
                    <a
                        key={c.short}
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={c.name}
                        className="flex flex-col items-center gap-2 group"
                    >
                        <span className="h-14 md:h-16 w-full flex items-center justify-center">
                            <img src={c.logo} alt={c.name} loading="lazy" className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform" />
                        </span>
                        <span className="text-[9.5px] text-[#2C6E9E] group-hover:underline text-center break-all">
                            {c.url.replace(/^https?:\/\//, '')}
                        </span>
                        {c.certNo && (
                            <span className="text-[9px] font-bold text-gray-500 tracking-wider -mt-1">No. {c.certNo}</span>
                        )}
                    </a>
                ))}
            </div>
        </div>
    );
};
