import { Component, signal, computed, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface AdminBooking {
  id: string;
  code: string;
  name: string;
  phone: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  status: string;
  notes: string;
  fee: number;
  createdAt: string;
}

const KEY_STORAGE = 'noor-admin-key';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen bg-[#f6faf8] text-slate-800 dark:bg-[#0a1412] dark:text-slate-100">
      <header class="border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#0a1412]/85">
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div class="flex items-center gap-2.5">
            <span class="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-black text-white shadow-lg shadow-brand-600/25">ن</span>
            <span class="leading-tight">
              <span class="block text-base font-black text-slate-900 dark:text-white">لوحة العيادة</span>
              <span class="block text-[11px] font-semibold text-slate-400">عيادة نور · Noor Clinic</span>
            </span>
          </div>
          <div class="flex items-center gap-2">
            <a href="/" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">الموقع</a>
            @if (authed()) {
              <button (click)="load()" [disabled]="loading()" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">تحديث</button>
              <button (click)="logout()" class="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900">خروج</button>
            }
          </div>
        </div>
      </header>

      @if (!authed()) {
        <main class="mx-auto flex max-w-md flex-col justify-center px-4 py-20">
          <div class="card p-6">
            <h1 class="text-xl font-black text-slate-900 dark:text-white">دخول العيادة</h1>
            <p class="mt-1.5 text-sm text-slate-500 dark:text-slate-400">اكتب باسورد اللوحة عشان تشوف حجوزات النهاردة وكل الحجوزات.</p>
            <form (ngSubmit)="login()" class="mt-5 space-y-3">
              <input
                type="password"
                [ngModel]="password()"
                (ngModelChange)="password.set($event)"
                name="password"
                autocomplete="current-password"
                placeholder="باسورد اللوحة"
                class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white" />
              @if (error()) {
                <p class="text-xs font-semibold text-rose-500">{{ error() }}</p>
              }
              <button type="submit" [disabled]="loading() || !password()"
                class="w-full rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/10 dark:disabled:text-slate-500">
                {{ loading() ? 'بيدخل...' : 'دخول' }}
              </button>
            </form>
          </div>
        </main>
      } @else {
        <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div class="card p-4">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">إجمالي الحجوزات</p>
              <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">{{ counts().total }}</p>
            </div>
            <div class="card p-4">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">مؤكد</p>
              <p class="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">{{ counts().confirmed }}</p>
            </div>
            <div class="card p-4">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">تم</p>
              <p class="mt-1 text-2xl font-black text-sky-600 dark:text-sky-400">{{ counts().done }}</p>
            </div>
            <div class="card p-4">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">ملغي</p>
              <p class="mt-1 text-2xl font-black text-rose-500">{{ counts().cancelled }}</p>
            </div>
          </div>

          <div class="card mt-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
            <label class="flex-1">
              <span class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">فلترة بالتاريخ</span>
              <input type="date" [ngModel]="dateFilter()" (ngModelChange)="dateFilter.set($event); load()" name="dateFilter"
                class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/5 dark:text-white" />
            </label>
            <label class="flex-1">
              <span class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">الحالة</span>
              <select [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event); load()" name="statusFilter"
                class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/5 dark:text-white">
                <option value="all">الكل</option>
                <option value="confirmed">مؤكد</option>
                <option value="done">تم</option>
                <option value="cancelled">ملغي</option>
              </select>
            </label>
            <label class="flex-1">
              <span class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">بحث بالاسم أو الموبايل أو الكود</span>
              <input type="text" [ngModel]="search()" (ngModelChange)="search.set($event)" name="search" placeholder="مثال: 01012345678"
                class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/5 dark:text-white" />
            </label>
            <button (click)="dateFilter.set('all'); statusFilter.set('all'); search.set(''); load()"
              class="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">مسح الفلاتر</button>
          </div>

          @if (error()) {
            <p class="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">{{ error() }}</p>
          }

          @if (loading()) {
            <p class="mt-6 text-sm text-slate-500 dark:text-slate-400">بيحمّل الحجوزات...</p>
          } @else if (filtered().length === 0) {
            <div class="card mt-6 flex flex-col items-center gap-2 p-10 text-center">
              <p class="font-bold text-slate-800 dark:text-slate-100">مفيش حجوزات بالفلتر ده</p>
              <p class="text-sm text-slate-500 dark:text-slate-400">جرّب تغيّر التاريخ أو الحالة.</p>
            </div>
          } @else {
            <div class="card mt-6 hidden overflow-hidden md:block">
              <table class="w-full text-right text-sm">
                <thead class="bg-slate-50 text-xs font-bold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  <tr>
                    <th class="px-3 py-3">الكود</th>
                    <th class="px-3 py-3">الاسم</th>
                    <th class="px-3 py-3">الموبايل</th>
                    <th class="px-3 py-3">الدكتور</th>
                    <th class="px-3 py-3">التخصص</th>
                    <th class="px-3 py-3">التاريخ</th>
                    <th class="px-3 py-3">الوقت</th>
                    <th class="px-3 py-3">الحالة</th>
                    <th class="px-3 py-3">تغيير الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of filtered(); track row.code) {
                    <tr class="border-t border-slate-100 dark:border-white/5">
                      <td class="px-3 py-3 font-mono font-bold text-brand-700 dark:text-brand-300">{{ row.code }}</td>
                      <td class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-100">{{ row.name }}</td>
                      <td class="px-3 py-3"><a [href]="'tel:' + row.phone" dir="ltr" class="text-slate-600 hover:text-brand-600 dark:text-slate-300">{{ row.phone }}</a></td>
                      <td class="px-3 py-3 text-slate-600 dark:text-slate-300">{{ row.doctorName }}</td>
                      <td class="px-3 py-3 text-slate-500 dark:text-slate-400">{{ row.specialty }}</td>
                      <td class="px-3 py-3 text-slate-600 dark:text-slate-300">{{ fmtDate(row.date) }}</td>
                      <td class="px-3 py-3 text-slate-600 dark:text-slate-300">{{ row.time }}</td>
                      <td class="px-3 py-3"><span [class]="badgeClass(row.status)">{{ statusLabel(row.status) }}</span></td>
                      <td class="px-3 py-3">
                        <div class="flex flex-wrap gap-1.5">
                          <button (click)="setStatus(row, 'confirmed')" [disabled]="row.status === 'confirmed' || busyCode() === row.code" class="rounded-lg border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-40 dark:border-emerald-500/30 dark:text-emerald-300">مؤكد</button>
                          <button (click)="setStatus(row, 'done')" [disabled]="row.status === 'done' || busyCode() === row.code" class="rounded-lg border border-sky-200 px-2 py-1 text-[11px] font-bold text-sky-700 transition hover:bg-sky-50 disabled:opacity-40 dark:border-sky-500/30 dark:text-sky-300">تم</button>
                          <button (click)="setStatus(row, 'cancelled')" [disabled]="row.status === 'cancelled' || busyCode() === row.code" class="rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-40 dark:border-rose-500/30 dark:text-rose-300">ملغي</button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="mt-6 space-y-3 md:hidden">
              @for (row of filtered(); track row.code) {
                <div class="card p-4">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <p class="font-bold text-slate-900 dark:text-white">{{ row.name }}</p>
                      <p dir="ltr" class="text-xs text-slate-500 dark:text-slate-400">{{ row.phone }}</p>
                    </div>
                    <span [class]="badgeClass(row.status)">{{ statusLabel(row.status) }}</span>
                  </div>
                  <div class="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    <p>{{ row.doctorName }} · {{ row.specialty }}</p>
                    <p>{{ fmtDate(row.date) }} · {{ row.time }}</p>
                    <p class="font-mono font-bold text-brand-700 dark:text-brand-300">{{ row.code }}</p>
                  </div>
                  <div class="mt-3 flex gap-1.5">
                    <button (click)="setStatus(row, 'confirmed')" [disabled]="row.status === 'confirmed' || busyCode() === row.code" class="flex-1 rounded-lg border border-emerald-200 py-1.5 text-[11px] font-bold text-emerald-700 disabled:opacity-40 dark:border-emerald-500/30 dark:text-emerald-300">مؤكد</button>
                    <button (click)="setStatus(row, 'done')" [disabled]="row.status === 'done' || busyCode() === row.code" class="flex-1 rounded-lg border border-sky-200 py-1.5 text-[11px] font-bold text-sky-700 disabled:opacity-40 dark:border-sky-500/30 dark:text-sky-300">تم</button>
                    <button (click)="setStatus(row, 'cancelled')" [disabled]="row.status === 'cancelled' || busyCode() === row.code" class="flex-1 rounded-lg border border-rose-200 py-1.5 text-[11px] font-bold text-rose-600 disabled:opacity-40 dark:border-rose-500/30 dark:text-rose-300">ملغي</button>
                  </div>
                </div>
              }
            </div>
          }
        </main>
      }
    </div>
  `
})
export class AdminComponent implements OnInit {
  readonly password = signal('');
  readonly key = signal('');
  readonly authed = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly rows = signal<AdminBooking[]>([]);
  readonly dateFilter = signal('all');
  readonly statusFilter = signal('all');
  readonly search = signal('');
  readonly busyCode = signal('');

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.rows();
    return this.rows().filter(
      (r) => r.name.toLowerCase().includes(q) || r.phone.includes(q) || r.code.toLowerCase().includes(q)
    );
  });

  readonly counts = computed(() => {
    const rows = this.rows();
    return {
      total: rows.length,
      confirmed: rows.filter((r) => r.status === 'confirmed').length,
      done: rows.filter((r) => r.status === 'done').length,
      cancelled: rows.filter((r) => r.status === 'cancelled').length
    };
  });

  ngOnInit(): void {
    document.title = 'لوحة العيادة | عيادة نور';
    try {
      const saved = sessionStorage.getItem(KEY_STORAGE) ?? '';
      if (saved) {
        this.key.set(saved);
        void this.load();
      }
    } catch {
      /* ignore */
    }
  }

  async login(): Promise<void> {
    const pass = this.password().trim();
    if (!pass) return;
    this.key.set(pass);
    this.error.set('');
    this.loading.set(true);
    try {
      const res = await fetch('/api/admin/bookings?date=all', { headers: { 'x-admin-key': pass } });
      if (res.status === 401) {
        this.error.set('الباسورد غلط. جرّب تاني.');
        this.key.set('');
        return;
      }
      if (!res.ok) {
        this.error.set('حصلت مشكلة في السيرفر. جرّب تاني.');
        this.key.set('');
        return;
      }
      const data = (await res.json()) as { bookings?: AdminBooking[] };
      this.rows.set(data.bookings ?? []);
      this.authed.set(true);
      this.password.set('');
      try {
        sessionStorage.setItem(KEY_STORAGE, pass);
      } catch {
        /* ignore */
      }
    } catch {
      this.error.set('مفيش اتصال بالسيرفر.');
      this.key.set('');
    } finally {
      this.loading.set(false);
    }
  }

  async load(): Promise<void> {
    if (!this.key()) return;
    this.loading.set(true);
    this.error.set('');
    const params = new URLSearchParams({ date: this.dateFilter(), status: this.statusFilter() });
    try {
      const res = await fetch(`/api/admin/bookings?${params.toString()}`, { headers: { 'x-admin-key': this.key() } });
      if (res.status === 401) {
        this.authed.set(false);
        this.key.set('');
        this.error.set('الجلسة خلصت. سجّل دخول تاني.');
        try {
          sessionStorage.removeItem(KEY_STORAGE);
        } catch {
          /* ignore */
        }
        return;
      }
      if (!res.ok) {
        this.error.set('مش قادرين نجيب الحجوزات. جرّب تاني.');
        return;
      }
      const data = (await res.json()) as { bookings?: AdminBooking[] };
      this.rows.set(data.bookings ?? []);
      this.authed.set(true);
    } catch {
      this.error.set('مفيش اتصال بالسيرفر.');
    } finally {
      this.loading.set(false);
    }
  }

  async setStatus(row: AdminBooking, status: string): Promise<void> {
    if (this.busyCode()) return;
    this.busyCode.set(row.code);
    this.error.set('');
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', 'x-admin-key': this.key() },
        body: JSON.stringify({ code: row.code, status })
      });
      if (!res.ok) {
        this.error.set('معرفناش نغيّر حالة الحجز. جرّب تاني.');
        return;
      }
      const data = (await res.json()) as { booking?: AdminBooking };
      const updated = data.booking;
      if (updated) {
        this.rows.update((list) => list.map((r) => (r.code === updated.code ? { ...r, status: updated.status } : r)));
      }
    } catch {
      this.error.set('مفيش اتصال بالسيرفر.');
    } finally {
      this.busyCode.set('');
    }
  }

  logout(): void {
    try {
      sessionStorage.removeItem(KEY_STORAGE);
    } catch {
      /* ignore */
    }
    this.authed.set(false);
    this.key.set('');
    this.password.set('');
    this.rows.set([]);
    this.error.set('');
  }

  statusLabel(status: string): string {
    if (status === 'done') return 'تم';
    if (status === 'cancelled') return 'ملغي';
    return 'مؤكد';
  }

  badgeClass(status: string): string {
    const base = 'inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ';
    if (status === 'done') return base + 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300';
    if (status === 'cancelled') return base + 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300';
    return base + 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300';
  }

  fmtDate(iso: string): string {
    const [y, m, d] = String(iso).split('-');
    if (!y || !m || !d) return iso;
    return `${d}/${m}/${y}`;
  }
}
