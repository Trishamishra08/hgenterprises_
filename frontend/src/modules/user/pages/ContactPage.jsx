import React from 'react';
import { Mail, Phone, MapPin, ArrowLeft, MessageCircle, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { InquiryForm } from '../components/InquiryForm';
import ReviewQrCard from '../components/ReviewQrCard';
import { useShop } from '../../../context/ShopContext';
import { getWhatsAppNumber, whatsappLink, telLink, getPhoneNumber } from '../../../utils/contact';

const DEFAULT_ADDRESS = 'RNO.4 Gulberg Chawl, Damu Nagar, Akurli Road, Kandivali East, Mumbai, Maharashtra 400101';
const DEFAULT_MAP_LINK = 'https://share.google/3wFnFu8zhv8Hutm8Q';

const InfoCard = ({ icon: Icon, title, children }) => (
    <div className="p-4 rounded-2xl border border-gray-100 bg-[#FDF5F6] flex items-center gap-4">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100 shrink-0">
            <Icon className="w-4 h-4 text-[#D39A9F]" />
        </div>
        <div className="flex flex-col min-w-0">
            <h3 className="font-serif text-[14px] font-normal text-black leading-none mb-1">{title}</h3>
            {children}
        </div>
    </div>
);

const ContactPage = () => {
    const navigate = useNavigate();
    const { settings } = useShop();

    const email = settings?.email || 'hgenterprises@gmail.com';
    const phone = getPhoneNumber(settings);
    const whatsapp = getWhatsAppNumber(settings);
    const address = settings?.address || DEFAULT_ADDRESS;
    const mapLink = settings?.mapLink || DEFAULT_MAP_LINK;
    // Google share links can't be embedded, so the map preview is built from the address
    const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
    const linkCls = 'text-[11px] font-bold tracking-wider text-gray-500 hover:text-black transition-all break-all';

    return (
        <div className="bg-white min-h-screen selection:bg-[#D39A9F] selection:text-white">
            <div className="max-w-6xl mx-auto px-5 md:px-8 py-8 md:py-14">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-black hover:text-[#D39A9F] transition-all group font-bold uppercase tracking-widest text-[10px] mb-8">
                    <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                    Back
                </button>

                <div className="text-left mb-10">
                    <span className="text-[#D39A9F] text-[10px] font-bold uppercase tracking-[0.4em] mb-3 block">Personal Assistance</span>
                    <h1 className="text-3xl md:text-5xl font-serif text-black mb-4 tracking-tight font-normal">
                        Contact & <span className="italic text-[#D39A9F]">Concierge</span>
                    </h1>
                    <p className="text-gray-400 text-xs md:text-sm italic font-serif leading-relaxed max-w-xl">
                        Jewellery, machinery or tools — send us your requirement and our team will get back to you within 24 hours.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                    {/* Contact details + map */}
                    <div className="space-y-3">
                        <InfoCard icon={Mail} title="Email">
                            <a href={`mailto:${email}`} className={linkCls}>{email}</a>
                        </InfoCard>
                        {phone && (
                            <InfoCard icon={Phone} title="Direct Line">
                                <a href={telLink(phone)} className={linkCls}>{phone}</a>
                            </InfoCard>
                        )}
                        <InfoCard icon={MessageCircle} title="WhatsApp">
                            <a href={whatsappLink(whatsapp, 'Hello HG Enterprises, I have a query.')} target="_blank" rel="noopener noreferrer" className={linkCls}>{whatsapp}</a>
                        </InfoCard>
                        <InfoCard icon={MapPin} title="Main Office">
                            <span className="text-[11px] text-gray-500 leading-snug">{address}</span>
                            <a href={mapLink} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#2C6E9E] hover:underline">
                                Open in Google Maps <ExternalLink className="w-3 h-3" />
                            </a>
                        </InfoCard>

                        <div className="rounded-2xl overflow-hidden border border-gray-100 aspect-[16/10] bg-gray-50">
                            <iframe
                                title="HG Enterprises on Google Maps"
                                src={mapEmbed}
                                className="w-full h-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </div>
                    </div>

                    {/* Inquiry form */}
                    <div className="border border-gray-100 rounded-2xl p-5 md:p-7 shadow-sm h-fit">
                        <h2 className="font-serif text-2xl text-black mb-1">Send us an inquiry</h2>
                        <p className="text-[12px] text-gray-400 mb-5">You will get an instant confirmation by email.</p>
                        <InquiryForm source="contact-page" />
                    </div>
                </div>

                <ReviewQrCard className="mt-10" />
            </div>
        </div>
    );
};

export default ContactPage;
