import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useShop } from '../../../context/ShopContext';
import {
    ChevronRight,
    Package,
    ArrowLeft,
    RefreshCw,
    Check,
    CheckCircle,
    Clock,
    MapPin,
    Truck,
    Calendar,
    HelpCircle,
    ShoppingBag,
    Phone,
    Star,
    Image as ImageIcon,
    XCircle
} from 'lucide-react';
import api from '../../../utils/api';
import { getPhoneNumber, telLink } from '../../../utils/contact';
import { motion, AnimatePresence } from 'framer-motion';
import ReviewForm from '../components/ReviewForm';

const OrderTracking = () => {
    const { orderId, view } = useParams();
    const { orders, settings, userReviews } = useShop();
    const navigate = useNavigate();
    const [reviewItem, setReviewItem] = React.useState(null);
    const [returnRequest, setReturnRequest] = React.useState(null);
    const [loadingReturn, setLoadingReturn] = React.useState(view === 'return');

    React.useEffect(() => {
        if (view === 'return') {
            fetchReturnStatus();
        }
    }, [view, orderId]);

    const fetchReturnStatus = async () => {
        try {
            // Find the return for this order
            const res = await api.get('/returns/my');
            const found = res.data.find(r => r.orderId === orderId || r.orderId === `ORD-${orderId}`);
            setReturnRequest(found);
        } catch (error) {
            console.error('[FETCH RETURN STATUS ERROR]', error);
        } finally {
            setLoadingReturn(false);
        }
    };

    // Normalize IDs for comparison
    const order = orders.find(o => {
        const oid = o.orderId || o._id || o.id || '';
        return oid === orderId || oid === `ORD-${orderId}` || (typeof oid === 'string' && oid.replace('ORD-', '') === orderId);
    });

    if (!order) {
        return (
            <div className="min-h-screen pt-32 pb-12 px-4 flex flex-col items-center justify-center bg-[#fdf2f8] font-body">
                <div className="bg-white/40 backdrop-blur-xl p-10 rounded-[2.5rem] border border-white/50 shadow-2xl text-center max-w-md">
                    <div className="w-20 h-20 bg-[#8B4356]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Package className="w-10 h-10 text-[#8B4356]" />
                    </div>
                    <h2 className="text-3xl font-semibold text-black mb-4">Order Not Found</h2>
                    <p className="text-gray-500 mb-8">We couldn't locate any record for order #{orderId}. Please check the ID and try again.</p>
                    <Link to="/profile/orders" className="inline-block bg-[#8B4356] text-white px-8 py-3.5 rounded-full font-bold text-xs hover:bg-[#a64e66] transition-all shadow-lg">
                        Back to My Orders
                    </Link>
                </div>
            </div>
        );
    }

    const getStepIndex = (status) => {
        switch (status) {
            case 'Pending': return 0;
            case 'Received': return 1;
            case 'Processing': return 1;
            case 'Shipped': return 2;
            case 'Out For Delivery': return 3;
            case 'Delivered': return 4;
            case 'Cancelled': return -1;
            default: return 0;
        }
    };

    const currentStepIndex = getStepIndex(order.status);

    const formatDateTime = (dateTimestamp) => {
        const d = new Date(dateTimestamp);
        return isNaN(d.getTime()) ? 'Pending' : d.toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    };

    // --- DELIVERY TIMELINE (real dates recorded when the admin updates the order) ---
    const historyAt = (status) => (order.statusHistory || []).find((h) => h.status === status)?.at;
    const stepDate = (value) => (value ? formatDateTime(value) : 'Pending');
    const deliverySteps = [
        { status: 'Order Placed', date: stepDate(order.createdAt || order.date), icon: <ShoppingBag className="w-5 h-5" /> },
        { status: 'Confirmed', date: stepDate(historyAt('Processing')), icon: <CheckCircle className="w-5 h-5" /> },
        { status: 'Dispatched', date: stepDate(order.shippedAt || historyAt('Shipped')), icon: <Package className="w-5 h-5" /> },
        { status: 'Out For Delivery', date: stepDate(historyAt('Out For Delivery')), icon: <Truck className="w-5 h-5" /> },
        { status: 'Delivered', date: stepDate(order.deliveredAt || historyAt('Delivered')), icon: <Check className="w-5 h-5" />, isLast: true }
    ];
    const expectedArrival = order.estimatedDelivery
        ? new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : 'will be shared once the order is dispatched';

    const isDelivered = order.status === 'Delivered';
    const deliveredAt = order.deliveredAt || historyAt('Delivered');
    const deliveredOn = deliveredAt
        ? new Date(deliveredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : '';
    // "id" is the product's id; "_id" is only the order line's own id
    const itemProductId = (item) => String(item.productId || item.id || item._id);
    const getItemReview = (item) => (userReviews || []).find((r) => String(r.productId) === itemProductId(item));

    const isCancelled = order.status === 'Cancelled';
    const currentStatus = isCancelled
        ? { status: 'Cancelled', icon: <XCircle className="w-5 h-5 text-red-500" />, date: historyAt('Cancelled') ? formatDateTime(historyAt('Cancelled')) : (order.updatedAt ? formatDateTime(order.updatedAt) : 'N/A') }
        : deliverySteps[currentStepIndex] || deliverySteps[0];

    const orderAddress = order.address || order.shippingAddress || {};

    if (view === 'return') {
        if (loadingReturn) return <div className="p-20 text-center text-xs font-semibold animate-pulse">Loading return details...</div>;
        if (!returnRequest) return (
            <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center bg-gray-50">
                <div className="text-center max-w-sm">
                    <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-6" />
                    <h2 className="text-2xl font-semibold text-black mb-4">No return request found</h2>
                    <p className="text-gray-500 text-xs mb-8 text-black">We couldn't find a return or exchange request for this order.</p>
                    <button onClick={() => navigate('/profile/orders')} className="w-full bg-black text-white py-4 rounded-full font-bold text-xs">Back to My Orders</button>
                </div>
            </div>
        );

        return (
            <div className="min-h-screen bg-white pb-16 font-body">
                <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-black/5 px-4 py-8">
                    <div className="max-w-7xl mx-auto flex items-center justify-between">
                        <button onClick={() => navigate('/profile/orders')} className="flex items-center gap-2 text-gray-500 hover:text-black transition-all group font-semibold text-xs">
                            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                            <span>Back</span>
                        </button>
                        <h1 className="text-lg font-semibold text-black">{returnRequest.type} Request</h1>
                        <div className="w-10"></div>
                    </div>
                </div>

                <div className="max-w-5xl mx-auto px-4 pt-12 space-y-12">
                    {/* Status Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-[#FDF5F6]/50 p-8 rounded-none border border-black/5 text-center relative overflow-hidden"
                    >
                        <div className="relative z-10">
                            <div className={`w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center border-2 border-dashed ${returnRequest.status === 'Approved' ? 'border-emerald-200 bg-emerald-50 text-emerald-500' : 'border-amber-200 bg-amber-50 text-amber-500'}`}>
                                <RefreshCw className={`w-8 h-8 ${returnRequest.status === 'Pending' ? 'animate-spin-slow' : ''}`} />
                            </div>
                            <h2 className="text-xs font-semibold text-gray-500 mb-2">Current status</h2>
                            <p className="text-4xl font-semibold text-black capitalize tabular-nums">{returnRequest.status}</p>
                            <div className="mt-6 flex justify-center gap-4">
                                <div className="text-xs text-gray-500">
                                    Initiated on {new Date(returnRequest.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Return Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="space-y-8">
                            <div>
                                <h3 className="text-xs font-semibold text-black mb-6 border-b border-black/5 pb-2">Update from our team</h3>
                                <div className="bg-black text-white p-6 rounded-none relative">
                                    <Clock className="w-4 h-4 text-gold mb-4" />
                                    <p className="text-xs text-gray-300 leading-relaxed capitalize">
                                        {returnRequest.adminComment || "Our team is checking your request. We will update you soon."}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-semibold text-black mb-6 border-b border-black/5 pb-2">Your request</h3>
                                <div className="bg-gray-50 p-6 space-y-4">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 mb-1">Reason</p>
                                        <p className="text-sm text-black">{returnRequest.reason}</p>
                                    </div>
                                    {returnRequest.comment && (
                                        <div>
                                            <p className="text-xs font-semibold text-gray-500 mb-1">Your comments</p>
                                            <p className="text-xs text-gray-600">"{returnRequest.comment}"</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xs font-semibold text-black mb-6 border-b border-black/5 pb-2">Photos</h3>
                            {returnRequest.evidence?.images?.length > 0 ? (
                                <div className="grid grid-cols-2 gap-4">
                                    {returnRequest.evidence.images.map((img, i) => (
                                        <div key={i} className="aspect-square bg-gray-50 border border-black/5 p-1">
                                            <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 border border-dashed border-gray-100 flex flex-col items-center justify-center text-gray-300">
                                    <ImageIcon strokeWidth={1} size={48} />
                                    <p className="text-xs font-semibold mt-4 text-black">No photos added</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }
    if (isCancelled) {
        return (
            <div className="min-h-screen bg-zinc-50 pb-16 font-body relative overflow-hidden">
                <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-4 py-4">
                    <div className="max-w-7xl mx-auto flex items-center justify-between">
                        <button onClick={() => navigate('/profile/orders')} className="flex items-center gap-2 text-zinc-500 hover:text-black transition-all group font-bold text-xs">
                            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                            <span className="hidden sm:inline">Back</span>
                        </button>
                        <h1 className="text-sm md:text-lg font-semibold text-black">Order Status</h1>
                        <div className="w-10"></div>
                    </div>
                </div>
                <div className="max-w-3xl mx-auto px-4 pt-20 text-center">
                    <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 animate-in zoom-in duration-500">
                        <XCircle className="w-12 h-12 text-red-500" />
                    </div>
                    <h2 className="text-4xl font-semibold text-black mb-4">Order Cancelled</h2>
                    <p className="text-gray-500 mb-10 max-w-sm mx-auto">This order has been cancelled and is no longer being processed. If this was a mistake, please contact our support.</p>
                    <Link to="/shop" className="bg-black text-white px-10 py-4 rounded-full font-bold text-xs hover:bg-gold hover:text-black transition-all shadow-xl">
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }
    return (
        <div className="min-h-screen bg-zinc-50 pb-16 font-body selection:bg-[#3E2723] selection:text-white relative overflow-hidden">
            {/* Background Aesthetics */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
                <div className="absolute top-[10%] left-[-10%] w-[50%] h-[50%] bg-white rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[10%] right-[-10%] w-[50%] h-[50%] bg-zinc-100 rounded-full blur-[100px]"></div>
            </div>

            {/* Sticky Header */}
            <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-4 py-3 md:py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <button
                        onClick={() => navigate('/profile/orders')}
                        className="flex items-center gap-2 text-zinc-500 hover:text-black transition-all group font-bold text-xs"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                        <span className="hidden sm:inline">Back</span>
                    </button>
                    <div className="text-center">
                        <h1 className="text-sm md:text-lg font-semibold text-black">Track Order</h1>
                    </div>
                    <div className="w-10 md:w-20"></div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 pt-6 md:pt-10 relative z-10">
                {/* 1. Main Status Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-[2rem] border border-zinc-100 shadow-sm p-6 md:p-10 mb-8 overflow-hidden relative"
                >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                        <div>
                            <span className="text-zinc-500 text-xs font-bold mb-2 block">Order ID: {(order.orderId || order._id || '').replace('ORD-', '')}</span>
                            <h2 className="text-2xl md:text-4xl font-semibold text-black mb-1">
                                {currentStatus.status}
                            </h2>
                            <p className="text-zinc-500 text-xs md:text-sm">{isDelivered ? `Delivered${deliveredOn ? ` on ${deliveredOn}` : ''}` : `Expected arrival: ${expectedArrival}`}</p>
                        </div>
                        <div className="flex-shrink-0">
                            <div className="w-16 h-16 md:w-24 md:h-24 bg-black rounded-full flex items-center justify-center text-white shadow-xl relative">
                                <div className="absolute inset-0 bg-black/10 rounded-full animate-ping"></div>
                                {React.cloneElement(currentStatus.icon, { className: "w-6 h-6 md:w-8 md:h-8" })}
                            </div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-8 md:mt-12 relative px-2">
                        <div className="absolute top-[5px] md:top-2 -translate-y-1/2 left-8 right-8 md:left-16 md:right-16 h-0.5 md:h-1 bg-zinc-50 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(currentStepIndex / (deliverySteps.length - 1)) * 100}%` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className="h-full bg-black"
                            ></motion.div>
                        </div>
                        <div className="relative flex justify-between">
                            {deliverySteps.map((step, idx) => (
                                <div key={idx} className="flex flex-col items-center w-16 md:w-28 text-center">
                                    <div className={`w-2.5 h-2.5 md:w-4 md:h-4 rounded-full border-2 border-white z-10 transition-all duration-500 ${idx <= currentStepIndex ? 'bg-black scale-110 shadow-md' : 'bg-zinc-100'}`}></div>
                                    <span className={`text-[10px] md:text-xs font-medium leading-tight mt-3 transition-colors duration-500 ${idx <= currentStepIndex ? 'text-black' : 'text-zinc-400'}`}>
                                        {step.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                    {/* 2. Detailed Checklist Area */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-[2rem] border border-zinc-100 p-6 md:p-8 shadow-sm">
                            <h3 className="text-lg md:text-xl font-semibold text-black mb-6 md:mb-8">Order Updates</h3>
                            <div className="space-y-0 relative">
                                {deliverySteps.map((step, idx) => (
                                    <div key={idx} className="flex gap-6 relative pb-6 last:pb-0">
                                        {idx !== deliverySteps.length - 1 && (
                                            <div className={`absolute left-[9px] top-6 bottom-0 w-0.5 transition-colors duration-500 ${idx < currentStepIndex ? 'bg-black' : 'bg-zinc-50'}`}></div>
                                        )}
                                        <div className={`w-5 h-5 rounded-full border border-white flex items-center justify-center z-10 transition-all duration-500 ${idx <= currentStepIndex ? 'bg-black text-white shadow-sm' : 'bg-zinc-50 text-zinc-300'}`}>
                                            {idx < currentStepIndex ? <Check className="w-3 h-3" strokeWidth={3} /> : (idx === currentStepIndex ? <div className="w-1.5 h-1.5 bg-white rounded-full"></div> : null)}
                                        </div>
                                        <div>
                                            <h4 className={`text-sm font-semibold mb-0.5 transition-colors duration-500 ${idx <= currentStepIndex ? 'text-black' : 'text-zinc-400'}`}>{step.status}</h4>
                                            <p className="text-xs font-bold text-zinc-500">{step.date}</p>
                                            {idx === 2 && currentStepIndex >= 2 && order.trackingId && (
                                                <div className="mt-3 p-3 bg-zinc-50 rounded-xl border border-zinc-100 text-xs text-zinc-600">
                                                    Shipped via <strong>{order.courierName}</strong>. Tracking ID: <strong>{order.trackingId}</strong>
                                                    {order.trackingUrl && <> &middot; <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="underline text-[#8B4356]">Track on courier site</a></>}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Order Items Section */}
                        <div className="bg-white rounded-[2rem] border border-zinc-100 p-6 md:p-8 shadow-sm">
                            <h3 className="text-lg md:text-xl font-semibold text-black mb-6 md:mb-8">Order Items</h3>
                            <div className="space-y-4">
                                {order.items?.map((item, idx) => (
                                    <div key={idx} className="flex flex-wrap sm:flex-nowrap items-center gap-4 group">
                                        <div className="w-16 h-16 bg-zinc-50 rounded-xl overflow-hidden border border-zinc-100 p-1 flex-shrink-0">
                                            <img src={item.image} className="w-full h-full object-cover rounded-lg" alt={item.name} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-semibold text-black line-clamp-2">{item.name}</h4>
                                            <p className="text-xs font-bold text-zinc-500 mt-0.5">Qty: {item.quantity || 1}</p>
                                            <p className="text-xs font-bold text-black mt-1">₹{(item.price || 0).toLocaleString()}</p>
                                        </div>
                                        {isDelivered && (getItemReview(item) ? (
                                            <span className="w-full sm:w-auto justify-center flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-2">
                                                <Check className="w-3 h-3" />
                                                {getItemReview(item).status === 'Approved' ? 'Review published' : 'Review submitted'}
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setReviewItem(item)}
                                                className="w-full sm:w-auto justify-center flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold text-white bg-[#8B4356] hover:bg-black rounded-full px-4 py-2 transition-colors"
                                            >
                                                <Star className="w-3 h-3" /> Write a Review
                                            </button>
                                        ))}
                                    </div>
                                ))}
                            </div>
                            <div className="mt-6 pt-5 border-t border-zinc-50 flex justify-between items-center">
                                <span className="text-zinc-500 text-sm">Order Total</span>
                                <span className="text-xl font-semibold text-black">₹{(order.total || 0).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* 3. Support & Details Sidebar */}
                    <div className="space-y-6">
                        {/* Delivery Address */}
                        <div className="bg-black text-white p-6 md:p-8 rounded-[2.5rem] shadow-sm relative overflow-hidden">
                            <div className="relative z-10">
                                <MapPin className="w-6 h-6 text-zinc-500 mb-4" />
                                <h4 className="text-xs font-bold mb-3 text-zinc-400">Delivery Address</h4>
                                <p className="text-xs md:text-sm text-zinc-300 leading-relaxed">
                                    {[orderAddress.houseNo || orderAddress.flatNo, orderAddress.area].filter(Boolean).join(', ')}<br />
                                    {orderAddress.city}, {orderAddress.state}<br />
                                    {orderAddress.pincode}
                                </p>
                            </div>
                        </div>

                        {/* Contact Support Card */}
                        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm text-center">
                            <h4 className="text-base font-semibold text-black mb-2">Need Help?</h4>
                            <p className="text-xs text-zinc-500 leading-relaxed mb-6">Contact us about this order.</p>
                            <div className="space-y-3">
                                <a href={telLink(getPhoneNumber(settings))} className="flex items-center justify-center gap-2 w-full py-3 rounded-full border border-zinc-100 text-black font-bold text-xs hover:bg-zinc-50 transition-all">
                                    <Phone className="w-3 h-3 text-zinc-500" />
                                    Call Us
                                </a>
                                <Link to="/help" className="flex items-center justify-center gap-2 w-full py-3 rounded-full bg-black text-white font-bold text-xs hover:bg-zinc-900 transition-all">
                                    <HelpCircle className="w-3 h-3" />
                                    Help Centre
                                </Link>
                            </div>
                        </div>

                        {/* Extra Info */}
                        <div className="p-4 text-center">
                            <Calendar className="w-4 h-4 text-zinc-200 mx-auto mb-2" />
                            <p className="text-xs text-zinc-500 font-bold leading-loose">
                                {isDelivered && deliveredOn ? 'Delivered on' : 'Expected delivery'}<br />
                                <span className="text-black">{isDelivered && deliveredOn ? deliveredOn : expectedArrival}</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {reviewItem && (
                <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/70" onClick={() => setReviewItem(null)}></div>
                    <div data-lenis-prevent className="bg-white relative z-10 w-full max-w-lg rounded-3xl overflow-y-auto max-h-[90vh]">
                        <ReviewForm
                            productId={itemProductId(reviewItem)}
                            productName={reviewItem.name}
                            onClose={() => setReviewItem(null)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderTracking;
