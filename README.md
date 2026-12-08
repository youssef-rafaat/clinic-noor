# عيادة نور — Clinic Booking Demo

نظام حجز مواعيد لعيادة، مبني بـ Angular 19 + Tailwind CSS، وجاهز للنشر على Vercel.

## المميزات
- اختيار التخصص والدكتور مع تقييمات وأسعار الكشف
- حجز على ٣ خطوات: الدكتور → التاريخ والوقت → بيانات المريض → كود حجز فوري
- صفحة "مواعيدي" بحفظ الحجوزات وإمكانية الإلغاء
- وضع ليلي/نهاري كامل مع حفظ الاختيار
- تصميم RTL عربي متجاوب من ٣٢٠ بكسل لأي شاشة

## التشغيل
npm install
npm start

## النشر
npm run build ثم ارفع محتوى dist/browser على Vercel

Live demo: https://clinic-noor.vercel.app

## Backend (Supabase + Vercel Functions)

الحجوزات بقت متخزنة مركزيًا في Postgres على Supabase، والموقع بيكلم API على نفس الدومين.

- `POST /api/bookings` — إنشاء حجز. الكود بيتولد على السيرفر، والميعاد اللي فات بيترفض، والحجز المزدوج بيترفض بـ 409.
- `GET /api/bookings?from=&to=` — المواعيد المحجوزة (عشان تظهر مقفولة لأي زائر).
- `GET /api/bookings?codes=NR-1234,...` — حجوزات صاحب المتصفح بالكود.
- `POST /api/bookings/cancel` — إلغاء حجز بالكود.
- `GET|PATCH /api/admin/bookings` — لوحة العيادة (هيدر `x-admin-key`).
- `GET /api/health` — فحص سريع للسيرفر والداتابيز.

مخطط الداتابيز في `supabase/schema.sql`. الحجز المزدوج ممنوع بفهرس فريد جزئي
على `(doctor_id, date, slot)` للحجوزات اللي مش ملغية.

متغيرات البيئة المطلوبة على Vercel: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `ADMIN_PASSWORD`.
لوحة العيادة على `/admin`.
