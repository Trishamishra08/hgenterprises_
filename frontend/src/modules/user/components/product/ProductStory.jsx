import React from 'react';
import { cleanRichHtml, hasRichContent } from '../../../../utils/richText';

/**
 * Product description (rich text from Admin → Product Narrative, with colours/highlights)
 * and the "Key Design Elements" bullet list. Renders nothing when both are empty.
 */
const ProductStory = ({ product }) => {
    const description = product?.description || '';
    const elements = (product?.designElements || []).filter((e) => e?.title || e?.text);
    const showDescription = hasRichContent(description);
    if (!showDescription && elements.length === 0) return null;

    return (
        <section className="bg-white border border-zinc-200 p-4 md:p-5 space-y-5">
            {showDescription && (
                <div>
                    <h3 className="text-[11px] font-bold text-[#444] tracking-[0.12em] uppercase mb-3 pb-2 border-b border-zinc-100">
                        About this product
                    </h3>
                    <div
                        className="product-rich-text text-[13px] leading-relaxed text-zinc-700 font-assistant"
                        dangerouslySetInnerHTML={{ __html: cleanRichHtml(description) }}
                    />
                </div>
            )}

            {elements.length > 0 && (
                <div>
                    <h3 className="text-[11px] font-bold text-[#444] tracking-[0.12em] uppercase mb-3 pb-2 border-b border-zinc-100">
                        Key Design Elements
                    </h3>
                    <ul className="space-y-2.5">
                        {elements.map((el, i) => (
                            <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-zinc-700 font-assistant">
                                <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#8B4356] shrink-0" aria-hidden />
                                <span>
                                    {el.title && <strong className="text-zinc-900 font-semibold">{el.title}{el.text ? ': ' : ''}</strong>}
                                    {el.text}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
};

export default ProductStory;
