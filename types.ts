
export enum OrderStatus {
  DRAFT = 'Draft',
  NEW = 'New',
  LAB_PROCESSING = 'Lab Processing',
  LAB_SHIPPED = 'Lab Shipped',
  PENDING_APPROVAL = 'Pending Approval',
  DELAYED = 'Delayed',
  URGENT = 'Urgent',
  CANCELLED = 'Cancelled'
}

export interface Patient {
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  birthDate: string;
  memo?: string;
}

export interface Dentist {
  office: string;
  name: string;
  email: string;
}

export type DentalArc = 'Maxilla' | 'Mandible';

export interface LinkAlignProductSelection {
  package: string;
  teeth: number[];
  arc?: DentalArc;
}

export interface OrderDetails {
  linkAlignProducts?: LinkAlignProductSelection[];
  selectedPackage?: string;
  diagnosisMethod?: string;
  midlineChange?: string;
  retainerQuantity?: string;
  turnaroundDate?: string;
  impressionType?: 'Physical Impression' | 'Digital Impression';
  physicalImpressionDelivery?: "DentLink's delivery service" | "Clinic's own delivery service";
  hasDentalPhotos?: 'Yes' | 'No';
  orderComment?: string;
  shippingAddress?: string;
  shippingZipCode?: string;
  arcPreference?: DentalArc;
}

export interface Order {
  id: string;
  orderNumber: string;
  patient: Patient;
  dentist: Dentist;
  status: OrderStatus;
  product: string;
  category: string;
  updateDate: string;
  teeth: number[];
  channel?: string;
  price?: number;
  progressEndDate?: string;
  shippingNumber?: string;
  details?: OrderDetails;
}

export type ViewType =
  | 'DASHBOARD'
  | 'NOTIFICATIONS'
  | 'ORDER_LIST'
  | 'ORDER_BOARD'
  | 'PLACE_ORDER'
  | 'SHIPPING'
  | 'SETTLEMENT'
  | 'SUPPORT';

export type NotificationCategory = 'LinkTalk' | 'Order' | 'Payment' | 'User' | 'Promotion';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  statusTag?: string;
}
