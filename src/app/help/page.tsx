import Link from 'next/link'

export default function HelpPage() {
  return (
    <div className="bg-neutral-50 min-h-screen py-16 px-4">
      <div className="mx-auto max-w-3xl bg-white border border-neutral-100 rounded-3xl p-6 sm:p-10 shadow-sm">
        
        {/* Title */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
            Тусламж & FAQ
          </h1>
          <p className="mt-3 text-sm text-neutral-500">
            ШандМаркет платформыг ашиглах заавар болон түгээмэл асуултуудын хариулт
          </p>
        </div>

        {/* Section 1: About */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-neutral-900 border-b border-neutral-100 pb-3 mb-4 flex items-center gap-2">
            <span>ℹ️</span> ШандМаркет гэж юу вэ?
          </h2>
          <p className="text-sm text-neutral-600 leading-relaxed">
            ШандМаркет бол Дорноговь аймгийн орон нутгийн жижиг, дунд бизнес эрхлэгчид, гар урлаачид, нарийн боовны газар болон үйлчилгээ үзүүлэгчдийг дэмжих, тэдний бүтээгдэхүүнийг нэг дороос хэрэглэгчдэд хүргэх зорилготой <strong>онлайн каталог платформ</strong> юм.
          </p>
        </section>

        {/* Section 2: Buyers Help */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-neutral-900 border-b border-neutral-100 pb-3 mb-4 flex items-center gap-2">
            <span>👤</span> Худалдан авагчдад зориулсан заавар
          </h2>
          <div className="space-y-5">
            <div>
              <h3 className="font-bold text-neutral-900 text-sm">1. Хэрхэн худалдан авах вэ?</h3>
              <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                Та сонирхсон бараа, үйлчилгээгээ сонгон дэлгэрэнгүй хуудас руу орно. Тэнд байгаа борлуулагчийн утасны дугаараар шууд залгах эсвэл WhatsApp, сошиал сувгуудаар холбогдож худалдан авалтаа хийнэ.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 text-sm">2. Төлбөр хэрхэн төлөх вэ?</h3>
              <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                ШандМаркет нь төлбөрийг системээрээ дамжуулан шууд хүлээн авдаггүй. Та борлуулагчтайгаа холбогдож, хувийн дансаар шилжүүлэх эсвэл бэлнээр төлөх зэргээр өөрсдөө шууд тохиролцоно.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 text-sm">3. Хүргэлт байгаа юу?</h3>
              <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                Борлуулагч дэлгүүрүүд өөрсдийн хүргэлтийн нөхцөлтэй бөгөөд та холбоо барихдаа хүргэлтээ хамт тохиролцох боломжтой.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Sellers Help */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-neutral-900 border-b border-neutral-100 pb-3 mb-4 flex items-center gap-2">
            <span>🏢</span> Бизнес эрхлэгчдэд зориулсан заавар
          </h2>
          <div className="space-y-5">
            <div>
              <h3 className="font-bold text-neutral-900 text-sm">1. Хэрхэн өөрийн дэлгүүрийг нээж бараагаа байршуулах вэ?</h3>
              <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                Та сайтад <Link href="/register" className="text-neutral-900 underline font-semibold">Бүртгүүлэх</Link> хуудсаар орж, "Худалдагч (Бизнес эрхлэгч)" төрлийг сонгон бүртгүүлнэ. Бүртгүүлсний дараа өөрийн дэлгүүрийн нэр, хаяг, утсыг оруулж дэлгүүрээ үүсгэнэ. Админ таны дэлгүүрийг шалгаж баталгаажуулсны дараа таны бараанууд нийтэд харагдах болно.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 text-sm">2. Бараа нэмэхэд ямар нэг төлбөр авах уу?</h3>
              <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                Одоогоор ШандМаркет платформ нь орон нутгийн бизнесүүдийг дэмжих зорилгоор <strong>бүрэн үнэ төлбөргүй</strong> үйлчилж байна.
              </p>
            </div>
          </div>
        </section>

        {/* Footer info */}
        <div className="border-t border-neutral-100 pt-8 text-center">
          <p className="text-xs text-neutral-400">
            Асуух нэмэлт зүйл байвал бидэнтэй холбогдоорой.
          </p>
          <div className="mt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition"
            >
              Нүүр хуудас руу буцах
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}
