import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MoreVertical,
  ChevronDown,
  Pencil,
  Printer,
  Upload,
  Truck,
  MapPin,
  CheckCircle,
  Camera,
  MessageSquare,
  Plus,
  RefreshCw,
  FileX,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderDetailProps {
  orders: Order[];
  onUpdateStatus: (
    orderId: string,
    status: OrderStatus,
    updates?: Partial<Pick<Order, 'progressEndDate' | 'shippingNumber'>>
  ) => void;
}

const formatDate = (value?: string) => {
  if (!value) return 'Not provided';
  if (value.includes('/')) return value;
  return value.replace(/-/g, '/');
};

const toInputDateValue = (value?: string) => {
  if (!value) return '';
  if (value.includes('-')) return value;
  if (value.includes('/')) {
    const [year, month, day] = value.split('/');
    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  }
  return value;
};

const statusOptions: Array<{ value: OrderStatus; label: string; badge: string }> = [
  { value: OrderStatus.LAB_PROCESSING, label: 'Lab Processing', badge: 'bg-indigo-100 text-indigo-700' },
  { value: OrderStatus.NEW, label: 'New', badge: 'bg-slate-100 text-slate-700' },
  { value: OrderStatus.PENDING_APPROVAL, label: 'Pending Order', badge: 'bg-rose-100 text-rose-600' },
];

export const OrderDetail: React.FC<OrderDetailProps> = ({ orders, onUpdateStatus }) => {
  const navigate = useNavigate();
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const order = orders.find((item) => item.orderNumber === orderNumber);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | null>(null);
  const [statusEffectiveDate, setStatusEffectiveDate] = useState(toInputDateValue(order?.progressEndDate));
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState<string>('other');
  const [cancelReasonText, setCancelReasonText] = useState('');
  const statusMenuRef = useRef<HTMLDivElement | null>(null);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setStatusEffectiveDate(toInputDateValue(order?.progressEndDate));
  }, [order?.progressEndDate]);

  useEffect(() => {
    if (!isStatusMenuOpen) return;
    const handleClickAway = (event: MouseEvent) => {
      if (statusMenuRef.current && !statusMenuRef.current.contains(event.target as Node)) {
        setIsStatusMenuOpen(false);
        setSelectedStatus(null);
      }
    };
    document.addEventListener('mousedown', handleClickAway);
    return () => document.removeEventListener('mousedown', handleClickAway);
  }, [isStatusMenuOpen]);

  useEffect(() => {
    if (!isMoreMenuOpen) return;
    const handleClickAway = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickAway);
    return () => document.removeEventListener('mousedown', handleClickAway);
  }, [isMoreMenuOpen]);

  if (!order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center space-y-3">
        <h1 className="text-2xl font-bold text-gray-900">Order not found</h1>
        <p className="text-sm text-gray-500 max-w-md">
          We could not find an order with the requested number. Please return to the order list and try again.
        </p>
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="px-6 py-2 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800"
        >
          Back to Order List
        </button>
      </div>
    );
  }

  const detailData = order.details;
  const selectedPackage = detailData?.selectedPackage ?? order.product;
  const arcPreference = detailData?.arcPreference ?? detailData?.linkAlignProducts?.[0]?.arc ?? 'Maxilla';
  const diagnosisMethod = detailData?.diagnosisMethod ?? 'Not provided';
  const midlineChange = detailData?.midlineChange ?? 'Not provided';
  const retainerQuantity = detailData?.retainerQuantity ?? 'Not set';
  const shippingAddress = detailData?.shippingAddress ?? `${order.dentist.office} – shipping address pending`;
  const orderComment = detailData?.orderComment ?? '—';
  const patientMemo = order.patient.memo ?? '—';
  const patientGender = order.patient.gender?.toUpperCase() ?? '—';
  const patientBirthday = formatDate(order.patient.birthDate);
  const officeContact = order.dentist.email ?? 'Not provided';
  const turnaroundDate = formatDate(detailData?.turnaroundDate);
  const statusItems = useMemo(
    () => [
      {
        label: 'Uploaded platform',
        value: detailData?.hasDentalPhotos === 'Yes' ? 'Uploaded' : 'Not selected',
        statusColor: detailData?.hasDentalPhotos === 'Yes' ? 'text-gray-900' : 'text-gray-400',
        icon: <Upload size={16} className="text-gray-400" />,
      },
      {
        label: 'Physical Impression',
        value: detailData?.physicalImpressionDelivery ?? 'Not provided',
        statusColor: detailData?.physicalImpressionDelivery ? 'text-gray-900' : 'text-gray-400',
        icon: <Truck size={16} className="text-gray-400" />,
      },
      {
        label: 'Physical Impression Destination',
        value: shippingAddress,
        statusColor: detailData?.shippingAddress ? 'text-violet-600 font-medium' : 'text-gray-400',
        icon: <MapPin size={16} className="text-gray-400" />,
      },
      {
        label: 'Design Confirmation',
        value: detailData?.orderComment ? 'Requested' : 'Not requested',
        statusColor: detailData?.orderComment ? 'text-amber-600 font-medium' : 'text-gray-400',
        icon: <CheckCircle size={16} className="text-gray-400" />,
      },
      {
        label: 'Face & Oral photo',
        value: detailData?.hasDentalPhotos === 'Yes' ? 'Available' : 'Missing',
        statusColor: detailData?.hasDentalPhotos === 'Yes' ? 'text-violet-600 font-medium' : 'text-gray-400',
        icon: <Camera size={16} className="text-gray-400" />,
      },
    ],
    [detailData, shippingAddress]
  );
  const progressEndDateDisplay = order.progressEndDate ? formatDate(order.progressEndDate) : null;
  const shippingNumberDisplay = order.shippingNumber ?? null;
  const requiresProgressDate = selectedStatus === OrderStatus.LAB_PROCESSING;
  const canConfirmStatus = Boolean(
    selectedStatus &&
    selectedStatus !== order.status &&
    (!requiresProgressDate || statusEffectiveDate)
  );

  const handleStatusSelect = (status: OrderStatus) => {
    setSelectedStatus(status);
    if (status === OrderStatus.LAB_PROCESSING) {
      setStatusEffectiveDate(toInputDateValue(order.progressEndDate));
    } else {
      setStatusEffectiveDate('');
    }
  };

  const handleCancelStatusChange = () => {
    setSelectedStatus(null);
    setStatusEffectiveDate(toInputDateValue(order.progressEndDate));
    setIsStatusMenuOpen(false);
  };

  const handleConfirmStatusChange = () => {
    if (!canConfirmStatus || !selectedStatus) return;
    const updates: Partial<Pick<Order, 'progressEndDate' | 'shippingNumber'>> = {};
    if (requiresProgressDate && statusEffectiveDate) {
      updates.progressEndDate = statusEffectiveDate;
    }
    onUpdateStatus(order.id, selectedStatus, updates);
    setIsStatusMenuOpen(false);
    setSelectedStatus(null);
  };

  const handleCancelOrder = () => {
    if (cancelReason === 'other' && !cancelReasonText.trim()) return;
    onUpdateStatus(order.id, OrderStatus.CANCELLED);
    setIsCancelModalOpen(false);
    setCancelReason('other');
    setCancelReasonText('');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="fixed inset-x-0 top-0 bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center z-50 shadow-sm">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft size={20} />
          Back
        </button>
        <button className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm font-semibold">
          Print <Printer size={16} />
        </button>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 lg:pt-24">
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-500">
              <span className="text-xl font-bold">{order.patient.name.slice(0, 1)}</span>
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">{order.patient.name}'s Case</h1>
                <span className={`px-2 py-0.5 rounded-md text-xs font-bold flex items-center gap-1 border ${
                  order.status === OrderStatus.CANCELLED
                    ? 'bg-red-50 text-red-600 border-red-200'
                    : 'bg-gray-100 text-gray-600 border-gray-200'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${
                    order.status === OrderStatus.CANCELLED ? 'bg-red-600' : 'bg-gray-800'
                  }`} />
                  {order.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Order No {order.orderNumber}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative" ref={statusMenuRef}>
              <button
                type="button"
                onClick={() => setIsStatusMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition"
              >
                {order.status}
                <ChevronDown
                  size={14}
                  className={`transition-transform ${isStatusMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {isStatusMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-100 rounded-2xl shadow-xl z-30">
                  <div className="p-4 space-y-3">
                    <p className="text-xs text-gray-400 font-semibold">Please select one of these options.</p>
                    {statusOptions.map((option) => {
                      const isCurrent = option.value === order.status;
                      const isSelected = selectedStatus === option.value;
                      const showTransition = isSelected && !isCurrent;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => handleStatusSelect(option.value)}
                          className={`w-full flex items-center justify-between border rounded-xl px-3 py-2 text-sm font-semibold transition ${
                            isSelected
                              ? 'border-gray-900 bg-gray-50 text-gray-900'
                              : 'border-gray-100 text-gray-500 hover:border-gray-200'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {showTransition ? (
                              <>
                                <span className="text-xs text-gray-400">{order.status}</span>
                                <span className="text-gray-400">→</span>
                                <span className={option.value === OrderStatus.PENDING_APPROVAL ? 'text-red-600' : ''}>
                                  {option.label}
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="text-base">•</span>
                                {option.label}
                              </>
                            )}
                          </span>
                          {isCurrent && !selectedStatus ? (
                            <span className="text-[10px] font-bold uppercase text-gray-400">Current</span>
                          ) : (
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${option.badge}`}>
                              Set
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {selectedStatus === OrderStatus.LAB_PROCESSING && (
                    <div className="px-4 pb-3 space-y-2">
                      <label className="text-xs font-semibold text-gray-500">Progress End Date</label>
                      <input
                        type="date"
                        value={statusEffectiveDate}
                        onChange={(event) => setStatusEffectiveDate(event.target.value)}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-gray-900 focus:border-gray-900"
                      />
                    </div>
                  )}
                  <div className="border-t border-gray-100 px-4 py-3 flex items-center justify-end gap-2 text-sm">
                    <button
                      type="button"
                      onClick={handleCancelStatusChange}
                      className="px-3 py-1.5 rounded-lg text-gray-400 hover:text-gray-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmStatusChange}
                      disabled={!canConfirmStatus}
                      className={`px-4 py-1.5 rounded-lg font-semibold text-white ${
                        canConfirmStatus ? 'bg-gray-900 hover:bg-gray-800' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Change
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
              <Pencil size={14} /> Edit
            </button>
            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <MoreVertical size={20} />
              </button>
              {isMoreMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg z-30 py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCancelModalOpen(true);
                      setIsMoreMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                  >
                    Cancel Order
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8 border-b border-gray-200 mb-6 px-2 overflow-x-auto">
          <button className="pb-3 border-b-2 border-gray-900 text-gray-900 font-bold text-sm flex items-center gap-2">
            <span className="text-lg">📄</span> Order Form
          </button>
          <button className="pb-3 border-b-2 border-transparent text-gray-400 font-medium text-sm hover:text-gray-600 flex items-center gap-2">
            Order Note <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">0</span>
          </button>
          <button className="pb-3 border-b-2 border-transparent text-gray-400 font-medium text-sm hover:text-gray-600 flex items-center gap-2">
            Timeline <span className="w-1.5 h-1.5 rounded-full bg-red-500 mb-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-900">Additional Price</h3>
                <button className="bg-gray-100 hover:bg-gray-200 text-gray-600 p-1 rounded-md transition">
                  <Plus size={16} />
                </button>
              </div>
              <p className="text-sm text-gray-400">You can enter the additional item and its price.</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="divide-y divide-gray-50">
                {statusItems.map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-4 hover:bg-gray-50/50 transition">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center">
                        {item.icon}
                      </div>
                      <span className="text-sm font-medium text-gray-700">{item.label}</span>
                    </div>
                    <span className={`text-sm ${item.statusColor}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-start border-b border-gray-100 pb-4">
                <div className="flex items-center gap-2">
                  <img src="https://flagcdn.com/us.svg" alt="US" className="w-5 h-3.5 shadow-sm rounded-sm" />
                  <span className="text-sm font-bold text-gray-900">United States</span>
                </div>
                <div className="text-sm text-blue-500 font-medium">Turnaround Date : {turnaroundDate}</div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-gray-800">{selectedPackage}</h3>
                  <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded">{arcPreference}</span>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-2">
                    <span className="text-sm text-gray-400">LinkAlign Package</span>
                    <span className="text-sm font-medium text-gray-900">{selectedPackage}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-2">
                    <span className="text-sm text-gray-400">Diagnosis Method</span>
                    <span className="text-sm font-medium text-gray-900">{diagnosisMethod}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-2">
                    <span className="text-sm text-gray-400">Mid-line Change</span>
                    <span className="text-sm font-medium text-gray-900">{midlineChange}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-2">
                    <span className="text-sm text-gray-400">Quantity</span>
                    <span className="text-sm font-medium text-gray-900">{retainerQuantity}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden text-sm">
              <div className="divide-y divide-gray-50">
                <div className="grid grid-cols-[160px_1fr] gap-4 p-4 bg-gray-50/30">
                  <span className="font-semibold text-gray-400">Office Name</span>
                  <span className="font-medium text-gray-900">{order.dentist.office}</span>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-4 p-4">
                  <span className="font-semibold text-gray-400">Office Address</span>
                  <span className="font-medium text-gray-900">
                    {shippingAddress}
                    {detailData?.shippingZipCode ? ` (${detailData.shippingZipCode})` : ''}
                  </span>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-4 p-4 bg-gray-50/30">
                  <span className="font-semibold text-gray-400">Office Contact</span>
                  <span className="font-medium text-gray-900">{officeContact}</span>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-4 p-4">
                  <span className="font-semibold text-gray-400 self-center">Dentist</span>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{order.dentist.name}</span>
                    <button className="text-violet-500 bg-violet-50 hover:bg-violet-100 px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors">
                      <RefreshCw size={12} /> Change
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-4 p-4 bg-gray-50/30">
                  <span className="font-semibold text-gray-400">Order Comments</span>
                  <span className="font-medium text-gray-900">{orderComment}</span>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-4 p-4">
                  <span className="font-semibold text-gray-400">Patient Memo</span>
                  <span className="font-medium text-gray-900">{patientMemo}</span>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-4 p-4 bg-gray-50/30">
                  <span className="font-semibold text-gray-400">Patient Gender</span>
                  <span className="font-medium text-gray-900">{patientGender}</span>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-4 p-4">
                  <span className="font-semibold text-gray-400">Patient Birthday</span>
                  <span className="font-medium text-gray-900">{patientBirthday}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-10 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="mb-3 text-gray-300">
                <FileX size={48} strokeWidth={1.5} />
              </div>
              <h4 className="font-bold text-gray-900">No files found.</h4>
              <p className="text-xs text-gray-400 mt-1">Upload assets to see them here.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Status</p>
                <p className="text-sm font-bold text-gray-900">{order.status}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Progress End Date</p>
                <p className="text-sm text-gray-500">
                  {progressEndDateDisplay ?? 'The Progress End Date field is empty.'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Shipping</p>
                <p className="text-sm text-gray-500">
                  {shippingNumberDisplay ?? 'The Shipping Number field is empty.'}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col min-h-[500px]">
              <div className="p-4 border-b border-gray-100">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="bg-violet-600 rounded p-1 text-white">
                      <MessageSquare size={14} />
                    </div>
                    <h3 className="font-bold text-gray-900">LinkTalk</h3>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <div className="border border-gray-200 rounded p-1">
                      <span className="text-xs font-serif font-bold">A</span>
                    </div>
                  </button>
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 mb-3">
                  <MessageSquare size={24} />
                </div>
                <h4 className="font-bold text-gray-900">No Messages</h4>
                <p className="text-xs text-gray-400 mt-1">New messages will appear here.</p>
              </div>
              <div className="p-4 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-2">Send a message</p>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
                    <Plus size={18} />
                  </button>
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="You can upload up to 10 files."
                      className="w-full text-xs text-gray-600 placeholder-gray-300 focus:outline-none py-2"
                    />
                  </div>
                  <button className="px-4 py-1.5 bg-gray-600 text-white text-xs font-semibold rounded-lg hover:bg-gray-700">
                    Send
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-gray-500 text-sm">{selectedPackage}</h3>
                <span className="font-bold text-gray-900">{order.price ? `KRW ${order.price.toLocaleString()}` : '—'}</span>
              </div>
              <div className="text-xs text-gray-400 leading-relaxed">
                {arcPreference}
                <br />
                {diagnosisMethod}, {retainerQuantity}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Order Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => {
                setIsCancelModalOpen(false);
                setCancelReason('other');
                setCancelReasonText('');
              }}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition"
            >
              ×
            </button>
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Cancel Your Order</h2>
              <div className="space-y-3 mb-6">
                {[
                  { value: 'add-remove', label: 'Need to Add/Remove Product' },
                  { value: 'unable-apply', label: 'Unable to apply order request details' },
                  { value: 'schedule-delay', label: 'Production schedule delay' },
                  { value: 'other', label: 'Other' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setCancelReason(option.value)}
                    className="w-full flex items-center gap-3 text-left p-3 rounded-xl hover:bg-gray-50 transition"
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        cancelReason === option.value
                          ? 'border-green-500 bg-green-500'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {cancelReason === option.value && (
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </button>
                ))}
              </div>
              {cancelReason === 'other' && (
                <div className="mb-6">
                  <textarea
                    value={cancelReasonText}
                    onChange={(e) => setCancelReasonText(e.target.value)}
                    placeholder="Enter the reason"
                    rows={4}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 resize-none"
                  />
                </div>
              )}
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancelReason === 'other' && !cancelReasonText.trim()}
                className={`w-full py-3 rounded-xl text-white font-semibold transition ${
                  cancelReason === 'other' && !cancelReasonText.trim()
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-gray-900 hover:bg-gray-800'
                }`}
              >
                Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};