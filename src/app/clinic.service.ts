import { Injectable, signal, computed } from '@angular/core';

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  title: string;
  rating: number;
  reviews: number;
  fee: number;
  nextSlot: string;
  initials: string;
  tint: string;
}

export interface Booking {
  id: string;
  code: string;
  doctorId: number;
  doctorName: string;
  specialty: string;
  date: string;
  dateLabel: string;
  time: string;
  name: string;
  phone: string;
  notes: string;
  fee: number;
  createdAt: number;
  status: 'confirmed' | 'cancelled';
}

export interface DayOption {
  iso: string;
  dayName: string;
  dayNum: string;
  month: string;
  full: string;
}

export type SlotState = 'free' | 'past' | 'booked';

const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const SLOTS = ['10:00 ص', '10:30 ص', '11:00 ص', '11:30 ص', '12:00 م', '12:30 م', '1:00 م', '2:00 م', '2:30 م', '3:00 م', '4:00 م', '4:30 م', '5:00 م', '5:30 م', '6:00 م', '6:30 م', '7:00 م'];

function slotToMinutes(label: string): number {
  const m = /^(\d{1,2}):(\d{2})\s*([صم])$/.exec(label.trim());
  if (!m) return NaN;
  let hours = Number(m[1]) % 12;
  if (m[3] === 'م') hours += 12;
  return hours * 60 + Number(m[2]);
}

const SLOT_MINUTES = SLOTS.map(slotToMinutes);

const DOCTORS: Doctor[] = [
  { id: 1, name: 'د. سارة عبد الرحمن', specialty: 'أسنان', title: 'استشاري تجميل وتقويم الأسنان', rating: 4.9, reviews: 312, fee: 350, nextSlot: 'النهاردة ٦:٣٠ م', initials: 'س ع', tint: 'from-teal-500 to-emerald-500' },
  { id: 2, name: 'د. كريم الشاذلي', specialty: 'جلدية', title: 'أخصائي جلدية وتجميل بالليزر', rating: 4.8, reviews: 198, fee: 300, nextSlot: 'بكرة ١١:٠٠ ص', initials: 'ك ش', tint: 'from-sky-500 to-cyan-500' },
  { id: 3, name: 'د. منى فتحي', specialty: 'أطفال', title: 'استشاري طب الأطفال وحديثي الولادة', rating: 5.0, reviews: 421, fee: 250, nextSlot: 'النهاردة ٤:٠٠ م', initials: 'م ف', tint: 'from-rose-400 to-orange-400' },
  { id: 4, name: 'د. أحمد سليم', specialty: 'باطنة', title: 'أخصائي باطنة وقلب', rating: 4.7, reviews: 156, fee: 280, nextSlot: 'بكرة ١٠:٣٠ ص', initials: 'أ س', tint: 'from-indigo-500 to-violet-500' },
  { id: 5, name: 'د. هبة منصور', specialty: 'عيون', title: 'أخصائية طب وجراحة العيون', rating: 4.9, reviews: 233, fee: 320, nextSlot: 'النهاردة ٧:٠٠ م', initials: 'ه م', tint: 'from-amber-500 to-yellow-500' },
  { id: 6, name: 'د. ياسمين حاتم', specialty: 'نساء وتوليد', title: 'استشاري نساء وتوليد', rating: 4.8, reviews: 289, fee: 400, nextSlot: 'بكرة ٢:٠٠ م', initials: 'ي ح', tint: 'from-fuchsia-500 to-pink-500' },
  { id: 7, name: 'د. طارق عبده', specialty: 'عظام', title: 'استشاري جراحة العظام والمفاصل', rating: 4.6, reviews: 142, fee: 350, nextSlot: 'النهاردة ٥:٣٠ م', initials: 'ط ع', tint: 'from-slate-500 to-slate-700' },
  { id: 8, name: 'د. ندى فؤاد', specialty: 'أسنان', title: 'أخصائية طب أسنان عام', rating: 4.7, reviews: 167, fee: 250, nextSlot: 'بكرة ١٢:٠٠ م', initials: 'ن ف', tint: 'from-emerald-500 to-lime-500' }
];

const SPECIALTIES = [
  { name: 'أسنان', icon: 'tooth' },
  { name: 'جلدية', icon: 'sparkle' },
  { name: 'أطفال', icon: 'baby' },
  { name: 'باطنة', icon: 'heart' },
  { name: 'عيون', icon: 'eye' },
  { name: 'نساء وتوليد', icon: 'flower' },
  { name: 'عظام', icon: 'bone' },
  { name: 'تحاليل', icon: 'flask' }
];

@Injectable({ providedIn: 'root' })
export class ClinicService {
  readonly doctors = signal<Doctor[]>(DOCTORS);
  readonly specialties = SPECIALTIES;
  readonly bookings = signal<Booking[]>([]);
  readonly theme = signal<'light' | 'dark'>('light');

  readonly bookingOpen = signal(false);
  readonly step = signal(1);
  readonly selectedDoctorId = signal<number | null>(null);
  readonly selectedDate = signal<string | null>(null);
  readonly selectedTime = signal<string | null>(null);
  readonly patientName = signal('');
  readonly patientPhone = signal('');
  readonly patientNotes = signal('');
  readonly lastBooking = signal<Booking | null>(null);
  readonly specialtyFilter = signal<string>('الكل');

  readonly selectedDoctor = computed(() => this.doctors().find((d) => d.id === this.selectedDoctorId()) ?? null);

  readonly days = computed<DayOption[]>(() => {
    const out: DayOption[] = [];
    const base = new Date();
    for (let i = 0; i < 10; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      out.push({
        iso,
        dayName: i === 0 ? 'النهاردة' : i === 1 ? 'بكرة' : DAY_NAMES[d.getDay()],
        dayNum: String(d.getDate()),
        month: MONTHS[d.getMonth()],
        full: `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`
      });
    }
    return out;
  });

  readonly slots = SLOTS;

  readonly filteredDoctors = computed(() => {
    const f = this.specialtyFilter();
    return f === 'الكل' ? this.doctors() : this.doctors().filter((d) => d.specialty === f);
  });

  /** حجوزات لسه جاية (مؤكدة وميعادها مجاش). */
  readonly upcoming = computed(() =>
    this.bookings()
      .filter((b) => b.status === 'confirmed' && !this.isBookingPast(b))
      .sort((a, b) => this.bookingStart(a) - this.bookingStart(b))
  );

  /** حجوزات ميعادها عدّى. */
  readonly pastBookings = computed(() =>
    this.bookings()
      .filter((b) => b.status === 'confirmed' && this.isBookingPast(b))
      .sort((a, b) => this.bookingStart(b) - this.bookingStart(a))
  );

  constructor() {
    try {
      const raw = localStorage.getItem('noor-bookings');
      if (raw) this.bookings.set(JSON.parse(raw) as Booking[]);
      const t = localStorage.getItem('noor-theme');
      this.theme.set(t === 'dark' ? 'dark' : 'light');
    } catch {
      /* storage unavailable */
    }
    this.applyTheme(this.theme());
  }

  toggleTheme(): void {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    this.applyTheme(next);
    try {
      localStorage.setItem('noor-theme', next);
    } catch {
      /* ignore */
    }
  }

  private applyTheme(t: 'light' | 'dark'): void {
    const root = document.documentElement;
    root.classList.toggle('dark', t === 'dark');
    root.classList.toggle('light', t === 'light');
  }

  private todayIso(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  /** الميعاد اللي وقته عدّى (أو اليوم نفسه عدّى) مش متاح. */
  isSlotPast(dateIso: string, slotIndex: number): boolean {
    if (!dateIso) return false;
    const minutes = SLOT_MINUTES[slotIndex];
    if (Number.isNaN(minutes)) return false;
    const today = this.todayIso();
    if (dateIso < today) return true;
    if (dateIso > today) return false;
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes() >= minutes;
  }

  /** الميعاد محجوز فعلًا لنفس الدكتور (الحجز الملغي بيفتح الميعاد تاني). */
  isSlotBooked(doctorId: number, dateIso: string, slotIndex: number): boolean {
    if (!dateIso || !doctorId) return false;
    const time = SLOTS[slotIndex];
    if (!time) return false;
    return this.bookings().some(
      (b) => b.status === 'confirmed' && b.doctorId === doctorId && b.date === dateIso && b.time === time
    );
  }

  slotState(doctorId: number, dateIso: string, slotIndex: number): SlotState {
    if (!dateIso) return 'free';
    if (this.isSlotPast(dateIso, slotIndex)) return 'past';
    if (this.isSlotBooked(doctorId, dateIso, slotIndex)) return 'booked';
    const seed = doctorId * 13 + slotIndex * 7 + dateIso.slice(-2).charCodeAt(0);
    return seed % 5 === 0 || seed % 11 === 0 ? 'booked' : 'free';
  }

  private firstBookableDay(doctorId: number | null): string {
    const days = this.days();
    if (doctorId === null) return days[0].iso;
    for (const day of days) {
      for (let i = 0; i < SLOTS.length; i++) {
        if (this.slotState(doctorId, day.iso, i) === 'free') return day.iso;
      }
    }
    return days[0].iso;
  }

  private bookingStart(b: Booking): number {
    const [y, m, d] = b.date.split('-').map(Number);
    const minutes = slotToMinutes(b.time);
    if (!y || !m || !d || Number.isNaN(minutes)) return 0;
    return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60).getTime();
  }

  isBookingPast(b: Booking): boolean {
    const start = this.bookingStart(b);
    return start > 0 && start <= Date.now();
  }

  openBooking(doctor?: Doctor): void {
    this.lastBooking.set(null);
    this.selectedDoctorId.set(doctor ? doctor.id : null);
    this.selectedDate.set(this.firstBookableDay(doctor ? doctor.id : null));
    this.selectedTime.set(null);
    this.patientName.set('');
    this.patientPhone.set('');
    this.patientNotes.set('');
    this.step.set(doctor ? 2 : 1);
    this.bookingOpen.set(true);
  }

  closeBooking(): void {
    this.bookingOpen.set(false);
  }

  next(): void {
    if (this.step() === 1 && this.selectedDoctorId() !== null) {
      const current = this.selectedDate();
      const hasFree = current !== null && SLOTS.some((_, i) => this.slotState(this.selectedDoctorId()!, current, i) === 'free');
      if (!hasFree) this.selectedDate.set(this.firstBookableDay(this.selectedDoctorId()));
      this.selectedTime.set(null);
      this.step.set(2);
    } else if (this.step() === 2 && this.selectedDate() && this.selectedTime()) this.step.set(3);
    else if (this.step() === 3 && this.formValid()) this.confirm();
  }

  back(): void {
    if (this.step() > 1) this.step.set(this.step() - 1);
  }

  readonly formValid = computed(() => {
    const name = this.patientName().trim();
    const phone = this.patientPhone().replace(/\s|-/g, '');
    return name.length >= 3 && /^01\d{9}$/.test(phone);
  });

  readonly canContinue = computed(() => {
    switch (this.step()) {
      case 1:
        return this.selectedDoctorId() !== null;
      case 2:
        return !!this.selectedDate() && !!this.selectedTime();
      case 3:
        return this.formValid();
      default:
        return true;
    }
  });

  confirm(): void {
    const doctor = this.selectedDoctor();
    const date = this.days().find((d) => d.iso === this.selectedDate());
    if (!doctor || !date || !this.selectedTime()) return;
    const slotIndex = SLOTS.indexOf(this.selectedTime()!);
    if (slotIndex < 0) return;
    // حماية أخيرة: ميعاد فات أو محجوز ميتحجزش حتى لو الحالة قديمة في الشاشة
    if (this.slotState(doctor.id, date.iso, slotIndex) !== 'free') {
      this.selectedTime.set(null);
      this.step.set(2);
      return;
    }
    const booking: Booking = {
      id: `bk-${Date.now()}`,
      code: `NR-${Math.floor(1000 + Math.random() * 9000)}`,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      date: date.iso,
      dateLabel: date.full,
      time: this.selectedTime()!,
      name: this.patientName().trim(),
      phone: this.patientPhone().trim(),
      notes: this.patientNotes().trim(),
      fee: doctor.fee,
      createdAt: Date.now(),
      status: 'confirmed'
    };
    this.bookings.update((list) => [booking, ...list]);
    this.persist();
    this.lastBooking.set(booking);
    this.step.set(4);
  }

  cancel(id: string): void {
    this.bookings.update((list) => list.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const } : b)));
    this.persist();
  }

  private persist(): void {
    try {
      localStorage.setItem('noor-bookings', JSON.stringify(this.bookings()));
    } catch {
      /* ignore */
    }
  }
}
