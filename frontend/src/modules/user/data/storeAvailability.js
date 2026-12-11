/**
 * Is this product on display in any of these stores?
 * - If admin picked stores for the product (Product → "Available in stores"), only those count.
 * - Otherwise the product counts as available in every store that carries its department
 *   (a store with no departments ticked carries everything).
 */
export function productAvailableInStores(product, stores = []) {
    if (!stores.length) return false;
    const picked = (product?.availableInStores || []).map((s) => String(s?._id || s));
    if (picked.length) return stores.some((s) => picked.includes(String(s._id)));
    const dept = String(product?.department || '').toLowerCase();
    return stores.some((s) => !s.departments?.length || !dept || s.departments.includes(dept));
}
