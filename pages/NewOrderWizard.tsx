
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X, User, Briefcase, Settings, FileText, CheckCircle2, Calendar, Building2, Search, MapPin } from 'lucide-react';
import { Odontogram } from '../components/Odontogram';
import { Dentist, Order, OrderStatus, Patient } from '../types';

interface WizardProps {
  onCancel: () => void;
  onSubmit: (order: Order) => void;
}

interface OfficeOption {
  office: string;
  address: string;
  zipCode: string;
  dentists: Dentist[];
}

const officeOptions: OfficeOption[] = [
  {
    office: 'BestCare Dental Services, NJ',
    address: '174 E Mt Pleasant Ave, Livingston, NJ 07039, US',
    zipCode: '07039',
    dentists: [
      { office: 'BestCare Dental Services, NJ', name: 'Stephanie', email: 'msloan@bestcare.com' },
      { office: 'BestCare Dental Services, NJ', name: 'Stephanie', email: 'nkim@bestcare.com' },
    ],
  },
  {
    office: 'Shiny Smile Clinic',
    address: '23 Market St, Newark, NJ 07102, US',
    zipCode: '07102',
    dentists: [
      { office: 'Shiny Smile Clinic', name: 'Stephanie', email: 'hlim@shinysmile.com' },
      { office: 'Shiny Smile Clinic', name: 'Stephanie', email: 'spark@shinysmile.com' },
    ],
  },
  {
    office: 'Kokua Smiles (KFDC)',
    address: '505 University Ave, Honolulu, HI 96813, US',
    zipCode: '96813',
    dentists: [
      { office: 'Kokua Smiles (KFDC)', name: 'Stephanie', email: 'kaiwongdds@gmail.com' },
      { office: 'Kokua Smiles (KFDC)', name: 'Stephanie', email: 'anya@kokuasmiles.com' },
    ],
  },
  {
    office: 'Blue Dental',
    address: '300 Orchard St, Jersey City, NJ 07302, US',
    zipCode: '07302',
    dentists: [
      { office: 'Blue Dental', name: 'Stephanie', email: 'jlee@bluedental.com' },
      { office: 'Blue Dental', name: 'Stephanie', email: 'echo@bluedental.com' },
    ],
  },
];

const packagePricing: Record<string, number> = {
  'Standard Packages': 350000,
  'Premium Packages': 620000,
  'Refinement Set': 420000,
  'Retainer Only': 300000,
};

const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const isSameDay = (a: Date | null, b: Date) => {
  if (!a) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

const getStartOfCurrentMonth = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

export const NewOrderWizard: React.FC<WizardProps> = ({ onCancel, onSubmit }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedTeeth, setSelectedTeeth] = useState<number[]>([]);
  const [arc, setArc] = useState<'Maxilla' | 'Mandible'>('Maxilla');
  const [patientName, setPatientName] = useState('');
  const [patientGender, setPatientGender] = useState<Patient['gender'] | ''>('');
  const [patientBirthDate, setPatientBirthDate] = useState('');
  const [patientMemo, setPatientMemo] = useState('');
  const [selectedOffice, setSelectedOffice] = useState<OfficeOption | null>(null);
  const [assignedDentist, setAssignedDentist] = useState<Dentist | null>(null);
  const [isOfficeOpen, setIsOfficeOpen] = useState(false);
  const [officeQuery, setOfficeQuery] = useState('');
  const [dentistQuery, setDentistQuery] = useState('');
  const [isDentistModalOpen, setIsDentistModalOpen] = useState(false);
  const [isLinkAlignModalOpen, setIsLinkAlignModalOpen] = useState(false);
  const [isLinkAlignProductOpen, setIsLinkAlignProductOpen] = useState(false);
  const [linkAlignPackage, setLinkAlignPackage] = useState<string | null>(null);
  const [linkAlignTeeth, setLinkAlignTeeth] = useState<number[]>([]);
  const [linkAlignArc, setLinkAlignArc] = useState<'Maxilla' | 'Mandible' | null>(null);
  const [linkAlignProducts, setLinkAlignProducts] = useState<Array<{ package: string; teeth: number[]; arc?: 'Maxilla' | 'Mandible' }>>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedPackage, setSelectedPackage] = useState('Standard Packages');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [diagnosisMethod, setDiagnosisMethod] = useState('');
  const [midlineChange, setMidlineChange] = useState('Maintain');
  const [retainerQuantity, setRetainerQuantity] = useState('');
  const [showValidationError, setShowValidationError] = useState(false);
  const [hasDentalPhotos, setHasDentalPhotos] = useState<'Yes' | 'No' | ''>('');
  const [impressionType, setImpressionType] = useState<'Physical Impression' | 'Digital Impression' | ''>('');
  const [physicalImpressionDelivery, setPhysicalImpressionDelivery] = useState<
    "DentLink's delivery service" | "Clinic's own delivery service" | ''
  >('');
  const [turnaroundDate, setTurnaroundDate] = useState('');
  const [orderComment, setOrderComment] = useState('');
  const [lastPlacedOrderNumber, setLastPlacedOrderNumber] = useState<string | null>(null);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [isTurnaroundPickerOpen, setIsTurnaroundPickerOpen] = useState(false);
  const [turnaroundPickerCoords, setTurnaroundPickerCoords] = useState<{ top: number; left: number } | null>(null);
  const [turnaroundCalendarMonth, setTurnaroundCalendarMonth] = useState(() => getStartOfCurrentMonth());
  const wizardScrollRef = useRef<HTMLDivElement | null>(null);

  const steps = [
    { num: 1, label: 'Patient & Dentist Info', icon: User },
    { num: 2, label: 'Products', icon: Briefcase },
    { num: 3, label: 'Product Options', icon: Settings },
    { num: 4, label: 'Additional Info', icon: FileText },
  ];

  const handleToggleTeeth = (num: number) => {
    setSelectedTeeth(prev => 
      prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]
    );
  };

  const handleToggleLinkAlignTeeth = (num: number) => {
    setLinkAlignTeeth((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
    // Clear arc selection when manually selecting individual teeth
    setLinkAlignArc(null);
  };

  const handleLinkAlignPackageSelect = (pkg: string) => {
    setLinkAlignPackage(pkg);
    setIsLinkAlignProductOpen(false);
    // Don't auto-select any teeth - user should choose Maxilla or Mandible
  };

  const formatBirthDate = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    const year = digits.slice(0, 4);
    const month = digits.slice(4, 6);
    const day = digits.slice(6, 8);

    if (digits.length <= 4) return year;
    if (digits.length <= 6) return `${year}/${month}`;
    return `${year}/${month}/${day}`;
  };

  const formatTurnaroundDisplay = (value: string) => {
    if (!value) return '';
    return value.replace(/-/g, '/');
  };

  const toISODateString = (date: Date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const parseISODateString = (value: string) => {
    if (!value) return null;
    const [year, month, day] = value.split('-').map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
  };

  const handleImpressionTypeSelect = (type: 'Physical Impression' | 'Digital Impression') => {
    setImpressionType(type);
    if (type !== 'Physical Impression') {
      setPhysicalImpressionDelivery('');
    }
  };

  const handleOpenTurnaroundPicker = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const popoverWidth = 320;
    const popoverHeight = 360;
    let left = rect.left + rect.width - popoverWidth;
    left = Math.max(16, Math.min(left, window.innerWidth - popoverWidth - 16));
    let top = rect.bottom + 12;
    if (top + popoverHeight > window.innerHeight - 16) {
      top = rect.top - popoverHeight - 12;
    }
    top = Math.max(16, top);

    setTurnaroundPickerCoords({ top, left });
    setTurnaroundCalendarMonth(() => {
      if (turnaroundDate) {
        const parsed = parseISODateString(turnaroundDate);
        if (parsed) {
          return new Date(parsed.getFullYear(), parsed.getMonth(), 1);
        }
      }
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    setIsTurnaroundPickerOpen(true);
  };

  const getPackageLabelWithSteps = (pkg: string) => {
    switch (pkg) {
      case 'Simple Pack':
        return 'Simple Pack (5~9steps)';
      case 'Lite Pack':
        return 'Lite Pack (10~20steps)';
      case 'Normal Pack':
        return 'Normal Pack (21~30steps)';
      case 'Advance Pack':
        return 'Advance Pack (31~40steps)';
      case 'Advance pro Pack':
        return 'Advance pro Pack (41steps~)';
      default:
        return pkg;
    }
  };

  const estimatedCost = useMemo(() => {
    const basePrice = packagePricing[selectedPackage] ?? 350000;
    const addOns = selectedFeatures.length * 50000;
    return basePrice + addOns;
  }, [selectedPackage, selectedFeatures]);

  const canProceed = useMemo(() => {
    if (step === 1) {
      return (
        patientName.trim().length > 0 &&
        patientGender !== '' &&
        patientBirthDate.length > 0 &&
        selectedOffice !== null &&
        assignedDentist !== null
      );
    }
    if (step === 2) {
      return selectedProduct.length > 0;
    }
    if (step === 3) {
      return (
        selectedPackage.length > 0 &&
        diagnosisMethod.length > 0 &&
        midlineChange.length > 0 &&
        retainerQuantity.length > 0
      );
    }
    return true;
  }, [
    step,
    patientName,
    patientGender,
    patientBirthDate,
    selectedOffice,
    assignedDentist,
    selectedProduct,
    selectedPackage,
    diagnosisMethod,
    midlineChange,
    retainerQuantity,
  ]);

  const filteredOffices = useMemo(() => {
    const query = officeQuery.trim().toLowerCase();
    if (!query) return officeOptions;
    return officeOptions.filter((office) =>
      `${office.office}`.toLowerCase().includes(query)
    );
  }, [officeQuery]);

  const handleSelectOffice = (office: OfficeOption) => {
    setSelectedOffice(office);
    setAssignedDentist(office.dentists[0] ?? null);
    setIsOfficeOpen(false);
    setOfficeQuery('');
    setDentistQuery('');
    setIsDentistModalOpen(false);
  };

  const filteredAssignedDentists = useMemo(() => {
    const query = dentistQuery.trim().toLowerCase();
    const dentists = selectedOffice?.dentists ?? [];
    if (!query) return dentists;
    return dentists.filter((dentist) =>
      `${dentist.name} ${dentist.email}`.toLowerCase().includes(query)
    );
  }, [dentistQuery, selectedOffice]);

  const handleToggleFeature = (feature: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature) ? prev.filter((item) => item !== feature) : [...prev, feature]
    );
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSelectedFiles(Array.from(event.target.files));
    }
  };

  const handleConfirm = () => {
    if (!assignedDentist) return;
    const orderNumber = `${Date.now()}`;
    const newOrder: Order = {
      id: orderNumber,
      orderNumber,
      patient: {
        name: patientName.trim(),
        gender: patientGender as Patient['gender'],
        birthDate: patientBirthDate,
        memo: patientMemo.trim() || undefined,
      },
      dentist: assignedDentist,
      status: OrderStatus.NEW,
      product: selectedPackage,
      category: selectedProduct,
      updateDate: new Date().toISOString().slice(0, 10).replace(/-/g, '/'),
      teeth: selectedTeeth,
      channel: 'Office',
      price: estimatedCost,
      details: {
        linkAlignProducts: linkAlignProducts.length > 0 ? linkAlignProducts : undefined,
        selectedPackage,
        diagnosisMethod: diagnosisMethod || undefined,
        midlineChange: midlineChange || undefined,
        retainerQuantity: retainerQuantity || undefined,
        turnaroundDate: turnaroundDate || undefined,
        impressionType: impressionType || undefined,
        physicalImpressionDelivery:
          impressionType === 'Physical Impression' ? physicalImpressionDelivery || undefined : undefined,
        hasDentalPhotos: hasDentalPhotos || undefined,
        orderComment: orderComment || undefined,
        shippingAddress: selectedOffice?.address,
        shippingZipCode: selectedOffice?.zipCode,
        arcPreference: linkAlignProducts[0]?.arc || linkAlignArc || arc,
      },
    };

    onSubmit(newOrder);
    setLastPlacedOrderNumber(orderNumber);
    closeTurnaroundPicker();
    setIsConfirmationVisible(true);
  };

  const resetWizard = () => {
    setStep(1);
    setIsConfirmationVisible(false);
    setLastPlacedOrderNumber(null);
    setSelectedTeeth([]);
    setArc('Maxilla');
    setPatientName('');
    setPatientGender('');
    setPatientBirthDate('');
    setPatientMemo('');
    setSelectedOffice(null);
    setAssignedDentist(null);
    setIsOfficeOpen(false);
    setOfficeQuery('');
    setDentistQuery('');
    setIsDentistModalOpen(false);
    setIsLinkAlignModalOpen(false);
    setIsLinkAlignProductOpen(false);
    setLinkAlignPackage(null);
    setLinkAlignTeeth([]);
    setLinkAlignArc(null);
    setLinkAlignProducts([]);
    setSelectedProduct('');
    setSelectedPackage('Standard Packages');
    setSelectedFeatures([]);
    setSelectedFiles([]);
    setDiagnosisMethod('');
    setMidlineChange('Maintain');
    setRetainerQuantity('');
    setShowValidationError(false);
    setHasDentalPhotos('');
    setImpressionType('');
    setPhysicalImpressionDelivery('');
    setTurnaroundDate('');
    setOrderComment('');
    setIsTurnaroundPickerOpen(false);
    setTurnaroundPickerCoords(null);
    setTurnaroundCalendarMonth(getStartOfCurrentMonth());
  };

  const selectedTurnaroundDate = useMemo(() => parseISODateString(turnaroundDate), [turnaroundDate]);
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const turnaroundCalendarCells = useMemo(() => {
    const year = turnaroundCalendarMonth.getFullYear();
    const month = turnaroundCalendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells: { date: Date; currentMonth: boolean }[] = [];
    for (let i = 0; i < 42; i += 1) {
      const dayNumber = i - startWeekday + 1;
      if (dayNumber < 1) {
        cells.push({ date: new Date(year, month - 1, daysInPrevMonth + dayNumber), currentMonth: false });
      } else if (dayNumber > daysInMonth) {
        cells.push({ date: new Date(year, month + 1, dayNumber - daysInMonth), currentMonth: false });
      } else {
        cells.push({ date: new Date(year, month, dayNumber), currentMonth: true });
      }
    }
    return cells;
  }, [turnaroundCalendarMonth]);

  const closeTurnaroundPicker = () => {
    setIsTurnaroundPickerOpen(false);
    setTurnaroundPickerCoords(null);
  };

  const handleCalendarNavigate = (direction: number) => {
    setTurnaroundCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  };

  const handleCalendarSelect = (date: Date) => {
    setTurnaroundDate(toISODateString(date));
    setTurnaroundCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    closeTurnaroundPicker();
  };

  const quickTurnaroundOptions = useMemo(() => {
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);
    return [
      { label: 'Today', date: today },
      { label: 'Tomorrow', date: tomorrow },
      { label: 'Next Week', date: nextWeek },
      { label: 'Next Month', date: nextMonth },
    ];
  }, [today]);

  useEffect(() => {
    if (!isTurnaroundPickerOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeTurnaroundPicker();
      }
    };

    const handleScroll = () => {
      closeTurnaroundPicker();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isTurnaroundPickerOpen]);

  useLayoutEffect(() => {
    if (wizardScrollRef.current) {
      wizardScrollRef.current.scrollTop = 0;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step, isConfirmationVisible]);

  const containerWidthClass = isConfirmationVisible
    ? 'max-w-3xl'
    : step === 3
    ? 'max-w-7xl'
    : step === 4
    ? 'max-w-6xl'
    : 'max-w-4xl';
  const headerTitle = isConfirmationVisible ? 'Order Confirmation' : 'Place New Order';

  const renderConfirmationView = () => {
    const primaryProduct = linkAlignProducts[0];
    const settlementPackage = primaryProduct?.package || selectedPackage || 'Standard Packages';
    const settlementArc = primaryProduct?.arc || linkAlignArc || arc;
    const settlementDetails = [
      settlementArc,
      settlementPackage ? getPackageLabelWithSteps(settlementPackage) : null,
      diagnosisMethod || null,
      midlineChange || null,
      retainerQuantity || null,
    ]
      .filter(Boolean)
      .join(', ');

    const shippingOfficeName = selectedOffice?.office || 'No office selected';
    const shippingAddress = selectedOffice?.address || 'Please choose an office to set the shipping address.';
    const shippingZipLine = selectedOffice?.zipCode ? `ZIP Code: ${selectedOffice.zipCode}` : '';

    return (
      <div className="space-y-10 py-10 text-center animate-in fade-in duration-300">
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
          <CheckCircle2 size={36} />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-slate-900">Thanks for your order</h2>
          <p className="text-sm text-slate-500">
            Your order has been successfully placed. You can check the order details in the order list.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden text-left">
          <div className="p-6 flex gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">Shipping Address</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{shippingOfficeName}</p>
              <p className="text-sm text-slate-500">{shippingAddress}</p>
              {shippingZipLine && <p className="text-xs text-slate-400 mt-1">{shippingZipLine}</p>}
            </div>
          </div>
          <div className="border-t border-slate-100 p-6 flex gap-4">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Briefcase size={20} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
                <span>{settlementPackage}</span>
                <span>KRW {estimatedCost.toLocaleString()}</span>
              </div>
              <p className="text-xs mt-1 uppercase text-slate-400 tracking-wide">{settlementArc}</p>
              <p className="text-sm text-slate-500 mt-2">{settlementDetails}</p>
              {orderComment && (
                <p className="text-xs text-slate-400 mt-2">Note: {orderComment}</p>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              if (lastPlacedOrderNumber) {
                navigate(`/orders/${lastPlacedOrderNumber}`);
              } else {
                navigate('/orders');
              }
            }}
            className="w-full rounded-2xl bg-slate-900 text-white font-semibold py-3 hover:bg-slate-800 transition-colors"
          >
            Track Your Order
          </button>
          <button
            type="button"
            onClick={resetWizard}
            className="w-full rounded-2xl border border-slate-200 py-3 font-semibold text-slate-600 hover:border-slate-300"
          >
            Create New Order
          </button>
        </div>
      </div>
    );
  };

  const renderStep = () => {
    if (isConfirmationVisible) {
      return renderConfirmationView();
    }

    switch (step) {
      case 1:
        return (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-xl font-bold">Patient & Dentist Info</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Patient Name</label>
                  <input
                    type="text"
                    placeholder="Enter name"
                    value={patientName}
                    onChange={(event) => setPatientName(event.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Gender</label>
                  <div className="flex gap-2">
                    {['Male', 'Female', 'Other'].map(g => (
                      <button
                        key={g}
                        onClick={() => setPatientGender(g as Patient['gender'])}
                        className={`flex-1 py-3 border rounded-xl transition-all ${
                          patientGender === g
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-semibold'
                            : 'border-slate-200 hover:bg-indigo-50 hover:border-indigo-300'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Birth Date</label>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="YYYY/MM/DD"
                      value={patientBirthDate}
                      onChange={(event) => setPatientBirthDate(formatBirthDate(event.target.value))}
                      maxLength={10}
                      className="w-full p-2.5 pl-9 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">Enter as year/month/day.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Memo</label>
                  <textarea
                    rows={3}
                    placeholder="Enter any specific notes..."
                    value={patientMemo}
                    onChange={(event) => setPatientMemo(event.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none resize-none"
                  />
                </div>
              </div>
              <div className="space-y-5">
                 <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Select Office</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsOfficeOpen((prev) => !prev)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-left flex items-center justify-between hover:border-indigo-300 transition-all"
                    >
                      <span className="flex items-center gap-2 font-semibold text-slate-700">
                        <Building2 size={16} className="text-slate-400" />
                        {selectedOffice ? selectedOffice.office : 'Office'}
                      </span>
                      <span className={`text-slate-400 transition-transform ${isOfficeOpen ? 'rotate-180' : ''}`}>▾</span>
                    </button>

                    {isOfficeOpen && (
                      <div className="absolute z-20 mt-2 w-full rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 overflow-hidden">
                        <div className="p-3 border-b border-slate-100">
                          <div className="relative">
                            <input
                              type="text"
                              placeholder="Search office or dentist"
                              value={officeQuery}
                              onChange={(event) => setOfficeQuery(event.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-3 pr-9 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
                          </div>
                        </div>
                        <div className="max-h-56 overflow-y-auto">
                          {filteredOffices.length === 0 ? (
                            <div className="px-4 py-6 text-xs text-slate-400 text-center">No matching offices.</div>
                          ) : (
                            filteredOffices.map((office) => (
                              <button
                                key={office.office}
                                onClick={() => handleSelectOffice(office)}
                                className="w-full text-left px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 border-b border-slate-100 last:border-b-0"
                              >
                                <p className="font-semibold text-slate-800">{office.office}</p>
                                <p className="text-xs text-slate-400">{office.dentists.length} dentists</p>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {selectedOffice ? (
                  <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Assigned Dentist</p>
                      <span className="text-[11px] font-semibold text-slate-400">{selectedOffice.office}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsDentistModalOpen(true)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <Search size={14} className="text-slate-400" />
                      Find Dentist
                    </button>
                    {assignedDentist && (
                      <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 font-semibold">
                            {assignedDentist.name[0]}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-700">{assignedDentist.name}</span>
                              <span className="text-[10px] font-semibold text-slate-400">Dentist</span>
                            </div>
                            <p className="text-[11px] text-slate-400">{assignedDentist.email}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAssignedDentist(null)}
                          className="text-slate-300 hover:text-slate-500"
                          aria-label="Remove dentist"
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-5 bg-white border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400">
                    No office registered.
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-xl font-bold">Products</h2>
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-100 text-xs">
                <div className="bg-white px-4 py-3 flex items-center gap-3">
                  <span className="w-28 text-slate-400">Patient</span>
                  <span className="font-semibold text-slate-700">{patientName || '-'}</span>
                </div>
                <div className="bg-white px-4 py-3 flex items-center gap-3">
                  <span className="w-28 text-slate-400">Gender</span>
                  <span className="font-semibold text-slate-700">{patientGender || '-'}</span>
                </div>
                <div className="bg-white px-4 py-3 flex items-center gap-3">
                  <span className="w-28 text-slate-400">Birth</span>
                  <span className="font-semibold text-slate-700">{patientBirthDate || '-'}</span>
                </div>
                <div className="bg-white px-4 py-3 flex items-center gap-3">
                  <span className="w-28 text-slate-400">Office</span>
                  <span className="font-semibold text-slate-700">{selectedOffice?.office || '-'}</span>
                </div>
                <div className="bg-white px-4 py-3 flex items-center gap-3">
                  <span className="w-28 text-slate-400">Dentist</span>
                  <span className="font-semibold text-slate-700">{assignedDentist?.name || '-'}</span>
                </div>
                <div className="bg-white px-4 py-3 flex items-center gap-3">
                  <span className="w-28 text-slate-400">Email</span>
                  <span className="font-semibold text-slate-700">{assignedDentist?.email || '-'}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-700">Select a Service</h3>
                <span className="text-slate-300">▾</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { name: 'Restorations', image: null },
                  { name: 'Implant Solutions', image: '/assets/implent_solution.png' },
                  { name: 'Denture', image: '/assets/denture.png' },
                  { name: 'Night Guards & Splints', image: '/assets/night_guards_and_splints.png' },
                  { name: 'Diagnostic Wax-up', image: '/assets/diagnostic_wax_up.png' },
                  { name: 'Implant Guide', image: '/assets/implent_guide.png' },
                  { name: 'All on X Solutions', image: '/assets/all_on_x_solution.png' },
                  { name: 'LinkAlign', image: '/assets/link_aligner.png' },
                ].map((product) => (
                  <button
                    key={product.name}
                    onClick={() => {
                      setSelectedProduct(product.name);
                      if (product.name === 'LinkAlign') {
                        setIsLinkAlignModalOpen(true);
                        setIsLinkAlignProductOpen(false);
                      }
                    }}
                    className={`relative rounded-xl overflow-hidden transition-all border-2 ${
                      selectedProduct === product.name
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <div className="aspect-square flex flex-col items-center justify-center p-4">
                      {product.image ? (
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-100 rounded-lg">
                          <span className="text-slate-400 text-sm">No Image</span>
                        </div>
                      )}
                    </div>
                    <div className={`px-3 py-2 text-xs font-semibold text-center ${
                      selectedProduct === product.name
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-50 text-slate-600'
                    }`}>
                      {product.name}
                    </div>
                    {selectedProduct === product.name && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Display LinkAlign Products */}
            {selectedProduct === 'LinkAlign' && linkAlignProducts.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">LinkAlign Products</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setIsLinkAlignModalOpen(true);
                      setIsLinkAlignProductOpen(false);
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Edit
                  </button>
                </div>
                <div className="space-y-2">
                  {linkAlignProducts.map((product, index) => (
                    <div key={index} className="flex items-center justify-between bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-3">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-indigo-900">{product.package}</p>
                        <p className="text-xs text-indigo-600">
                          {product.arc ? product.arc : `Teeth: ${product.teeth.sort((a,b) => a-b).join(', ')}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setLinkAlignProducts(linkAlignProducts.filter((_, i) => i !== index));
                        }}
                        className="text-indigo-400 hover:text-indigo-600 ml-3"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      case 3:
        return (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold">Customize your order</h2>
            
            {/* Top section - Selected products and teeth preview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left - Selected products list */}
              <div className="space-y-3">
                {linkAlignProducts.map((product, index) => (
                  <div key={index} className="flex items-center gap-3 p-5 bg-white border border-slate-200 rounded-xl">
                    <div className="w-5 h-5 bg-green-600 rounded flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-sm font-semibold text-slate-700">
                      {product.package} : {product.arc || 'Custom'}
                    </span>
                  </div>
                ))}
                {linkAlignProducts.length === 0 && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-400 italic">
                    No products added yet
                  </div>
                )}
              </div>
              
              {/* Right - Teeth preview for first product */}
              <div className="lg:col-span-2 p-6 bg-white border border-slate-200 rounded-xl">
                <h3 className="text-lg font-bold text-slate-800 mb-4">
                  {linkAlignProducts[0]?.package || 'Standard Packages'} : {linkAlignProducts[0]?.arc || 'Maxilla'}
                </h3>
                <div className="bg-slate-50 rounded-xl p-3 h-56 w-80 mx-auto flex items-center justify-center overflow-hidden">
                  {linkAlignProducts.length > 0 ? (
                    <div className="transform scale-[0.45] origin-center opacity-100">
                      <LinkAlignTeethPreview
                        selectedTeeth={linkAlignProducts[0]?.teeth || []}
                        onToggleTeeth={() => {}} 
                        dentition="adult"
                        interactive={false}
                      />
                    </div>
                  ) : (
                    <div className="text-center text-slate-400">
                      <p className="text-xs">No products selected yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Bottom section - Package options and overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left - LinkAlign Package selector and options */}
              <div className="space-y-8">
                {/* LinkAlign Package */}
                <div className="p-8 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-base font-bold text-slate-800">LinkAlign Package</h3>
                    <span className="text-slate-400">▲</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-4">LinkAlign Package <span className="text-red-500">*</span></p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { name: 'Simple Pack', steps: '5~9steps' },
                      { name: 'Lite Pack', steps: '10~20steps' },
                      { name: 'Normal Pack', steps: '21~30steps' },
                      { name: 'Advance Pack', steps: '31~40steps' },
                      { name: 'Advance pro Pack', steps: '41steps~' },
                    ].map((pkg) => (
                      <button
                        key={pkg.name}
                        onClick={() => setSelectedPackage(pkg.name)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all ${
                          selectedPackage === pkg.name
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {pkg.name}({pkg.steps})
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Diagnosis */}
                <div className="p-8 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-base font-bold text-slate-800">Diagnosis</h3>
                    <span className="text-slate-400">▲</span>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-slate-500 mb-3">Diagnosis Method <span className="text-red-500">*</span></p>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          'Basic Diagnostic',
                          'Advisory from ABO Orthodontist (Lower than 20 steps)',
                          'Advisory from ABO Orthodontist (More than 20 steps)',
                        ].map((method) => (
                          <button
                            key={method}
                            onClick={() => setDiagnosisMethod(method)}
                            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left ${
                              diagnosisMethod === method
                                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                : 'border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {diagnosisMethod && (
                      <div className="overflow-hidden transition-all duration-300 ease-in-out animate-in slide-in-from-top-2">
                        <p className="text-xs text-slate-500 mb-3">Mid-line Change <span className="text-red-500">*</span></p>
                        <div className="space-y-2">
                          {['Maintain', 'Right', 'Left'].map((option) => (
                            <label key={option} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="midline"
                                checked={midlineChange === option}
                                onChange={() => setMidlineChange(option)}
                                className="w-4 h-4 text-indigo-600 accent-indigo-600"
                              />
                              <span className="text-sm text-slate-700">{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Retainer */}
                <div className="p-8 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-base font-bold text-slate-800">Retainer</h3>
                    <span className="text-slate-400">▲</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">Quantity <span className="text-red-500">*</span></p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      'Clear Retainer 2pcs (Included)',
                      'Additional Paid Clear Retainer 1p (3pcs Total)',
                      'Additional Paid Clear Retainer 2pcs (4pcs Total)',
                    ].map((qty) => (
                      <button
                        key={qty}
                        onClick={() => setRetainerQuantity(qty)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left ${
                          retainerQuantity === qty
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {qty}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Other Options */}
                <div className="p-8 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-base font-bold text-slate-800">Other Options</h3>
                    <span className="text-slate-400">▲</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">C.C</p>
                  <textarea
                    rows={6}
                    placeholder="Enter additional options or notes..."
                    className="w-full p-3 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
              
              {/* Right - Options Overview */}
              <div className="p-8 bg-white border border-slate-200 rounded-xl self-start sticky top-8">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-green-600 text-xl">🦷</span>
                  <h3 className="text-lg font-bold text-slate-800">Options Overview</h3>
                </div>
                <p className="text-sm text-slate-500 mb-4">{linkAlignProducts[0]?.arc || 'Maxilla'}</p>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600">LinkAlign Package</span>
                    <span className="text-slate-400">-</span>
                    <span className="text-slate-800 font-medium">
                      {selectedPackage 
                        ? `${selectedPackage}${
                            selectedPackage === 'Simple Pack' ? '(5~9steps)' :
                            selectedPackage === 'Lite Pack' ? '(10~20steps)' :
                            selectedPackage === 'Normal Pack' ? '(21~30steps)' :
                            selectedPackage === 'Advance Pack' ? '(31~40steps)' :
                            selectedPackage === 'Advance pro Pack' ? '(41steps~)' : ''
                          }`
                        : 'Not selected'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600">Diagnosis Method</span>
                    <span className="text-slate-400">-</span>
                    <span className="text-slate-800 font-medium">{diagnosisMethod}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600">Mid-line Change</span>
                    <span className="text-slate-400">-</span>
                    <span className="text-slate-800 font-medium">{midlineChange}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600">Quantity</span>
                    <span className="text-slate-400">-</span>
                    <span className="text-slate-800 font-medium">{retainerQuantity}</span>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-slate-50 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400">🦷</span>
                    <div>
                      <p className="text-sm font-medium text-slate-700">Do you want to apply a different option</p>
                      <p className="text-sm text-slate-500">to a specific teeth?</p>
                      <a href="#" className="text-sm text-indigo-600 hover:underline">Find out more</a>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                    <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 4: {
        const primaryProduct = linkAlignProducts[0];
        const summaryArc = primaryProduct?.arc || 'Maxilla';
        const summaryPackageTitle = primaryProduct?.package || selectedPackage;
        const summaryPackageDetail = summaryPackageTitle
          ? getPackageLabelWithSteps(summaryPackageTitle)
          : 'Not selected';
        return (
          <div className="space-y-10 animate-in slide-in-from-right-4 duration-300">
            <div className="text-center space-y-3 max-w-3xl mx-auto">
              <p className="text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
                New Order - {selectedPackage}
              </p>
              <h2 className="text-3xl font-bold text-slate-900">
                Your order for {patientName || 'test'} is almost ready!
              </h2>
              <p className="text-sm text-slate-500 max-w-2xl mx-auto">
                Review the final details, choose the turnaround date, and make sure all supporting files are attached before placing the order.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
              <div className="space-y-8">
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Do you have dental photographs of the patient? <span className="text-red-500">*</span>
                        </p>
                        <p className="text-xs text-slate-400">Upload minimum frontal and lateral photos.</p>
                      </div>
                      <div className="flex gap-2">
                        {['Yes', 'No'].map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setHasDentalPhotos(option as 'Yes' | 'No')}
                            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                              hasDentalPhotos === option
                                ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                                : 'border-slate-200 text-slate-500 hover:border-slate-300'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Select impression type <span className="text-red-500">*</span>
                        </p>
                        <p className="text-xs text-slate-400">Choose how you will submit patient impression data.</p>
                      </div>
                      <div className="flex gap-2">
                        {['Physical Impression', 'Digital Impression'].map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => handleImpressionTypeSelect(option as 'Physical Impression' | 'Digital Impression')}
                            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                              impressionType === option
                                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                : 'border-slate-200 text-slate-500 hover:border-slate-300'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {impressionType === 'Physical Impression' && (
                    <div className="rounded-2xl border border-slate-200 p-4 animate-in slide-in-from-top-2">
                      <div className="flex flex-col gap-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            Physical Impression Delivery <span className="text-red-500">*</span>
                          </p>
                          <p className="text-xs text-slate-400">Choose who handles the shipment of the physical impression kit.</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {["DentLink's delivery service", "Clinic's own delivery service"].map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setPhysicalImpressionDelivery(option as "DentLink's delivery service" | "Clinic's own delivery service")}
                              className={`px-4 py-3 rounded-2xl text-sm font-semibold border transition-all text-left ${
                                physicalImpressionDelivery === option
                                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                                  : 'border-slate-200 text-slate-500 hover:border-slate-300'
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 p-4 flex items-start gap-3">
                      <div className="p-3 bg-slate-100 rounded-2xl text-slate-500">
                        <Building2 size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Clinic</p>
                        <p className="text-sm font-bold text-slate-900">{selectedOffice?.office || 'Select an office'}</p>
                        <p className="text-xs text-slate-500 max-w-md">
                          {selectedOffice?.address || 'Choose an office in step 1 to see the address here.'}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="p-3 bg-slate-100 rounded-2xl text-slate-500">
                          <MapPin size={18} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Turnaround Location</p>
                          <p className="text-sm font-bold text-slate-900">
                            {selectedOffice?.address || 'Select an office to view the shipping address'}
                          </p>
                          <p className="text-xs text-slate-500">ZIP Code: {selectedOffice?.zipCode || '—'}</p>
                        </div>
                      </div>
                      <div className="border-t border-slate-100 pt-4 space-y-3">
                        <button
                          type="button"
                          onClick={handleOpenTurnaroundPicker}
                          className="w-full flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-indigo-200 hover:bg-indigo-50/40 focus-visible:ring-2 focus-visible:ring-indigo-200"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
                              <Calendar size={18} />
                            </div>
                            <div>
                              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Turnaround Date</p>
                              <p className={`text-base font-bold ${turnaroundDate ? 'text-slate-900' : 'text-red-500'}`}>
                                {turnaroundDate ? formatTurnaroundDisplay(turnaroundDate) : 'Not selected'}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-indigo-600">
                            {turnaroundDate ? 'Change' : 'Select'}
                          </span>
                        </button>
                        <p className="text-[11px] text-slate-400">Selecting a date lets the lab queue your case sooner.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-800">File upload</h3>
                    <span className="text-slate-300">▾</span>
                  </div>
                  <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 flex items-center justify-center">
                      <FileText size={28} className="text-slate-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Drag and drop .STL, .PLY, or photo files</p>
                      <p className="text-sm text-slate-500">or click the button below to browse from your computer</p>
                    </div>
                    <input type="file" multiple className="hidden" id="file-upload" onChange={handleFileChange} />
                    <label
                      htmlFor="file-upload"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer hover:bg-slate-800"
                    >
                      Select files
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Maximum limit of 2GB in total and up to 5 files per each upload.
                    </p>
                    {selectedFiles.length > 0 && (
                      <div className="text-left text-xs text-slate-500 border-t border-slate-100 pt-4">
                        <p className="font-semibold text-slate-600 mb-2">Files ready to upload</p>
                        <ul className="space-y-1">
                          {selectedFiles.map((file) => (
                            <li key={file.name}>{file.name}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-800">Order Comment</h3>
                    <span className="text-slate-300">▾</span>
                  </div>
                  <textarea
                    rows={4}
                    value={orderComment}
                    onChange={(event) => setOrderComment(event.target.value)}
                    placeholder="Enter additional information regarding the order."
                    className="w-full rounded-2xl border border-indigo-200/60 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 p-4 text-sm text-slate-700 placeholder:text-slate-400"
                  />
                  <p className="text-[11px] text-slate-400">These notes are delivered to the lab team together with the case.</p>
                </div>

                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                  <h3 className="text-base font-bold text-slate-800">Order Summary</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-200 text-emerald-900 font-bold text-xl flex items-center justify-center">
                      {summaryArc.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{summaryPackageDetail}{summaryArc ? ` (${summaryArc})` : ''}</p>
                      <p className="text-xs text-slate-500">Primary configuration summary</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">LinkAlign Package</p>
                      <p className="font-semibold text-slate-800">{summaryPackageDetail}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Diagnosis Method</p>
                      <p className="font-semibold text-slate-800">{diagnosisMethod || 'Not selected'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Mid-line Change</p>
                      <p className="font-semibold text-slate-800">{midlineChange || 'Not selected'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Quantity</p>
                      <p className="font-semibold text-slate-800">{retainerQuantity || 'Not selected'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6 lg:space-y-8">
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-800">Turnaround Date</h3>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      {selectedOffice?.office || 'Office not selected'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenTurnaroundPicker}
                    className="w-full text-left rounded-2xl border border-slate-200 hover:border-indigo-200 focus-visible:ring-2 focus-visible:ring-indigo-200 transition-all"
                  >
                    <div className="flex items-center gap-4 p-4">
                      <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <Calendar size={22} />
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Status</p>
                        <p className={`text-xl font-bold ${turnaroundDate ? 'text-slate-900' : 'text-red-500'}`}>
                          {turnaroundDate ? formatTurnaroundDisplay(turnaroundDate) : 'Not Selected'}
                        </p>
                        <p className="text-xs text-slate-400">
                          {turnaroundDate ? 'Tap to adjust ship-out date' : 'Tap to choose the ship-out date'}
                        </p>
                      </div>
                      <ChevronRight size={18} className="text-slate-300" />
                    </div>
                  </button>
                  <div className="text-xs text-slate-500 space-y-1">
                    <p>
                      ZIP Code:
                      <span className="ml-1 font-semibold text-indigo-600">
                        {selectedOffice?.zipCode || '—'}
                      </span>
                    </p>
                    <p>
                      Dental Photos:
                      <span className="ml-1 font-semibold text-slate-900">{hasDentalPhotos || 'Not answered'}</span>
                    </p>
                    <p>
                      Impression Type:
                      <span className="ml-1 font-semibold text-slate-900">{impressionType || 'Not selected'}</span>
                    </p>
                    {impressionType === 'Physical Impression' && (
                      <p>
                        Delivery Service:
                        <span className="ml-1 font-semibold text-slate-900">{physicalImpressionDelivery || 'Not selected'}</span>
                      </p>
                    )}
                    <p>
                      Estimated Cost:
                      <span className="ml-1 font-semibold text-indigo-600">KRW {estimatedCost.toLocaleString()}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="w-full py-3 rounded-2xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
                  >
                    Place Order
                  </button>
                </div>

                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl">🦷</div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Dentist</p>
                      <p className="text-sm font-bold text-slate-900">{assignedDentist?.name || '-'}</p>
                      <p className="text-xs text-slate-500">{assignedDentist?.email || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Patient</p>
                      <p className="text-sm font-bold text-slate-900">{patientName || '-'}</p>
                      <p className="text-xs text-slate-500">{patientGender || '-'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Package</p>
                      <p className="text-sm font-bold text-slate-900">{selectedPackage}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      default:
        return null;
    }
  };

  const calendarLabel = useMemo(() => {
    return turnaroundCalendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  }, [turnaroundCalendarMonth]);

  const turnaroundPickerPortal = isTurnaroundPickerOpen && turnaroundPickerCoords
    ? createPortal(
        <div className="fixed inset-0 z-50" onClick={closeTurnaroundPicker}>
          <div
            className="absolute w-80 rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20"
            style={{ top: turnaroundPickerCoords.top, left: turnaroundPickerCoords.left }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <button
                type="button"
                onClick={() => handleCalendarNavigate(-1)}
                className="p-2 rounded-full hover:bg-slate-50"
              >
                <ChevronLeft size={16} className="text-slate-500" />
              </button>
              <p className="text-sm font-semibold text-slate-700">{calendarLabel}</p>
              <button
                type="button"
                onClick={() => handleCalendarNavigate(1)}
                className="p-2 rounded-full hover:bg-slate-50"
              >
                <ChevronRight size={16} className="text-slate-500" />
              </button>
            </div>
            <div className="px-4 py-3 space-y-3">
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {weekdayLabels.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {turnaroundCalendarCells.map(({ date, currentMonth }, index) => {
                  const isSelected = isSameDay(selectedTurnaroundDate, date);
                  const isToday = isSameDay(today, date);
                  const display = date.getDate();
                  const baseStyles = 'w-full rounded-xl py-2 text-sm font-semibold transition-colors border';
                  const stateStyles = isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow'
                    : currentMonth
                      ? 'text-slate-700 border-transparent hover:bg-indigo-50'
                      : 'text-slate-300 border-transparent hover:bg-slate-50';
                  const todayRing = !isSelected && isToday ? ' border-indigo-200' : '';
                  return (
                    <button
                      key={`${date.toISOString()}-${index}`}
                      type="button"
                      onClick={() => handleCalendarSelect(date)}
                      className={`${baseStyles} ${stateStyles}${todayRing}`}
                    >
                      {display}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                {quickTurnaroundOptions.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => handleCalendarSelect(option.date)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/60"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden flex flex-col">
      {turnaroundPickerPortal}
      <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onCancel} className="p-2 hover:bg-slate-50 rounded-lg transition-colors">
            <X size={20} className="text-slate-400" />
          </button>
          <h1 className="text-lg font-bold tracking-tight">{headerTitle}</h1>
        </div>
        {!isConfirmationVisible && (
          <div className="flex items-center gap-2">
            {steps.map((s, i) => (
              <React.Fragment key={s.num}>
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step === s.num ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 
                    step > s.num ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {step > s.num ? <CheckCircle2 size={16} /> : s.num}
                  </div>
                  <span className={`text-xs font-bold transition-colors hidden md:block ${step === s.num ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && <div className="w-8 h-[2px] bg-slate-100 mx-1"></div>}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      <div ref={wizardScrollRef} className="p-8 overflow-y-auto flex-1">
        <div className={`${containerWidthClass} mx-auto`}>
          {renderStep()}
        </div>
      </div>

      {isDentistModalOpen && selectedOffice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl shadow-slate-900/30">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-sm font-bold text-slate-900">Find Dentist</p>
                <p className="text-[11px] text-slate-400">{selectedOffice.office}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsDentistModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-50"
              >
                <X size={16} />
              </button>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search dentist"
                  value={dentistQuery}
                  onChange={(event) => setDentistQuery(event.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="max-h-56 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100">
                {filteredAssignedDentists.length === 0 ? (
                  <div className="px-3 py-4 text-xs text-slate-400 text-center">No dentists found.</div>
                ) : (
                  filteredAssignedDentists.map((dentist) => (
                    <button
                      key={dentist.email}
                      onClick={() => {
                        setAssignedDentist(dentist);
                        setIsDentistModalOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left text-sm transition-colors ${
                        assignedDentist?.email === dentist.email
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <p className="font-semibold">{dentist.name}</p>
                      <p className="text-[11px] text-slate-400">{dentist.email}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
            <div className="border-t border-slate-100 px-5 py-4">
              <button
                type="button"
                onClick={() => setIsDentistModalOpen(false)}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {isLinkAlignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-900/30">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900/10 flex items-center justify-center text-slate-600 font-bold">
                  L
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">LinkAlign</p>
                  <p className="text-[11px] text-slate-400">Select product details</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLinkAlignModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-50"
              >
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6 py-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Please select a product</p>
                  <p className="text-xs text-slate-400">After selecting a product, you can choose the corresponding teeth unit.</p>
                </div>
                
                {/* Added Products List */}
                {linkAlignProducts.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase">Added Products:</p>
                    {linkAlignProducts.map((product, index) => (
                      <div key={index} className="flex items-center justify-between bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2">
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-indigo-900">{product.package}</p>
                          <p className="text-[10px] text-indigo-600">
                            {product.arc ? product.arc : `Teeth: ${product.teeth.sort((a,b) => a-b).join(', ')}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setLinkAlignProducts(linkAlignProducts.filter((_, i) => i !== index));
                          }}
                          className="text-indigo-400 hover:text-indigo-600 ml-2"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                <button
                  type="button"
                  onClick={() => setIsLinkAlignProductOpen((prev) => !prev)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-indigo-600"
                >
                  New
                </button>
                {isLinkAlignProductOpen && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white text-sm shadow-sm">
                    {['Standard Packages', 'Premium Packages', 'Refinement Set', 'Retainer Only'].map((pkg) => (
                      <button
                        key={pkg}
                        type="button"
                        onClick={() => handleLinkAlignPackageSelect(pkg)}
                        className={`w-full px-4 py-3 text-left border-b border-slate-100 last:border-b-0 ${
                          linkAlignPackage === pkg
                            ? 'bg-indigo-50 text-indigo-700 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {pkg}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                  <span>Teeth Preview (Adult)</span>
                </div>
                
                <div className="rounded-xl bg-slate-50 p-3 min-h-[400px] flex items-center justify-center relative">
                  <LinkAlignTeethPreview
                    selectedTeeth={linkAlignTeeth}
                    onToggleTeeth={handleToggleLinkAlignTeeth}
                    dentition="adult"
                    interactive={Boolean(linkAlignPackage)}
                  />
                  
                  {/* Selection Buttons - Positioned in the middle of each arch */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {/* Maxilla button - upper area */}
                    <button
                      type="button"
                      onClick={() => {
                        // Select all upper teeth (11-18, 21-28)
                        const maxillaTeeth = [11,12,13,14,15,16,17,18,21,22,23,24,25,26,27,28];
                        setLinkAlignTeeth(maxillaTeeth);
                        setLinkAlignArc('Maxilla');
                      }}
                      disabled={!linkAlignPackage}
                      className={`absolute top-1/3 w-24 py-2 rounded-lg text-xs font-bold transition-colors pointer-events-auto ${
                        !linkAlignPackage
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : linkAlignArc === 'Maxilla'
                          ? 'bg-indigo-600 border-2 border-indigo-600 text-white'
                          : 'bg-white border-2 border-indigo-300 text-indigo-600 hover:bg-indigo-50'
                      }`}
                    >
                      Maxilla
                    </button>
                    
                    {/* Mandible button - lower area */}
                    <button
                      type="button"
                      onClick={() => {
                        // Select all lower teeth (31-38, 41-48)
                        const mandibleTeeth = [31,32,33,34,35,36,37,38,41,42,43,44,45,46,47,48];
                        setLinkAlignTeeth(mandibleTeeth);
                        setLinkAlignArc('Mandible');
                      }}
                      disabled={!linkAlignPackage}
                      className={`absolute bottom-1/3 w-24 py-2 rounded-lg text-xs font-bold transition-colors pointer-events-auto ${
                        !linkAlignPackage
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : linkAlignArc === 'Mandible'
                          ? 'bg-indigo-600 border-2 border-indigo-600 text-white'
                          : 'bg-white border-2 border-indigo-300 text-indigo-600 hover:bg-indigo-50'
                      }`}
                    >
                      Mandible
                    </button>
                  </div>
                  
                  {/* Clear button in top right corner */}
                  {linkAlignPackage && linkAlignTeeth.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setLinkAlignTeeth([]);
                        setLinkAlignArc(null);
                      }}
                      className="absolute top-2 right-2 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
              <p className="text-[11px] text-slate-400">
                {linkAlignPackage ? `Selected: ${linkAlignPackage} (${linkAlignTeeth.length} teeth)` : 'Please select a package and teeth.'}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!linkAlignPackage || linkAlignTeeth.length === 0) return;
                    // Add to list of products
                    setLinkAlignProducts([...linkAlignProducts, { 
                      package: linkAlignPackage, 
                      teeth: linkAlignTeeth,
                      arc: linkAlignArc || undefined
                    }]);
                    // Reset for next entry
                    setLinkAlignPackage(null);
                    setLinkAlignTeeth([]);
                    setLinkAlignArc(null);
                    setIsLinkAlignProductOpen(false);
                  }}
                  disabled={!linkAlignPackage || linkAlignTeeth.length === 0}
                  className={`rounded-lg px-5 py-2 text-xs font-semibold ${
                    linkAlignPackage && linkAlignTeeth.length > 0
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (linkAlignProducts.length === 0) return;
                    setIsLinkAlignModalOpen(false);
                  }}
                  disabled={linkAlignProducts.length === 0}
                  className={`rounded-lg px-5 py-2 text-xs font-semibold ${
                    linkAlignProducts.length > 0
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer - Dentist and Patient Info (visible on step 3) */}
      {step === 3 && (
        <div className="px-8 py-4 border-t border-slate-100 bg-white shrink-0">
          <div className="grid grid-cols-2 gap-4 p-6 bg-slate-100 border border-slate-200 rounded-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-300 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl">🦷</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Dentist</p>
                <p className="text-sm font-bold text-slate-800">{assignedDentist?.name || '-'}</p>
                <p className="text-xs text-slate-500">{assignedDentist?.email || '-'}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Patient</p>
              <p className="text-sm font-bold text-slate-800">{patientName || '-'}</p>
              <p className="text-xs text-slate-500">{patientGender || '-'}</p>
            </div>
          </div>
        </div>
      )}

      {!isConfirmationVisible && (
        <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 shrink-0">
          {step === 3 && showValidationError && !canProceed && (
            <div className="mb-3 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 font-medium">
                Required field is missing. Please check the options of the product.
              </p>
            </div>
          )}
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${
                step === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'
              }`}
            >
              <ChevronLeft size={20} />
              Previous
            </button>
            
            {step < 4 ? (
              <button 
                onClick={() => {
                  if (step === 3 && !canProceed) {
                    setShowValidationError(true);
                  } else {
                    setShowValidationError(false);
                    setStep(step + 1);
                  }
                }}
                disabled={!canProceed}
                className={`flex items-center gap-2 px-8 py-2.5 rounded-xl font-bold transition-all shadow-lg ${
                  canProceed
                    ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-200'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                }`}
              >
                Next Step
                <ChevronRight size={20} />
              </button>
            ) : (
              <button 
                onClick={handleConfirm}
                className="flex items-center gap-2 px-10 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
              >
                Confirm Order
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const LinkAlignTeethPreview: React.FC<{
  selectedTeeth: number[];
  onToggleTeeth: (tooth: number) => void;
  dentition: 'adult' | 'primary';
  interactive: boolean;
}> = ({ selectedTeeth, onToggleTeeth, dentition, interactive }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const permanentTeeth = useMemo(
    () => {
      const teeth: number[] = [];
      // Quadrant 1: 11-18, Quadrant 2: 21-28, Quadrant 3: 31-38, Quadrant 4: 41-48
      for (let quadrant = 1; quadrant <= 4; quadrant++) {
        for (let tooth = 1; tooth <= 8; tooth++) {
          teeth.push(quadrant * 10 + tooth);
        }
      }
      return new Set(teeth);
    },
    []
  );

  useEffect(() => {
    let isMounted = true;
    const listeners: Array<() => void> = [];

    const loadSvg = async () => {
      const res = await fetch('/assets/dental-arches.svg');
      const svgText = await res.text();
      if (!isMounted || !containerRef.current) return;
      containerRef.current.innerHTML = svgText;

      const svg = containerRef.current.querySelector('svg');
      if (!svg) return;
      
      // Apply opacity to SVG container IMMEDIATELY to prevent flicker
      svg.style.opacity = interactive ? '1' : '0.15';
      svg.style.transition = 'opacity 0.2s ease';
      
      // Center and scale the SVG
      svg.style.display = 'block';
      svg.style.margin = '0 auto';
      svg.style.maxWidth = '100%';
      svg.style.height = 'auto';
      svg.style.transform = 'scale(1.3)';
      svg.style.transformOrigin = 'center';

      // Remove ALL existing text elements
      svg.querySelectorAll('text').forEach((text) => {
        text.remove();
      });

      // Get ALL elements with tooth classes
      const allElements = Array.from(svg.querySelectorAll('[class*="tooth-"]'));
      const adultTeethElements = new Map<number, SVGElement>();
      const toothBounds = new Map<number, { x: number; y: number; width: number; height: number }>();
      
      allElements.forEach((el) => {
        const element = el as SVGElement;
        const classList = Array.from(element.classList);
        
        // Find tooth number from any class like "tooth-17" or "tooth-17-parent"
        let toothNumber: number | null = null;
        for (const cls of classList) {
          const match = cls.match(/^tooth-(\d+)/);
          if (match) {
            toothNumber = parseInt(match[1], 10);
            break;
          }
        }
        
        if (!toothNumber) {
          element.remove();
          return;
        }
        
        // Keep only adult teeth elements
        if (permanentTeeth.has(toothNumber)) {
          // Show the tooth shapes with default styling - lighter stroke
          element.style.fill = 'none';
          element.style.stroke = '#e2e8f0'; // slate-200 - lighter grey
          element.style.strokeWidth = '1';
          element.style.transition = 'fill 0.2s ease, stroke 0.2s ease';
          element.style.pointerEvents = 'none';
          
          // Only use parent element for bounding box calculation (like original)
          const isParent = classList.some(cls => cls.includes('-parent'));
          if (isParent) {
            const bbox = (element as SVGGraphicsElement).getBBox();
            toothBounds.set(toothNumber, { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height });
            
            // Store parent element for creating hit boxes
            if (!adultTeethElements.has(toothNumber)) {
              adultTeethElements.set(toothNumber, element);
            }
          }
        } else {
          // Remove baby teeth
          element.remove();
        }
      });
      
      // Create new text elements centered inside each tooth
      toothBounds.forEach((bounds, toothNumber) => {
        const centerX = bounds.x + bounds.width / 2;
        const centerY = bounds.y + bounds.height / 2;
        
        const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textElement.setAttribute('x', centerX.toString());
        textElement.setAttribute('y', centerY.toString());
        textElement.setAttribute('text-anchor', 'middle');
        textElement.setAttribute('dominant-baseline', 'middle');
        textElement.setAttribute('data-label', 'tooth-number');
        textElement.setAttribute('data-tooth', toothNumber.toString());
        textElement.style.fill = '#64748b'; // slate-500
        textElement.style.fontSize = '11px';
        textElement.style.fontWeight = '600';
        textElement.style.pointerEvents = 'none';
        textElement.style.userSelect = 'none';
        textElement.textContent = toothNumber.toString();
        
        svg.appendChild(textElement);
      });
      
      // Add Maxilla and Mandible labels in the center
      // Labels removed - using buttons instead
      
      // Create larger invisible hit boxes for better clicking
      if (interactive) {
        adultTeethElements.forEach((element, toothNumber) => {
          // Get ALL elements for this tooth to calculate proper bounding box
          const allToothElements: SVGGraphicsElement[] = [];
          allElements.forEach((el) => {
            const classList = Array.from(el.classList);
            const hasMatch = classList.some((cls) => {
              const match = cls.match(/^tooth-(\d+)/);
              return match && parseInt(match[1], 10) === toothNumber;
            });
            if (hasMatch && permanentTeeth.has(toothNumber)) {
              allToothElements.push(el as SVGGraphicsElement);
            }
          });
          
          // Calculate combined bounding box for all tooth elements
          // First, get all bboxes to filter out outliers
          const bboxes = allToothElements.map(el => el.getBBox());
          
          // Calculate median center to identify outliers
          const centersX = bboxes.map(b => b.x + b.width / 2);
          const centersY = bboxes.map(b => b.y + b.height / 2);
          centersX.sort((a, b) => a - b);
          centersY.sort((a, b) => a - b);
          const medianX = centersX[Math.floor(centersX.length / 2)];
          const medianY = centersY[Math.floor(centersY.length / 2)];
          
          // Filter out elements that are too far from the median (outliers)
          const filteredBboxes = bboxes.filter((bbox, idx) => {
            const centerX = bbox.x + bbox.width / 2;
            const centerY = bbox.y + bbox.height / 2;
            const distanceX = Math.abs(centerX - medianX);
            const distanceY = Math.abs(centerY - medianY);
            // If element is more than 50 units away from median, it's an outlier
            const isOutlier = distanceX > 50 || distanceY > 50;
            if (isOutlier) {
              console.log(`⚠️ Filtering outlier element for tooth ${toothNumber}:`, {
                center: { x: centerX.toFixed(2), y: centerY.toFixed(2) },
                median: { x: medianX.toFixed(2), y: medianY.toFixed(2) },
                distance: { x: distanceX.toFixed(2), y: distanceY.toFixed(2) }
              });
            }
            return !isOutlier;
          });
          
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          filteredBboxes.forEach((bbox) => {
            minX = Math.min(minX, bbox.x);
            minY = Math.min(minY, bbox.y);
            maxX = Math.max(maxX, bbox.x + bbox.width);
            maxY = Math.max(maxY, bbox.y + bbox.height);
          });
          
          console.log(`📦 Creating hitbox for tooth ${toothNumber}:`, {
            totalElements: allToothElements.length,
            filteredElements: filteredBboxes.length,
            bbox: { x: minX.toFixed(2), y: minY.toFixed(2), width: (maxX - minX).toFixed(2), height: (maxY - minY).toFixed(2) }
          });
          
          // Create a larger clickable area (padding around tooth)
          const padding = 5;
          const hitBox = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          hitBox.setAttribute('x', `${minX - padding}`);
          hitBox.setAttribute('y', `${minY - padding}`);
          hitBox.setAttribute('width', `${maxX - minX + padding * 2}`);
          hitBox.setAttribute('height', `${maxY - minY + padding * 2}`);
          hitBox.setAttribute('fill', 'transparent');
          hitBox.setAttribute('data-tooth', String(toothNumber));
          hitBox.style.cursor = 'pointer';
          
          const clickHandler = (event: Event) => {
            event.preventDefault();
            event.stopPropagation();
            console.log(`🖱️ CLICKED tooth ${toothNumber}`);
            onToggleTeeth(toothNumber);
          };
          
          const hoverInHandler = () => {
            console.log(`🔵 HOVER IN tooth ${toothNumber}`);
            // Apply hover effect to all elements of this tooth using more specific selectors
            const toothElements: SVGElement[] = [];
            const selectors = [
              `.tooth-${toothNumber}`,
              `[class~="tooth-${toothNumber}"]`,
              `[class*="tooth-${toothNumber}-"]`,
              `[class*="-tooth-${toothNumber}"]`
            ];
            
            selectors.forEach(selector => {
              const elements = containerRef.current?.querySelectorAll(selector);
              if (elements) {
                elements.forEach(el => {
                  // Double-check this is actually the right tooth number
                  const classList = Array.from(el.classList);
                  const hasMatch = classList.some((cls) => {
                    const match = cls.match(/tooth-(\d+)/);
                    return match && parseInt(match[1], 10) === toothNumber;
                  });
                  if (hasMatch && !toothElements.includes(el as SVGElement)) {
                    toothElements.push(el as SVGElement);
                  }
                });
              }
            });
            
            console.log(`   Found ${toothElements.length} elements for tooth ${toothNumber}:`, 
              toothElements.map(el => el.classList.toString()));
            
            const isSelected = selectedTeeth.includes(toothNumber);
            if (!isSelected) {
              toothElements.forEach((elem) => {
                // Only fill and highlight the parent element, keep inner details unchanged for readability
                const isParent = Array.from(elem.classList).some(cls => cls.includes('-parent'));
                if (isParent) {
                  elem.style.fill = '#f1f5f9';
                  elem.style.stroke = '#4338ca'; // Indigo hover stroke
                  elem.style.strokeWidth = '2';
                }
              });
            }
          };
          
          const hoverOutHandler = () => {
            console.log(`🔴 HOVER OUT tooth ${toothNumber}`);
            // Reset to normal/selected state
            const toothElements: SVGElement[] = [];
            const selectors = [
              `.tooth-${toothNumber}`,
              `[class~="tooth-${toothNumber}"]`,
              `[class*="tooth-${toothNumber}-"]`,
              `[class*="-tooth-${toothNumber}"]`
            ];
            
            selectors.forEach(selector => {
              const elements = containerRef.current?.querySelectorAll(selector);
              if (elements) {
                elements.forEach(el => {
                  // Double-check this is actually the right tooth number
                  const classList = Array.from(el.classList);
                  const hasMatch = classList.some((cls) => {
                    const match = cls.match(/tooth-(\d+)/);
                    return match && parseInt(match[1], 10) === toothNumber;
                  });
                  if (hasMatch && !toothElements.includes(el as SVGElement)) {
                    toothElements.push(el as SVGElement);
                  }
                });
              }
            });
            
            console.log(`   Resetting ${toothElements.length} elements for tooth ${toothNumber}`);
            
            const isSelected = selectedTeeth.includes(toothNumber);
            toothElements.forEach((elem) => {
              // Only fill and highlight the parent element, keep inner details unchanged for readability
              const isParent = Array.from(elem.classList).some(cls => cls.includes('-parent'));
              if (isParent) {
                elem.style.fill = isSelected ? '#e0e7ff' : 'none';
                elem.style.stroke = isSelected ? '#4338ca' : '#e2e8f0';
                elem.style.strokeWidth = isSelected ? '2' : '1';
              } else {
                // Keep inner lines subtle and unchanged
                elem.style.fill = 'none';
                elem.style.stroke = '#e2e8f0';
                elem.style.strokeWidth = '1';
              }
            });
          };
          
          hitBox.addEventListener('click', clickHandler);
          hitBox.addEventListener('touchstart', clickHandler);
          hitBox.addEventListener('mouseenter', hoverInHandler);
          hitBox.addEventListener('mouseleave', hoverOutHandler);
          
          listeners.push(() => {
            hitBox.removeEventListener('click', clickHandler);
            hitBox.removeEventListener('touchstart', clickHandler);
            hitBox.removeEventListener('mouseenter', hoverInHandler);
            hitBox.removeEventListener('mouseleave', hoverOutHandler);
          });
          
          svg?.appendChild(hitBox);
        });
      }
      
      applySelectionStyles();
    };
    
    const applySelectionStyles = () => {
      if (!containerRef.current) return;
      const selectedSet = new Set(selectedTeeth);
      const elements = Array.from(containerRef.current.querySelectorAll('[class*="tooth-"]'));
      
      elements.forEach((el) => {
        const element = el as SVGElement;
        const classList = Array.from(element.classList);
        
        // Find tooth number from any class like "tooth-17" or "tooth-17-parent"
        let toothNumber: number | null = null;
        for (const cls of classList) {
          const match = cls.match(/^tooth-(\d+)/);
          if (match) {
            toothNumber = parseInt(match[1], 10);
            break;
          }
        }
        
        if (!toothNumber || !permanentTeeth.has(toothNumber)) return;
        
        const isSelected = selectedSet.has(toothNumber);
        // Only fill and highlight the parent element, keep inner details unchanged for readability
        const isParent = classList.some(cls => cls.includes('-parent'));
        if (isParent) {
          element.style.fill = isSelected ? '#e0e7ff' : 'none';
          element.style.stroke = isSelected ? '#4338ca' : '#e2e8f0';
          element.style.strokeWidth = isSelected ? '2' : '1';
        } else {
          // Keep inner lines subtle and unchanged
          element.style.fill = 'none';
          element.style.stroke = '#e2e8f0';
          element.style.strokeWidth = '1';
        }
      });
    };

    loadSvg();

    return () => {
      isMounted = false;
      listeners.forEach((off) => off());
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [onToggleTeeth, dentition, permanentTeeth, interactive]);

  useEffect(() => {
    if (!containerRef.current) return;
    const svg = containerRef.current.querySelector('svg');
    if (!svg) return;
    
    // Ensure SVG opacity is maintained during selection updates
    svg.style.opacity = interactive ? '1' : '0.15';
    
    const selectedSet = new Set(selectedTeeth);
    
    // Update tooth shapes
    const elements = Array.from(containerRef.current.querySelectorAll('[class*="tooth-"]'));
    elements.forEach((el) => {
      const element = el as SVGElement;
      const classList = Array.from(element.classList);
      
      // Find tooth number from any class like "tooth-17" or "tooth-17-parent"
      let toothNumber: number | null = null;
      for (const cls of classList) {
        const match = cls.match(/^tooth-(\d+)/);
        if (match) {
          toothNumber = parseInt(match[1], 10);
          break;
        }
      }
      
      if (!toothNumber || !permanentTeeth.has(toothNumber)) return;
      
      const isSelected = selectedSet.has(toothNumber);
      // Only fill the parent element, keep inner details unfilled for readability
      const isParent = classList.some(cls => cls.includes('-parent'));
      element.style.fill = (isSelected && isParent) ? '#e0e7ff' : 'none';
      element.style.stroke = isSelected ? '#4338ca' : '#0f172a';
      element.style.strokeWidth = isSelected ? '2' : '1';
    });
    
    // Update number labels
    svg.querySelectorAll('text[data-label="tooth-number"]').forEach((text) => {
      const num = parseInt(text.textContent || '0', 10);
      const isSelected = selectedSet.has(num);
      text.setAttribute('fill', isSelected ? '#4338ca' : '#64748b');
    });
  }, [selectedTeeth, permanentTeeth]);

  return (
    <div ref={containerRef} className="w-full flex items-center justify-center" style={{ minHeight: '400px' }}>
      {/* SVG will be loaded here */}
    </div>
  );
};
