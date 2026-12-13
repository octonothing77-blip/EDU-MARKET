# Supabase холбох заавар

1. **Төсөл үүсгэх.** supabase.com дээр шинэ project үүсгэнэ.
2. **Хүснэгт, эрхийн дүрэм.** Dashboard > SQL Editor дээр `supabase/schema.sql`-ийг бүтнээр нь хуулж Run дарна.
   Дараа нь `supabase/seed.sql`-ийг мөн адил ажиллуулна (хичээл, бодлого, материалын жагсаалт орно).
3. **Түлхүүр.** Settings > API Keys хэсгээс Project URL болон **publishable** түлхүүрийг аваад `js/config.js`-д бичнэ.
   `paymentInfo` дээр банк, дансны дугаараа бичнэ.
   **secret / service_role түлхүүрийг сайтад хэзээ ч бүү тавь.**
4. **Эхний админ.** Сайт дээрээ өөрийн и-мэйлээр бүртгүүлнэ. Дараа нь SQL Editor дээр:
   ```sql
   update public.profiles set role = 'admin' where email = 'tanii@email.mn';
   ```
   Сайтаа дахин ачаалахад "Админ" товч гарна.
5. **И-мэйл баталгаажуулалт.** Туршиж байх үедээ Authentication > Sign In / Providers > Email дээр
   "Confirm email"-ийг унтрааж болно. Асаалттай үлдээвэл сайтаа интернэтэд байршуулаад
   Authentication > URL Configuration дээр Site URL-ээ заана.
6. **Интернэтэд байршуулах.** Хавтсыг бүтнээр нь Netlify, Vercel, Cloudflare Pages зэрэгт чирж оруулахад болно.

## Ажиллах дараалал
- Төлбөртэй материал: хэрэглэгч захиалга өгнө → дансаар шилжүүлнэ → та Админ > Захиалга дээр
  "Төлбөр баталгаажуулах" дарна → хэрэглэгч татна.
- Багшийн материал: багш оруулна → Админ > Материал дээр "Батлах" → нийтлэгдэнэ.
- seed.sql-ийн материалууд файлгүй. Админ > Материал дээр файлтайгаар нь шинээр нэмээд, файлгүйг нь устгана уу.
- Нэг хүснэгтээс хамгийн ихдээ 1000 мөр уншина (Supabase-ийн анхны тохиргоо).

## AI чат асаах (заавал биш, төлбөртэй API)
1. SQL Editor дээр `supabase/ai.sql`-ийг ажиллуулна.
2. console.anthropic.com дээр API түлхүүр үүсгэж, зарцуулалтын хязгаар тавина.
3. Dashboard > Edge Functions > Secrets дээр `ANTHROPIC_API_KEY` нэмнэ.
4. Edge Functions > Deploy a new function > Via Editor: нэр нь `ai-chat`, кодонд нь
   `supabase/functions/ai-chat/index.ts`-ийг хуулна. Тохиргооноос **Verify JWT**-г унтраана.
5. `js/config.js` дээр `ai: true` болгоно.

Зөвхөн нэвтэрсэн хэрэглэгч, өдөрт 30 асуулт (ai.sql дотроос өөрчилнө).

## Админ хэсэг
`admin/` хавтас. Байршуулсны дараа `https://tanii-domain/admin/` хаягаар орно.
