import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export interface NavItemConfig {
  to: string;
  label: string;
  icon: string;
  key: string;
}

export interface TrustItemConfig {
  icon: string;
  title: string;
  desc: string;
}

export interface HeroStatConfig {
  value: number;
  suffix?: string;
  unit?: string;
  label: string;
}

export interface HeroSlideConfig {
  id: string;
  badgeTag: string;
  badgeText: string;
  badgeLink: string;
  headlineStart: string;
  headlineAccent: string;
  headlinePrefix: string;
  headlineProduct: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  cameraImage: string;
  cameraAltImage?: string;
  cameraSpecLine: string;
  cameraTitle: string;
  priceLabel: string;
  priceValue: number;
  giftImage: string;
  giftLabel: string;
  giftTitle: string;
  fpsLabel: string;
  fpsValue: number;
  fpsUnit: string;
  bgColor?: string;
  glowColor1?: string;
  glowColor2?: string;
  cardPositions?: {
    price?: { x: number; y: number };
    gift?: { x: number; y: number };
    fps?: { x: number; y: number };
  };
  visibleCards?: {
    price?: boolean;
    gift?: boolean;
    fps?: boolean;
  };
  cardScales?: {
    price?: number;
    gift?: number;
    fps?: number;
  };
}

export interface HeroConfig {
  badgeTag: string;
  badgeText: string;
  badgeLink: string;
  headlineStart: string;
  headlineAccent: string;
  headlinePrefix: string;
  headlineProduct: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  socialProofCount: string;
  socialProofRating: number;
  socialProofText: string;
  cameraImage: string;
  cameraAltImage: string;
  cameraSpecLine: string;
  cameraTitle: string;
  priceLabel: string;
  priceValue: number;
  giftImage: string;
  giftLabel: string;
  giftTitle: string;
  fpsLabel: string;
  fpsValue: number;
  fpsUnit: string;
  stats: HeroStatConfig[];
  bgColor?: string;
  glowColor1?: string;
  glowColor2?: string;
  cardPositions?: {
    price?: { x: number; y: number };
    gift?: { x: number; y: number };
    fps?: { x: number; y: number };
  };
  visibleCards?: {
    price?: boolean;
    gift?: boolean;
    fps?: boolean;
  };
  cardScales?: {
    price?: number;
    gift?: number;
    fps?: number;
  };
  slides?: HeroSlideConfig[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  heroSize?: number;
}

export interface SpotlightConfig {
  enabled?: boolean;
  showFeatured?: boolean;
  showBundles?: boolean;
  showWeeklyOffer?: boolean;
  featuredProductId: string;
  featuredBadge: string;
  featuredTitle: string;
  featuredDesc: string;
  featuredPrice: number;
  featuredImage: string;
  featuredCta: string;
  featuredBgColor?: string;
  featuredTextColor?: string;
  featuredAccentColor?: string;
  featuredCtaBg?: string;
  bundlesBadge: string;
  bundlesTitle: string;
  bundlesDesc: string;
  bundlesCta: string;
  bundlesLink: string;
  bundlesIcon?: string;
  bundlesBgFrom?: string;
  bundlesBgTo?: string;
  bundlesTextColor?: string;
  weeklyOfferBadge: string;
  weeklyOfferTitle: string;
  weeklyOfferEndsAt: string;
  weeklyOfferLink?: string;
  weeklyOfferBgColor?: string;
  weeklyOfferAccentColor?: string;
  weeklyOfferBadgeColor?: string;
  weeklyOfferTextColor?: string;
}

export interface DeliveryInfoItem {
  icon: string;
  title: string;
  desc: string;
}

export interface DeliveryAreaConfig {
  id: string;
  name: string;
  lat: number;
  lng: number;
  subAreas: string[];
  enabled: boolean;
}

export interface DeliveryZoneConfig {
  id: string;
  name: string;
  fee: number;
  estimatedTime: string;
  enabled: boolean;
  areas: string[];
}

export interface DeliverySettingsConfig {
  enabled: boolean;
  freeShippingThreshold: number;
  pickupEnabled: boolean;
  pickupLabel: string;
  note: string;
  areas?: DeliveryAreaConfig[];
  zones: DeliveryZoneConfig[];
}

export interface FooterCategoryLink {
  label: string;
  categoryKey: string;
}

@Entity('store_config')
export class StoreConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 'الأهرام' })
  storeName: string;

  @Column({ default: 'AL AHRAM STORE' })
  storeNameEn: string;

  @Column({ default: 'الأهرام لمستلزمات التصوير والموبايل' })
  fullName: string;

  @Column({ type: 'varchar', nullable: true })
  fullNameEn: string | null;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionEn: string | null;

  @Column({ default: '0568234539' })
  phone: string;

  @Column({ default: '+972 56-823-4539 · +972 59-937-2826' })
  phonesDisplay: string;

  @Column({ default: 'https://wa.me/972568234539' })
  wa: string;

  @Column({ default: '/assets/logo.jpg' })
  logo: string;

  @Column({ default: 'توصيل سريع لجميع مناطق الضفة الغربية والقدس خلال 24-48 ساعة' })
  announcementText: string;

  @Column({ type: 'varchar', nullable: true })
  announcementTextEn: string | null;

  @Column({ default: 'معرض الخليل — واد الهرية' })
  showroomShort: string;

  @Column({ type: 'varchar', nullable: true })
  showroomShortEn: string | null;

  @Column({ default: 'الخليل — واد الهرية — مصنع نيروخ — مقابل مسجد صحابة رسول الله' })
  address: string;

  @Column({ type: 'varchar', nullable: true })
  addressEn: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  paymentMethods: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  nav: NavItemConfig[];

  @Column({ type: 'jsonb', default: () => "'{}'" })
  hero: HeroConfig;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  spotlight: SpotlightConfig;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  homeTabs: Array<{ key: string; label: string }>;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  trustItems: TrustItemConfig[];

  @Column({ type: 'jsonb', default: () => "'{}'" })
  ctaBanner: {
    title: string;
    desc: string;
    buttonText: string;
  };

  @Column({ type: 'jsonb', default: () => "'[]'" })
  deliveryInfo: DeliveryInfoItem[];

  @Column({ type: 'jsonb', default: () => "'{}'" })
  deliverySettings: DeliverySettingsConfig;

  @Column({ type: 'text', default: '' })
  defaultShippingText: string;

  @Column({ type: 'text', nullable: true })
  defaultShippingTextEn: string | null;

  @Column({ type: 'text', default: '' })
  defaultWarrantyText: string;

  @Column({ type: 'text', nullable: true })
  defaultWarrantyTextEn: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  footerCategories: FooterCategoryLink[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  footerServiceLinks: string[];

  @Column({ default: '© 2026 Moon Media. جميع الحقوق محفوظة.' })
  copyrightText: string;

  @Column({ type: 'varchar', nullable: true })
  copyrightTextEn: string | null;

  @UpdateDateColumn()
  updatedAt: Date;
}
