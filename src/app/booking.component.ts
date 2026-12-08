import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClinicService } from './clinic.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @if (svc.bookingOpen()) {
      <div class="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" (click)="svc.closeBooking()">
        <div class="fade-in flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0f1c19] sm:rounded-3xl" (click)="$event.stopPropagation()">
          <!-- header -->
          <div class="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/10">
            <div>
              <p class="text-xs font-semibold text-brand-600 dark:text-brand-300">حجز موعد</p>
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">
                @switch (svc.step()) {
                  @case (1) { اختار الدكتور }
                  @case (2) { اختار الميعاد }
                  @case (3) { بياناتك }
                  @default { تم الحجز }
                }
              </h3>
            </div>
            <button (click)="svc.closeBooking()" class="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white" aria-label="إغلاق">
              <app-icon name="close" [size]="18" />
            </button>
          </div>

          <!-- steps -->
          @if (svc.step() < 4) {
            <div class="flex items-center gap-2 px-5 pt-4">
              @for (s of [1, 2, 3]; track s) {
                <div class="h-1.5 flex-1 rounded-full transition" [class]="s <= svc.step() ? 'bg-brand-500' : 'bg-slate-200 dark:bg-white/10'"></div>
              }
            </div>
          }

          <!-- body -->
          <div class="flex-1 overflow-y-auto px-5 py-5">
            @if (svc.step() === 1) {
              <div class="mb-4 flex flex-wrap gap-2">
                <button (click)="svc.specialtyFilter.set('الكل')" class="chip" [class]="svc.specialtyFilter() === 'الكل' ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 text-slate-600 hover:border-brand-300 dark:border-white/15 dark:text-slate-300'">الكل</button>
                @for (sp of specialties; track sp) {
                  <button (click)="svc.specialtyFilter.set(sp)" class="chip" [class]="svc.specialtyFilter() === sp ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 text-slate-600 hover:border-brand-300 dark:border-white/15 dark:text-slate-300'">{{ sp }}</button>
                }
              </div>
              <div class="space-y-2.5">
                @for (d of svc.filteredDoctors(); track d.id) {
                  <button (click)="svc.selectedDoctorId.set(d.id)" class="flex w-full items-center gap-3 rounded-2xl border p-3 text-right transition"
                    [class]="svc.selectedDoctorId() === d.id ? 'border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10' : 'border-slate-200 hover:border-brand-300 dark:border-white/10 dark:hover:border-brand-500/50'">
                    <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white" [class]="d.tint">{{ d.initials }}</span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate font-bold text-slate-900 dark:text-white">{{ d.name }}</span>
                      <span class="block truncate text-xs text-slate-500 dark:text-slate-400">{{ d.specialty }} · {{ d.fee }} ج.م · {{ d.nextSlot }}</span>
                    </span>
                    @if (svc.selectedDoctorId() === d.id) {
                      <span class="text-brand-600 dark:text-brand-300"><app-icon name="check" [size]="20" /></span>
                    }
                  </button>
                }
              </div>
            }

            @if (svc.step() === 2) {
              <div class="mb-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-white/5">
                <span class="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-xs font-bold text-white" [class]="svc.selectedDoctor()?.tint">{{ svc.selectedDoctor()?.initials }}</span>
                <div>
                  <p class="text-sm font-bold text-slate-900 dark:text-white">{{ svc.selectedDoctor()?.name }}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">{{ svc.selectedDoctor()?.title }}</p>
                </div>
              </div>
              <p class="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">اختار اليوم</p>
              <div class="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-5">
                @for (d of svc.days(); track d.iso) {
                  <button (click)="svc.selectedDate.set(d.iso); svc.selectedTime.set(null)" class="rounded-2xl border px-2 py-2.5 text-center transition"
                    [class]="svc.selectedDate() === d.iso ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 text-slate-600 hover:border-brand-300 dark:border-white/10 dark:text-slate-300'">
                    <span class="block text-[11px] opacity-80">{{ d.dayName }}</span>
                    <span class="block text-lg font-bold leading-tight">{{ d.dayNum }}</span>
                    <span class="block text-[10px] opacity-70">{{ d.month }}</span>
                  </button>
                }
              </div>
              <p class="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">اختار الميعاد</p>
              <div class="grid grid-cols-3 gap-2 sm:grid-cols-4">
                @for (t of svc.slots; track t; let i = $index) {
                  @switch (svc.slotState(svc.selectedDoctorId() ?? 0, svc.selectedDate() ?? '', i)) {
                    @case ('past') {
                      <div class="rounded-xl border border-dashed border-slate-200 px-2 py-2 text-center text-xs text-slate-300 line-through dark:border-white/10 dark:text-slate-600" title="الوقت ده فات">{{ t }}</div>
                    }
                    @case ('booked') {
                      <div class="rounded-xl border border-dashed border-slate-200 px-2 py-2 text-center text-xs text-slate-300 line-through dark:border-white/10 dark:text-slate-600" title="محجوز">{{ t }}</div>
                    }
                    @default {
                      <button (click)="svc.selectedTime.set(t)" class="rounded-xl border px-2 py-2 text-xs font-semibold transition"
                        [class]="svc.selectedTime() === t ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 text-slate-600 hover:border-brand-300 dark:border-white/10 dark:text-slate-300'">{{ t }}</button>
                    }
                  }
                }
              </div>
            }

            @if (svc.step() === 3) {
              <div class="space-y-4">
                <div>
                  <label class="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">الاسم بالكامل</label>
                  <input [ngModel]="svc.patientName()" (ngModelChange)="svc.patientName.set($event)" type="text" placeholder="مثال: يوسف رأفت"
                    class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">رقم الموبايل</label>
                  <input [ngModel]="svc.patientPhone()" (ngModelChange)="svc.patientPhone.set($event)" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx" dir="ltr"
                    class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500" />
                  @if (svc.patientPhone().length > 0 && !phoneValid()) {
                    <p class="mt-1.5 text-xs text-rose-500">رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 01</p>
                  }
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">ملاحظات <span class="font-normal text-slate-400">(اختياري)</span></label>
                  <textarea [ngModel]="svc.patientNotes()" (ngModelChange)="svc.patientNotes.set($event)" rows="3" placeholder="أي حاجة تحب الدكتور يعرفها قبل الكشف"
                    class="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500"></textarea>
                </div>
                <div class="rounded-2xl bg-slate-50 p-4 text-sm dark:bg-white/5">
                  <div class="flex items-center justify-between py-1"><span class="text-slate-500 dark:text-slate-400">الدكتور</span><span class="font-bold text-slate-800 dark:text-slate-100">{{ svc.selectedDoctor()?.name }}</span></div>
                  <div class="flex items-center justify-between py-1"><span class="text-slate-500 dark:text-slate-400">الميعاد</span><span class="font-bold text-slate-800 dark:text-slate-100">{{ selectedDayLabel() }} · {{ svc.selectedTime() }}</span></div>
                  <div class="flex items-center justify-between py-1"><span class="text-slate-500 dark:text-slate-400">الكشف</span><span class="font-bold text-brand-600 dark:text-brand-300">{{ svc.selectedDoctor()?.fee }} ج.م</span></div>
                </div>
              </div>
            }

            @if (svc.step() === 4 && svc.lastBooking(); as b) {
              <div class="py-4 text-center">
                <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                  <app-icon name="check" [size]="30" [weight]="2.2" />
                </div>
                <h4 class="text-xl font-black text-slate-900 dark:text-white">تم تأكيد الحجز</h4>
                <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">الحجز محفوظ في العيادة. احتفظ بالكود ده، وتقدر تلغي حجزك في أي وقت من «مواعيدي».</p>
                <div class="mx-auto mt-5 max-w-sm rounded-2xl border border-dashed border-brand-300 bg-brand-50/60 p-4 text-right dark:border-brand-500/30 dark:bg-brand-500/10">
                  <div class="flex items-center justify-between"><span class="text-xs text-slate-500 dark:text-slate-400">كود الحجز</span><span class="font-mono text-lg font-black tracking-wider text-brand-700 dark:text-brand-300">{{ b.code }}</span></div>
                  <div class="mt-3 space-y-1.5 text-sm">
                    <div class="flex items-center justify-between"><span class="text-slate-500 dark:text-slate-400">الدكتور</span><span class="font-semibold text-slate-800 dark:text-slate-100">{{ b.doctorName }}</span></div>
                    <div class="flex items-center justify-between"><span class="text-slate-500 dark:text-slate-400">التخصص</span><span class="font-semibold text-slate-800 dark:text-slate-100">{{ b.specialty }}</span></div>
                    <div class="flex items-center justify-between"><span class="text-slate-500 dark:text-slate-400">التاريخ</span><span class="font-semibold text-slate-800 dark:text-slate-100">{{ b.dateLabel }}</span></div>
                    <div class="flex items-center justify-between"><span class="text-slate-500 dark:text-slate-400">الوقت</span><span class="font-semibold text-slate-800 dark:text-slate-100">{{ b.time }}</span></div>
                  </div>
                </div>
              </div>
            }
          </div>

          <!-- footer -->
          <div class="border-t border-slate-200/80 px-5 py-4 dark:border-white/10">
            @if (svc.bookingError()) {
              <p class="mb-3 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">{{ svc.bookingError() }}</p>
            }
            @if (svc.step() < 4) {
              <div class="flex items-center gap-3">
                @if (svc.step() > 1) {
                  <button (click)="svc.back()" class="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">رجوع</button>
                }
                <button (click)="svc.next()" [disabled]="!svc.canContinue()"
                  class="flex-1 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-white/10 dark:disabled:text-slate-500">
                  {{ svc.step() === 3 ? (svc.saving() ? 'بيحجز...' : 'تأكيد الحجز') : 'التالي' }}
                </button>
              </div>
            } @else {
              <div class="flex items-center gap-3">
                <button (click)="svc.openBooking()" class="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">حجز تاني</button>
                <button (click)="svc.closeBooking()" class="flex-1 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700">تمام</button>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class BookingComponent {
  svc = inject(ClinicService);
  specialties = ['أسنان', 'جلدية', 'أطفال', 'باطنة', 'عيون', 'نساء وتوليد', 'عظام'];

  phoneValid(): boolean {
    return /^01\d{9}$/.test(this.svc.patientPhone().replace(/[\s-]/g, ''));
  }

  selectedDayLabel(): string {
    const d = this.svc.days().find((x) => x.iso === this.svc.selectedDate());
    return d ? d.full : '';
  }
}
