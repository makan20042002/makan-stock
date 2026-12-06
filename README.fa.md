# برنامه انبارداری ماکان ۱.۶

مدیریت فارسی/انگلیسی کالا و موجودی برای ویندوز ۱۰/۱۱ نسخه ۶۴ بیتی؛ بدون حسابداری، دفترکل، مالیات یا سامانه مودیان. ساخته‌شده توسط ماکان / MAKAN LAB؛ https://makanlab.tech/ ؛ makan20042002@gmail.com

## اجرا

نسخه Setup.exe را نصب کنید یا ZIP پرتابل را کامل استخراج کنید؛ سپس MAKAN-STOCK.exe را باز کنید. برنامه در پنجره مستقل ویندوز اجرا می‌شود. موتور Electron و Node همراه است؛ کاربر به نصب مرورگر، Node یا دانلود اولیه نیاز ندارد. EXE را از پوشه‌های همراه جدا نکنید.

برای چند شرکت از منوی برنامه یا میان‌بر MAKAN STOCK Companies استفاده کنید. پرتابل: Companies.cmd. هر شرکت حساب، دیتابیس و پشتیبان جدا دارد. مجموعه تازه بدون کالای نمایشی شروع می‌شود؛ ابتدا انبار، سپس کالا و دریافت موجودی اولیه را ثبت کنید.

## امکانات

کالا و تنوع، چندانبار و جایگاه، ورود/خروج، سریال و سری ساخت و انقضا، FIFO/FEFO، رزرو، خرید و دریافت جزئی، برداشت و بسته‌بندی و ارسال و مرجوعی، انتقال در راه، شمارش و تأیید، حواله چندقلمی و گزارش مستقل از حذف کالا، وضعیت و تاریخچه رسید، نقش و مجوز، API/Webhook، CSV/XLSX، پشتیبان و فارسی/انگلیسی و تقویم/منطقه زمانی.

نسخه قبل: برداشت گروهی با اسکن و قفل سفارش؛ برآورد آماری تقاضا و درخواست خرید؛ قالب‌های قابل تکمیل حمل و پرونده محموله؛ شرکت‌های مستقل؛ پنجره مستقل دسکتاپ با موتور همراه.

نسخه ۱.۶.۱: اصلاح جبرانی عملیات، امانت و بازگشت جزئی، فایل رسید و تصویر امضا با رضایت، بررسی پشتیبان، مونتاژ کیت، ABC، ظرفیت وزن/حجم، شمارش دوره‌ای و توقف برنامه/لغو کار، فراخوان سری ساخت، قالب لیبل و چاپ، ورود دستی سفارش، پیش‌بینی روز هفته، ورود شمسی، انتخاب سرور HTTPS در پنجره ویندوز و گزارش تجمیعی با ورود جدا.

اطلاعات اصلی در data/inventory.sqlite و شرکت‌های دیگر در data/companies/<id>/inventory.sqlite هستند. حساب‌ها محدودیت لایسنس ندارند؛ چند رایانه باید به یک سرور مشترک متصل شوند، نه فایل SQLite روی پوشه اشتراکی. پیوست‌ها داخل دیتابیس‌اند: سقف هر فایل ۲ مگابایت، مجموع ۴۰ مگابایت حتی شامل فایل کنارگذاشته‌شده. تصویر امضا احراز هویت یا تأیید حقوقی نیست.

## حدود واقعی

پیش‌بینی، میانگین آماری خروج ناخالص است و AI نیست. قالب حمل اتصال زنده یا برچسب رسمی نیست. گزارش خواندنی تجمیعی با ورود جدا، مونتاژ پایه و کنترل وزن/حجم اضافه شده‌اند. SSO/MFA، بهینه‌سازی فاصله مسیر، اتصال زنده فروشگاه و MRP وجود ندارند. صف آفلاین همه عملیات را پوشش نمی‌دهد. ظرفیت کاربران هم‌زمان سازمانی تضمین نشده است. تعداد حساب‌ها محدودیت لایسنس ندارد؛ داده قطعی هر شرکت در SQLite محلی است.

راهنمای کامل فارسی PDF در docs و منوی راهنما؛ وضعیت هر قابلیت در docs/FEATURES.csv؛ مقایسه محصولات در docs/COMPETITORS.fa.md؛ آزمون‌ها در docs/VERIFICATION.md. نصب‌کننده بدون امضای تجاری است. قبل از ارتقا پشتیبان بگیرید؛ نصب در همان مسیر داده قبلی را حفظ می‌کند.

## توسعه و انتشار

برای سورس Node 22.23.2 لازم است: npm test و npm start سرویس توسعه را اجرا می‌کنند. برای موتور دسکتاپ scripts/fetch-desktop.ps1، سپس scripts/build-windows.ps1 با مسیر ISCC.exe را اجرا کنید. PDF با scripts/build-manual.py و وابستگی‌های manual-requirements.txt ساخته می‌شود.

کد اصلی MIT است؛ Node، Electron/Chromium، SheetJS و کتابخانه‌های دیگر مجوزهای همراه خود را دارند. فایل Setup و Portable را به GitHub Releases بدهید؛ برای مخزن سورس از Source.zip استفاده کنید. انتشار بیرونی توسط این بسته انجام نمی‌شود.


## LAN — 2 to 4 computers / شبکه داخلی

Use one central HTTPS server; connect every desktop, including the host desktop, to its LAN URL. See docs/Network-Guide-fa.pdf (also docs/Network-Guide-fa.md) and Network-Guide.cmd / application Help menu. Configure-Network.ps1 creates a LAN certificate/PFX and configuration; only share server.cer, never PFX/password/data. Check-Network.ps1 tests connectivity and certificate trust. Network lifecycle prevents accidentally starting a separate local server over the same data. Four independently authenticated HTTPS sessions tested on this host; physical customer-LAN acceptance still required. No firewall/trust/startup settings changed automatically.
