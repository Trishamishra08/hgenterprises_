import { RotateCcw, RefreshCw, Award, ShieldCheck, Truck, Heart, Wrench, ArrowUpCircle, BadgeCheck } from 'lucide-react';
import nabl from '../../../assets/certifications/nabl.webp';
import bis from '../../../assets/certifications/bis.webp';
import igi from '../../../assets/certifications/igi.webp';
import gsi from '../../../assets/certifications/gsi.webp';
import stqc from '../../../assets/certifications/stqc.webp';
import bisIsi from '../../../assets/certifications/bis-isi.webp';

// Every promise links to the Terms & Conditions (T&C apply)
const TC = '/terms';

export const DEPARTMENT_PROMISES = {
    jewellery: {
        title: 'The Harshad Gauri Promise',
        items: [
            { icon: RotateCcw, label: '30 Day Returnable' },
            { icon: RefreshCw, label: 'Lifetime Exchange & Buy-Back' },
            { icon: Award, label: 'Certified Jewellery' },
            { icon: ShieldCheck, label: '100% Refund' },
            { icon: Truck, label: 'Free Shipping' },
            { icon: Heart, label: 'Free Returns' },
        ],
        tcLink: TC,
    },
    machines: {
        title: 'The Harshad Gauri Machinery Promise',
        items: [
            { icon: Wrench, label: '30 Day Service Support' },
            { icon: ArrowUpCircle, label: 'Upgrade & Replacement Support' },
            { icon: BadgeCheck, label: 'Quality Tested Machinery' },
        ],
        tcLink: TC,
    },
};
// Tools follow the machinery promise until the client gives a separate list
DEPARTMENT_PROMISES.tools = { ...DEPARTMENT_PROMISES.machines, title: 'The Harshad Gauri Promise' };

export const DEPARTMENT_CERTIFICATIONS = {
    jewellery: [
        { name: 'Bureau of Indian Standards', short: 'BIS Hallmark', logo: bis, url: 'https://www.bis.gov.in' },
        { name: 'International Gemological Institute', short: 'IGI', logo: igi, url: 'https://www.igi.org' },
        { name: 'Gemological Science International', short: 'GSI', logo: gsi, url: 'https://gemscience.net' },
    ],
    machines: [
        { name: 'National Accreditation Board for Testing and Calibration Laboratories', short: 'NABL', logo: nabl, url: 'https://nabl-india.org', certNo: '120650308610' },
        { name: 'Standardisation Testing and Quality Certification', short: 'STQC', logo: stqc, url: 'https://www.stqc.gov.in' },
        { name: 'Bureau of Indian Standards – ISI', short: 'BIS (ISI)', logo: bisIsi, url: 'https://www.bis.gov.in' },
    ],
};
// Tools share the machinery certifications
DEPARTMENT_CERTIFICATIONS.tools = DEPARTMENT_CERTIFICATIONS.machines;

export const getPromise = (dept) => DEPARTMENT_PROMISES[dept] || DEPARTMENT_PROMISES.jewellery;
export const getCertifications = (dept) => DEPARTMENT_CERTIFICATIONS[dept] || DEPARTMENT_CERTIFICATIONS.jewellery;

// "Design & Craftsmanship" block on the product page, per department
export const DESIGN_CRAFTSMANSHIP = {
    jewellery: {
        title: 'Design & Craftsmanship',
        text: 'We take careful note of prevailing jewellery trends and customer feedback to bring you the best. With our made-to-order model, each individually crafted piece goes through several quality checks before reaching your doorstep. Whether it is plain gold, diamond or gemstone jewellery, every design is finished by skilled artisans and certified for purity.',
    },
    machines: {
        title: 'Engineering & Build Quality',
        text: 'Every HG machine is engineered for the daily demands of jewellery manufacturing. Each unit is assembled from industrial-grade components, tested for performance and safety before dispatch, and backed by our service support, installation guidance and genuine spare parts.',
    },
    tools: {
        title: 'Precision & Build Quality',
        text: 'Our tools are selected and tested for accuracy, durability and comfortable everyday use at the jeweller\'s bench. Each piece is quality-checked before dispatch so that it performs reliably, job after job.',
    },
};
