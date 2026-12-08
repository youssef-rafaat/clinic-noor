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

export type BookingStatus = 'confirmed' | 'done' | 'cancelled';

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
  status: BookingStatus;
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

const MY_CODES_KEY = 'noor-my-codes';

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

/** A booking as the API returns it. */
interface ApiBooking {
  id: string;
  code: string;
  doctorId: number;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  notes: string;
  fee: number;
  status: BookingStatus;
  createdAt: string;
}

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

  /** Slots the clinic's server says are already taken (doctor|date|slot). */
  readonly takenSlots = signal<string[]>([]);
  readonly saving = signal(false);
  readonly bookingError = signal('');
  readonly listError = signal('');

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

  /** حجوزات ميعادها عدّى أو العيادة خلّصتها. */
  readonly pastBookings = computed(() =>
    this.bookings()
      .filter((b) => b.status === 'done' || (b.status === 'confirmed' && this.isBookingPast(b)))
      .sort((a, b) => this.bookingStart(b) - this.bookingStart(a))
  );

  constructor() {
    try {
      const t = localStorage.getItem('noor-theme');
      this.theme.set(t === 'dark' ? 'dark' : 'light');
    } catch {
      /* storage unavailable */
    }
    this.applyTheme(this.theme());
    void this.loadMine();
  }

  /** الحجوزات اللي اتعملت من المتصفح ده بتتخزن على السيرفر، وإحنا بنحفظ أكوادها بس هنا. */
  private myCodes(): string[] {
    try {
      const raw = localStorage.getItem(MY_CODES_KEY);
      const list = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(list) ? list.filter((c): c is string => typeof c === 'string') : [];
    } catch {
      return [];
    }
  }

  private rememberCode(code: string): void {
    try {
      const codes = Array.from(new Set([code, ...this.myCodes()])).slice(0, 50);
      localStorage.setItem(MY_CODES_KEY, JSON.stringify(codes));
    } catch {
      /* ignore */
    }
  }

  async loadMine(): Promise<void> {
    const codes = this.myCodes();
    if (!codes.length) {
      this.bookings.set([]);
      return;
    }
    try {
      const res = await fetch(`/api/bookings?codes=${encodeURIComponent(codes.join(','))}`);
      if (!res.ok) {
        this.listError.set('مش قادرين نجيب حجوزاتك دلوقتي. جرّب تحديث الصفحة.');
        return;
      }
      const data = (await res.json()) as { bookings?: ApiBooking[] };
      this.bookings.set((data.bookings ?? []).map((row) => this.mapBooking(row)));
      this.listError.set('');
    } catch {
      this.listError.set('مفيش اتصال بالسيرفر. جرّب تحديث الصفحة.');
    }
  }

  private mapBooking(row: ApiBooking): Booking {
    const date = String(row.date);
    const [y, m, d] = date.split('-').map(Number);
    const label = y && m && d ? `${DAY_NAMES[new Date(y, m - 1, d).getDay()]} ${d} ${MONTHS[m - 1]}` : date;
    return {
      id: String(row.id),
      code: row.code,
      doctorId: Number(row.doctorId),
      doctorName: row.doctorName,
      specialty: row.specialty,
      date,
      dateLabel: label,
      time: row.time,
      name: row.name,
      phone: row.phone,
      notes: row.notes ?? '',
      fee: Number(row.fee ?? 0),
      createdAt: Date.parse(row.createdAt) || Date.now(),
      status: row.status
    };
  }

  /** بيجيب المواعيد المحجوزة فعلًا من السيرفر عشان تظهر مقفولة لأي حد داخل من أي جهاز. */
  async loadAvailability(): Promise<void> {
    const days = this.days();
    const from = days[0].iso;
    const to = days[days.length - 1].iso;
    try {
      const res = await fetch(`/api/bookings?from=${from}&to=${to}`);
      if (!res.ok) return;
      const data = (await res.json()) as { taken?: { doctorId: number; date: string; time: string }[] };
      this.takenSlots.set((data.taken ?? []).map((t) => `${t.doctorId}|${t.date}|${t.time}`));
    } catch {
      /* السيرفر مش متاح: الأزرار هتفضل زي ما هي والسيرفر هيرفض الحجز المكرر */
    }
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
    if (this.takenSlots().includes(`${doctorId}|${dateIso}|${time}`)) return true;
    return this.bookings().some(
      (b) => b.status !== 'cancelled' && b.doctorId === doctorId && b.date === dateIso && b.time === time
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
    this.bookingError.set('');
    this.selectedDoctorId.set(doctor ? doctor.id : null);
    this.selectedDate.set(this.firstBookableDay(doctor ? doctor.id : null));
    this.selectedTime.set(null);
    this.patientName.set('');
    this.patientPhone.set('');
    this.patientNotes.set('');
    this.step.set(doctor ? 2 : 1);
    this.bookingOpen.set(true);
    void this.loadAvailability();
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
      this.bookingError.set('');
      this.step.set(2);
    } else if (this.step() === 2 && this.selectedDate() && this.selectedTime()) this.step.set(3);
    else if (this.step() === 3 && this.formValid()) void this.confirm();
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
        return this.formValid() && !this.saving();
      default:
        return true;
    }
  });

  /** الحجز بقى بيتسجل على السيرفر: الكود ومنع التكرار والتحقق من الميعاد كله هناك. */
  async confirm(): Promise<void> {
    const doctor = this.selectedDoctor();
    const date = this.days().find((d) => d.iso === this.selectedDate());
    if (!doctor || !date || !this.selectedTime() || this.saving()) return;
    const slot = this.selectedTime()!;
    const slotIndex = SLOTS.indexOf(slot);
    if (slotIndex < 0) return;

    // حماية أخيرة في الشاشة: ميعاد فات أو محجوز ميتحجزش
    if (this.slotState(doctor.id, date.iso, slotIndex) !== 'free') {
      this.selectedTime.set(null);
      this.step.set(2);
      return;
    }

    this.saving.set(true);
    this.bookingError.set('');
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: this.patientName().trim(),
          phone: this.patientPhone().trim(),
          doctorId: doctor.id,
          date: date.iso,
          slot,
          notes: this.patientNotes().trim()
        })
      });

      if (res.status === 409) {
        this.bookingError.set('الميعاد ده اتحجز للتو. اختار ميعاد تاني.');
        await this.loadAvailability();
        this.selectedTime.set(null);
        this.step.set(2);
        return;
      }
      if (res.status === 400) {
        this.bookingError.set('الميعاد ده مش متاح خلاص. اختار ميعاد تاني.');
        await this.loadAvailability();
        this.selectedTime.set(null);
        this.step.set(2);
        return;
      }
      if (!res.ok) {
        this.bookingError.set('حصلت مشكلة في الحجز. جرّب تاني بعد شوية.');
        return;
      }

      const data = (await res.json()) as { booking: ApiBooking };
      const booking = this.mapBooking(data.booking);
      this.rememberCode(booking.code);
      this.bookings.update((list) => [booking, ...list.filter((b) => b.code !== booking.code)]);
      this.lastBooking.set(booking);
      this.step.set(4);
      void this.loadAvailability();
    } catch {
      this.bookingError.set('مفيش اتصال بالسيرفر. اتأكد من النت وجرّب تاني.');
    } finally {
      this.saving.set(false);
    }
  }

  async cancel(id: string): Promise<void> {
    const booking = this.bookings().find((b) => b.id === id);
    if (!booking) return;
    this.listError.set('');
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: booking.code })
      });
      if (!res.ok) {
        this.listError.set('معرفناش نلغي الحجز. جرّب تاني أو كلم العيادة.');
        return;
      }
      this.bookings.update((list) => list.map((b) => (b.id === id ? { ...b, status: 'cancelled' as BookingStatus } : b)));
      void this.loadAvailability();
    } catch {
      this.listError.set('مفيش اتصال بالسيرفر. جرّب تاني.');
    }
  }
}
