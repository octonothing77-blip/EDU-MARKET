/* Supabase холболт. Хоёуланг нь хоосон орхивол сайт туршилтын горимоор (зөвхөн энэ browser) ажиллана.
   Supabase Dashboard > Settings > API Keys хэсгээс авна.
   ЗӨВХӨН publishable (эсвэл anon) түлхүүр. secret / service_role түлхүүрийг ХЭЗЭЭ Ч энд бүү тавь. */
window.EDU_CONFIG = {
  supabaseUrl: '',   // https://xxxxxxxx.supabase.co
  supabaseKey: '',   // sb_publishable_...
  paymentInfo: 'Банк: (энд бичнэ), Данс: (энд бичнэ). Гүйлгээний утгад захиалгын дугаараа бичнэ үү.',
  ai: false,           // ai-chat функцээ байршуулсны дараа true болгоно (SUPABASE.md)
};
