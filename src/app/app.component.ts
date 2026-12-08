import { Component, inject } from '@angular/core';
import { ClinicService } from './clinic.service';
import { IconComponent } from './icon.component';
import { BookingComponent } from './booking.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IconComponent, BookingComponent],
  template: `
    <header class="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-[#0a1412]/85">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" class="flex items-center gap-2.5">
          <span class="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/25">
            <app-icon name="plus" [size]="20" [weight]="2.6" />
          </span>
          <span class="leading-tight">
            <span class="block text-base font-black text-slate-900 dark:text-white">عيادة نور</span>
            <span class="block text-[11px] font-semibold text-slate-400">Noor Clinic</span>
          </span>
        </a>

        <nav class="hidden items-center gap-1 md:flex">
          <a href="#specialties" class="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white">التخصصات</a>
          <a href="#doctors" class="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white">الأطباء</a>
          <a href="#how" class="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white">إزاي بيشتغل</a>
          <a href="#appointments" class="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white">مواعيدي</a>
        </nav>

        <div class="flex items-center gap-2">
          <button (click)="svc.toggleTheme()" class="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5" [attr.aria-label]="svc.theme() === 'dark' ? 'تشغيل الوضع النهاري' : 'تشغيل الوضع الليلي'">
            <app-icon [name]="svc.theme() === 'dark' ? 'sun' : 'moon'" [size]="18" />
          </button>
          <button (click)="svc.openBooking()" class="hidden rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 sm:block">احجز موعدك</button>
        </div>
      </div>
    </header>

    <main id="top" class="pb-24 sm:pb-0">
      <!-- HERO -->
      <section class="relative overflow-hidden">
        <div class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl dark:bg-brand-700/20"></div>
        <div class="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-800/20"></div>
        <div class="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div class="text-right">
            <span class="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">
              <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500"></span>
              حجز أونلاين ٢٤ ساعة · من غير مكالمات
            </span>
            <h1 class="mt-5 text-[2.05rem] font-black leading-[1.45] tracking-tight text-slate-900 dark:text-white sm:text-5xl sm:leading-[1.4] lg:text-[3.05rem]">
              احجز مع دكتورك
              <span class="bg-gradient-to-l from-brand-600 to-emerald-400 bg-clip-text text-transparent"> في أقل من دقيقة</span>
            </h1>
            <p class="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              عيادة نور بتجمع نخبة الأطباء في كل التخصصات. اختار الدكتور والميعاد المناسب ليك، وهتستلم كود حجزك على طول وتقدر تتابع حجزك أو تلغيه في أي وقت.
            </p>
            <div class="mt-7 flex flex-wrap items-center gap-3">
              <button (click)="svc.openBooking()" class="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700">
                احجز موعدك دلوقتي
                <app-icon name="arrow" [size]="18" />
              </button>
              <a href="tel:19999" class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                <app-icon name="phone" [size]="17" />
                ١٩٩٩٩
              </a>
            </div>
            <div class="mt-8 flex flex-wrap items-center gap-6 text-sm">
              <div class="flex items-center gap-2">
                <div class="flex -space-x-2 space-x-reverse">
                  @for (c of ['from-teal-400 to-emerald-500','from-sky-400 to-cyan-500','from-rose-400 to-orange-400']; track c) {
                    <span class="h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br dark:border-[#0a1412]" [class]="c"></span>
                  }
                </div>
                <span class="font-semibold text-slate-600 dark:text-slate-300"><span class="font-black text-slate-900 dark:text-white">+٢٤ ألف</span> مريض</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="flex text-amber-400">
                  @for (s of [1,2,3,4,5]; track s) { <app-icon name="star" [size]="15" [filled]="true" /> }
                </span>
                <span class="font-semibold text-slate-600 dark:text-slate-300"><span class="font-black text-slate-900 dark:text-white">٤.٩</span> تقييم</span>
              </div>
            </div>
          </div>

          <div class="relative">
            <div class="card p-5 sm:p-6">
              <div class="flex items-center justify-between">
                <p class="text-sm font-bold text-slate-900 dark:text-white">أقرب ميعاد متاح</p>
                <span class="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">متاح النهاردة</span>
              </div>
              @if (svc.doctors()[0]; as d) {
                <div class="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-white/5">
                  <span class="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white" [class]="d.tint">{{ d.initials }}</span>
                  <div class="min-w-0">
                    <p class="truncate font-bold text-slate-900 dark:text-white">{{ d.name }}</p>
                    <p class="truncate text-xs text-slate-500 dark:text-slate-400">{{ d.title }}</p>
                  </div>
                  <div class="ms-auto flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-bold text-amber-500 dark:bg-white/10">
                    <app-icon name="star" [size]="12" [filled]="true" /> {{ d.rating }}
                  </div>
                </div>
              }
              <p class="mt-5 text-xs font-bold text-slate-500 dark:text-slate-400">مواعيد متاحة النهاردة</p>
              <div class="mt-2 grid grid-cols-4 gap-2">
                @for (t of ['٤:٠٠ م','٥:٣٠ م','٦:٣٠ م','٧:٠٠ م']; track t) {
                  <span class="rounded-xl border border-brand-200 bg-brand-50/70 px-2 py-2 text-center text-xs font-bold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">{{ t }}</span>
                }
              </div>
              <button (click)="svc.openBooking(svc.doctors()[0])" class="mt-5 w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">احجز الميعاد ده</button>
              <div class="mt-4 flex items-center gap-2 text-[11px] text-slate-400">
                <app-icon name="shield" [size]="14" /> بياناتك محفوظة ومش بتتشارك مع حد
              </div>
            </div>
            <div class="pointer-events-none absolute -bottom-5 -left-4 hidden rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-[#0f1c19] sm:block">
              <div class="flex items-center gap-2">
                <span class="grid h-8 w-8 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300"><app-icon name="check" [size]="16" [weight]="2.4" /></span>
                <div class="text-xs">
                  <p class="font-bold text-slate-900 dark:text-white">تأكيد فوري</p>
                  <p class="text-slate-400">من غير انتظار</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- STATS -->
      <section class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="grid grid-cols-2 gap-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_40px_-30px_rgba(15,23,42,0.35)] dark:border-white/10 dark:bg-[#0f1c19] sm:grid-cols-4 sm:gap-6 sm:p-6">
          @for (s of stats; track s.label) {
            <div class="text-center">
              <p class="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">{{ s.value }}</p>
              <p class="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">{{ s.label }}</p>
            </div>
          }
        </div>
      </section>

      <!-- SPECIALTIES -->
      <section id="specialties" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div class="mx-auto max-w-2xl text-center">
          <p class="text-sm font-bold text-brand-600 dark:text-brand-300">التخصصات</p>
          <h2 class="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">كل التخصصات في مكان واحد</h2>
          <p class="mt-3 text-slate-600 dark:text-slate-300">اختار التخصص اللي محتاجه، وهنوريك الدكاترة المتاحين وأقرب مواعيدهم.</p>
        </div>
        <div class="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          @for (sp of svc.specialties; track sp.name) {
            <button (click)="filterBy(sp.name)" class="group card flex items-center gap-3 p-4 text-right transition hover:-translate-y-0.5 hover:border-brand-300 dark:hover:border-brand-500/40">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-500/10 dark:text-brand-300">
                <app-icon [name]="sp.icon" [size]="20" />
              </span>
              <span class="font-bold text-slate-800 dark:text-slate-100">{{ sp.name }}</span>
            </button>
          }
        </div>
      </section>

      <!-- DOCTORS -->
      <section id="doctors" class="bg-white/60 py-16 dark:bg-white/[0.02]">
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-sm font-bold text-brand-600 dark:text-brand-300">فريقنا الطبي</p>
              <h2 class="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">دكاترة في انتظارك</h2>
            </div>
            <div class="flex flex-wrap gap-2">
              <button (click)="svc.specialtyFilter.set('الكل')" class="chip" [class]="svc.specialtyFilter() === 'الكل' ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300 dark:border-white/10 dark:bg-transparent dark:text-slate-300'">الكل</button>
              @for (sp of ['أسنان','جلدية','أطفال','باطنة','عيون']; track sp) {
                <button (click)="svc.specialtyFilter.set(sp)" class="chip" [class]="svc.specialtyFilter() === sp ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300 dark:border-white/10 dark:bg-transparent dark:text-slate-300'">{{ sp }}</button>
              }
            </div>
          </div>

          <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            @for (d of svc.filteredDoctors(); track d.id) {
              <article class="card group p-5 transition hover:-translate-y-0.5 hover:shadow-xl">
                <div class="flex items-start gap-3">
                  <span class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-base font-bold text-white" [class]="d.tint">{{ d.initials }}</span>
                  <div class="min-w-0 flex-1">
                    <h3 class="truncate font-bold text-slate-900 dark:text-white">{{ d.name }}</h3>
                    <p class="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{{ d.title }}</p>
                    <div class="mt-2 flex items-center gap-2 text-xs">
                      <span class="flex items-center gap-1 rounded-lg bg-amber-50 px-1.5 py-0.5 font-bold text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                        <app-icon name="star" [size]="11" [filled]="true" /> {{ d.rating }}
                      </span>
                      <span class="text-slate-400">{{ d.reviews }} تقييم</span>
                    </div>
                  </div>
                </div>
                <div class="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-xs dark:bg-white/5">
                  <span class="flex items-center gap-1.5 text-slate-500 dark:text-slate-400"><app-icon name="clock" [size]="14" /> {{ d.nextSlot }}</span>
                  <span class="font-bold text-slate-800 dark:text-slate-100">{{ d.fee }} ج.م</span>
                </div>
                <button (click)="svc.openBooking(d)" class="mt-4 w-full rounded-xl border border-brand-600 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-600 hover:text-white dark:border-brand-500/50 dark:text-brand-300 dark:hover:bg-brand-600 dark:hover:text-white">احجز موعد</button>
              </article>
            }
          </div>
        </div>
      </section>

      <!-- HOW -->
      <section id="how" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div class="mx-auto max-w-2xl text-center">
          <p class="text-sm font-bold text-brand-600 dark:text-brand-300">خطوات بسيطة</p>
          <h2 class="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">إزاي تحجز في ٣ خطوات</h2>
        </div>
        <div class="mt-10 grid gap-4 md:grid-cols-3">
          @for (s of steps; track s.title; let i = $index) {
            <div class="card relative p-6">
              <span class="absolute left-5 top-5 text-5xl font-black text-slate-100 dark:text-white/5">0{{ i + 1 }}</span>
              <span class="relative grid h-11 w-11 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/25"><app-icon [name]="s.icon" [size]="20" /></span>
              <h3 class="relative mt-4 font-bold text-slate-900 dark:text-white">{{ s.title }}</h3>
              <p class="relative mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{{ s.desc }}</p>
            </div>
          }
        </div>
      </section>

      <!-- APPOINTMENTS -->
      <section id="appointments" class="bg-white/60 py-16 dark:bg-white/[0.02]">
        <div class="mx-auto max-w-4xl px-4 sm:px-6">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-sm font-bold text-brand-600 dark:text-brand-300">مواعيدي</p>
              <h2 class="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white">حجوزاتك</h2>
            </div>
            <button (click)="svc.openBooking()" class="self-start rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700 sm:self-auto">حجز جديد</button>
          </div>

          @if (svc.listError()) {
            <p class="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">{{ svc.listError() }}</p>
          }

          @if (svc.upcoming().length === 0 && svc.pastBookings().length === 0) {
            <div class="card mt-6 flex flex-col items-center gap-3 p-10 text-center">
              <span class="grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-white/5"><app-icon name="calendar" [size]="26" /></span>
              <p class="font-bold text-slate-800 dark:text-slate-100">مفيش حجوزات لسه</p>
              <p class="max-w-sm text-sm text-slate-500 dark:text-slate-400">اختار الدكتور والميعاد المناسب ليك، وهتلاقي كل حجوزاتك هنا.</p>
              <button (click)="svc.openBooking()" class="mt-2 rounded-xl border border-brand-600 px-5 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-600 hover:text-white dark:border-brand-500/50 dark:text-brand-300">احجز أول موعد</button>
            </div>
          } @else {
            <div class="mt-6 space-y-3">
              @for (b of svc.upcoming(); track b.id) {
                <div class="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div class="flex items-center gap-3">
                    <div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                      <div class="text-center leading-none">
                        <p class="text-lg font-black">{{ b.date.slice(-2) }}</p>
                        <p class="mt-0.5 text-[10px] font-bold opacity-70">{{ monthOf(b.date) }}</p>
                      </div>
                    </div>
                    <div>
                      <p class="font-bold text-slate-900 dark:text-white">{{ b.doctorName }}</p>
                      <p class="text-xs text-slate-500 dark:text-slate-400">{{ b.specialty }} · {{ b.time }} · كود {{ b.code }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 sm:ms-auto">
                    <span class="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">مؤكد</span>
                    <button (click)="svc.cancel(b.id)" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-500 transition hover:border-rose-300 hover:text-rose-600 dark:border-white/10 dark:text-slate-400">إلغاء</button>
                  </div>
                </div>
              }
              @for (b of svc.pastBookings(); track b.id) {
                <div class="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div class="flex items-center gap-3">
                    <div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400">
                      <div class="text-center leading-none">
                        <p class="text-lg font-black">{{ b.date.slice(-2) }}</p>
                        <p class="mt-0.5 text-[10px] font-bold opacity-70">{{ monthOf(b.date) }}</p>
                      </div>
                    </div>
                    <div>
                      <p class="font-bold text-slate-900 dark:text-white">{{ b.doctorName }}</p>
                      <p class="text-xs text-slate-500 dark:text-slate-400">{{ b.specialty }} · {{ b.time }} · كود {{ b.code }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 sm:ms-auto">
                    <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-400">منتهي</span>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </section>

      <!-- TESTIMONIALS -->
      <section class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div class="mx-auto max-w-2xl text-center">
          <p class="text-sm font-bold text-brand-600 dark:text-brand-300">آراء المرضى</p>
          <h2 class="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">ناس حجزت وارتاحت</h2>
        </div>
        <div class="mt-10 grid gap-4 md:grid-cols-3">
          @for (t of testimonials; track t.name) {
            <figure class="card p-6">
              <div class="flex text-amber-400">
                @for (s of [1,2,3,4,5]; track s) { <app-icon name="star" [size]="15" [filled]="true" /> }
              </div>
              <blockquote class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">"{{ t.text }}"</blockquote>
              <figcaption class="mt-4 flex items-center gap-2.5">
                <span class="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300">{{ t.initials }}</span>
                <div class="text-xs">
                  <p class="font-bold text-slate-800 dark:text-slate-100">{{ t.name }}</p>
                  <p class="text-slate-400">{{ t.role }}</p>
                </div>
              </figcaption>
            </figure>
          }
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div class="relative overflow-hidden rounded-3xl bg-gradient-to-l from-brand-700 via-brand-600 to-emerald-500 p-8 text-center text-white sm:p-12">
          <div class="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10"></div>
          <div class="pointer-events-none absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-white/10"></div>
          <h2 class="relative text-2xl font-black sm:text-3xl">محتاج دكتور؟ احجز دلوقتي</h2>
          <p class="relative mx-auto mt-2 max-w-lg text-sm text-white/80">اختار التخصص والدكتور، واحنا هنظبطلك الميعاد. الحجز مجاني والإلغاء متاح في أي وقت.</p>
          <button (click)="svc.openBooking()" class="relative mt-6 rounded-xl bg-white px-6 py-3.5 text-sm font-black text-brand-700 transition hover:-translate-y-0.5">احجز موعدك</button>
        </div>
      </section>
    </main>

    <footer id="contact" class="border-t border-slate-200/70 bg-white dark:border-white/10 dark:bg-[#08110f]">
      <div class="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div class="md:col-span-2">
          <div class="flex items-center gap-2.5">
            <span class="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white"><app-icon name="plus" [size]="20" [weight]="2.6" /></span>
            <span class="text-base font-black text-slate-900 dark:text-white">عيادة نور</span>
          </div>
          <p class="mt-3 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">رعاية طبية على أعلى مستوى، وحجز أونلاين بيوفر وقتك. فريق من أكفأ الأطباء في كل التخصصات.</p>
          <div class="mt-4 flex items-center gap-2">
            <a href="tel:19999" class="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-brand-300 hover:text-brand-600 dark:border-white/10 dark:text-slate-400"><app-icon name="phone" [size]="16" /></a>
            <a href="https://wa.me/201234567890" target="_blank" rel="noopener" class="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-brand-300 hover:text-brand-600 dark:border-white/10 dark:text-slate-400"><app-icon name="whatsapp" [size]="16" /></a>
          </div>
        </div>
        <div>
          <p class="text-sm font-bold text-slate-900 dark:text-white">العيادة</p>
          <ul class="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li>١٢ شارع مصطفى النحاس، مدينة نصر</li>
            <li>القاهرة، مصر</li>
            <li dir="ltr" class="text-right">Sat – Thu · 10:00 – 22:00</li>
            <li>الجمعة: ٢:٠٠ م – ١٠:٠٠ م</li>
          </ul>
        </div>
        <div>
          <p class="text-sm font-bold text-slate-900 dark:text-white">روابط سريعة</p>
          <ul class="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><a href="#specialties" class="transition hover:text-brand-600">التخصصات</a></li>
            <li><a href="#doctors" class="transition hover:text-brand-600">الأطباء</a></li>
            <li><a href="#appointments" class="transition hover:text-brand-600">مواعيدي</a></li>
            <li><a href="#how" class="transition hover:text-brand-600">إزاي بيشتغل</a></li>
          </ul>
        </div>
      </div>
      <div class="border-t border-slate-200/70 py-5 text-center text-xs text-slate-400 dark:border-white/10">
        © ٢٠٢٦ عيادة نور. كل الحقوق محفوظة · موقع تجريبي (Demo)
      </div>
    </footer>

    <!-- mobile sticky cta -->
    <div class="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur dark:border-white/10 dark:bg-[#0a1412]/95 sm:hidden">
      <button (click)="svc.openBooking()" class="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25">احجز موعدك دلوقتي</button>
    </div>

    <app-booking />
  `
})
export class AppComponent {
  svc = inject(ClinicService);

  stats = [
    { value: '٨', label: 'تخصصات طبية' },
    { value: '١٢', label: 'دكتور واستشاري' },
    { value: '+٢٤ ألف', label: 'مريض' },
    { value: '٤.٩', label: 'تقييم المرضى' }
  ];

  steps = [
    { icon: 'users', title: 'اختار الدكتور', desc: 'اتفرج على الدكاترة المتاحين في التخصص اللي محتاجه، وشوف تقييماتهم وسعر الكشف.' },
    { icon: 'calendar', title: 'اختار الميعاد', desc: 'شوف المواعيد الفاضية في الأيام الجاية، واختار اللي يناسبك من غير أي مكالمات.' },
    { icon: 'check', title: 'أكد واستلم الكود', desc: 'اكتب بياناتك وهتستلم كود حجز فورًا، وتقدر تلغي أو تعدل في أي وقت.' }
  ];

  testimonials = [
    { name: 'منة الله س.', role: 'حجزت أسنان', initials: 'م س', text: 'حجزت في دقيقة واحدة وأنا في الشغل، ومحدش اتصل بيا يظبط ميعاد. حاجة مريحة جدًا.' },
    { name: 'أحمد ف.', role: 'حجز أطفال', initials: 'أ ف', text: 'الموقع بسيط وواضح، عرفت المواعيد المتاحة على طول واخترت اللي يناسبني لبنتي.' },
    { name: 'سارة ع.', role: 'حجزت جلدية', initials: 'س ع', text: 'أول مرة أحجز دكتور أونلاين من غير ما أتكلم مع حد. الكود وصلي على طول.' }
  ];

  filterBy(specialty: string): void {
    this.svc.specialtyFilter.set(specialty);
    document.getElementById('doctors')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  monthOf(iso: string): string {
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return months[Number(iso.slice(5, 7)) - 1] ?? '';
  }
}
