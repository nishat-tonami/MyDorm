export default function Footer() {
  return (
    <footer
      id="contact"
      className="bg-[#3a3a3a] pt-12 sm:pt-14"
    >
      <div className="max-w-[1060px] mx-auto px-5 sm:px-8 lg:px-10 pb-10 sm:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-10 md:gap-12">
          {/* Logo and description */}
          <div className="min-w-0">
            <div className="font-heading text-2xl font-black text-primary mb-3">
              MyDorm
            </div>

            <p className="text-sm text-[#aaa] leading-relaxed max-w-[360px]">
              A simple and organized platform that helps students and dorm
              administrators manage everyday dormitory tasks with less hassle.
            </p>
          </div>

          {/* Developed by */}
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-white mb-5">
              Developed by
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 sm:gap-8">
              <div className="min-w-0">
                <p className="text-base font-semibold text-[#ddd] mb-2">
                  Nishat Anjum Tonami
                </p>

                <a
                  href="mailto:nishat.tonami121@gmail.com"
                  className="block text-xs text-[#999] hover:text-primary transition-colors break-all sm:break-normal"
                >
                  nishat.tonami121@gmail.com
                </a>
              </div>

              <div className="min-w-0">
                <p className="text-base font-semibold text-[#ddd] mb-2">
                  Nabila Tabassum
                </p>

                <a
                  href="mailto:ornynabila6@gmail.com"
                  className="block text-xs text-[#999] hover:text-primary transition-colors break-all sm:break-normal"
                >
                  ornynabila6@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[#4a4a4a]">
        <div className="max-w-[1060px] mx-auto px-5 sm:px-8 lg:px-10 py-4 text-center">
          <p className="text-xs text-[#777]">
            © 2026 MyDorm. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}